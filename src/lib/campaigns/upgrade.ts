import { db } from "@/lib/db";
import { metaGraphRequest } from "@/lib/meta/client";
import { loadMetaConnection } from "@/lib/meta/connection";
import { objectiveCapability, optimizationCapability } from "@/lib/meta-intelligence/capabilities";
import { recordActivity } from "@/lib/activity/log";
import { conversionTargetFor, launchOne } from "./launch";

// A website campaign built before its tracking worked, rebuilt as the
// campaign it was meant to be once the tracking does.
//
// Meta fixes a campaign's objective when it's created. A shop's purchase
// campaign built before its pixel saw a purchase can only be a traffic
// campaign — Meta has nothing to optimize a sale towards — and MAIRO holds it
// back from going live until purchases are verified (tracking/pixel-rules.ts).
// But holding it changed nothing about what it was: once the gate opened it
// went live still paying for clicks, for good. So at that moment, before it
// is ever switched on, it is built again as a sales campaign (OUTCOME_SALES,
// ad set optimizing for the Purchase event) and the paused traffic version is
// deleted on Meta. Never touches a campaign that has been live: a running
// campaign's history is the owner's, and replacing it is their decision.

/** Built for clicks while its goal is purchases or leads on a website. */
export function builtWithoutTracking(c: { objective: string; destinationType: string | null; metaFeatures: string[] }): boolean {
  if (c.objective !== "SALES" && c.objective !== "LEADS") return false;
  if (c.destinationType !== "WEBSITE") return false;
  return c.metaFeatures.includes(objectiveCapability("TRAFFIC").featureKey);
}

export type UpgradeOutcome =
  | { ok: true; upgraded: false }
  | { ok: true; upgraded: true; externalCampaignId: string }
  | { ok: false; error: string };

export async function upgradeToConversions(organizationId: string, mairoCampaignId: string): Promise<UpgradeOutcome> {
  const c = await db.mairoCampaign.findFirst({
    where: { id: mairoCampaignId, organizationId },
    select: { id: true, name: true, objective: true, destinationType: true, metaFeatures: true, specialAdCategory: true, startDate: true, platformCampaigns: true },
  });
  if (!c || !builtWithoutTracking(c)) return { ok: true, upgraded: false };
  const child = c.platformCampaigns.find((p) => p.platform === "META");
  // Only a campaign that has never gone live, and only once it can track.
  if (!child || child.status !== "PENDING_REVIEW" || !child.externalCampaignId) return { ok: true, upgraded: false };
  const target = await conversionTargetFor(organizationId, "META", { mairoCampaignId: c.id });
  if (!target) return { ok: true, upgraded: false };

  const old = { externalCampaignId: child.externalCampaignId, externalAdGroupId: child.externalAdGroupId, externalAdId: child.externalAdId, extraExternalAdIds: child.extraExternalAdIds };
  await db.platformCampaign.update({ where: { id: child.id }, data: { externalCampaignId: null, externalAdGroupId: null, externalAdId: null, extraExternalAdIds: [] } });

  const built = await launchOne({
    organizationId,
    platformCampaignId: child.id,
    mairoCampaignId: c.id,
    platform: "META",
    name: c.name,
    objective: c.objective,
    destinationType: c.destinationType!,
    dailyBudgetCents: child.dailyBudgetCents,
    lifetimeBudgetCents: child.lifetimeBudgetCents,
    specialAdCategory: c.specialAdCategory,
    activate: false,
    startAt: c.startDate,
  });

  const fresh = await db.platformCampaign.findUnique({ where: { id: child.id } });
  if (!built.launched || built.blocker || !fresh?.externalAdId) {
    // The traffic version still exists, paused. Put it back so nothing is
    // orphaned, and hold the launch: going live as traffic is what this
    // exists to stop. The next run tries again.
    if (fresh?.externalCampaignId && fresh.externalCampaignId !== old.externalCampaignId) await deleteOnMeta(organizationId, fresh.externalCampaignId);
    const reason = built.error ?? built.blocker ?? "the ad wasn't built";
    await db.platformCampaign.update({ where: { id: child.id }, data: { ...old, status: "PENDING_REVIEW", lastError: `Rebuilding this as a ${c.objective === "SALES" ? "sales" : "lead"} campaign didn't finish (${reason}). MAIRO tries again before it goes live.` } });
    return { ok: false, error: reason };
  }

  const features = c.metaFeatures
    .filter((k) => k !== objectiveCapability("TRAFFIC").featureKey && k !== optimizationCapability("TRAFFIC", { hasPixel: false }).featureKey)
    .concat(objectiveCapability(c.objective).featureKey, optimizationCapability(c.objective, { hasPixel: true }).featureKey);
  await db.mairoCampaign.update({ where: { id: c.id }, data: { metaFeatures: [...new Set(features)].sort() } });
  await deleteOnMeta(organizationId, old.externalCampaignId);
  await recordActivity({
    organizationId,
    mairoCampaignId: c.id,
    action: c.objective === "SALES" ? "Rebuilt as a sales campaign" : "Rebuilt as a lead campaign",
    summary: `“${c.name}” was built before your website tracking worked, so Meta could only look for clicks. Now that it does, MAIRO rebuilt it to look for ${c.objective === "SALES" ? "purchases" : "enquiries"} before switching it on, and removed the paused click version.`,
    reason: `Your Meta pixel now reports ${target.event} events, so Meta can optimize for them.`,
    before: "Optimized for link clicks",
    after: `Optimized for ${target.event}`,
    automatic: true,
  }).catch(() => undefined);
  return { ok: true, upgraded: true, externalCampaignId: fresh.externalCampaignId! };
}

/** Deletes a paused, never-live campaign on Meta. Best effort: a leftover paused campaign spends nothing. */
async function deleteOnMeta(organizationId: string, externalCampaignId: string): Promise<void> {
  const connection = await loadMetaConnection(organizationId);
  if (!connection) return;
  await metaGraphRequest(`/${externalCampaignId}`, { method: "POST", accessToken: connection.accessToken, body: { status: "DELETED" } }).catch((error) => {
    console.error("Deleting the replaced campaign on Meta failed:", error instanceof Error ? error.name : "unknown");
  });
}
