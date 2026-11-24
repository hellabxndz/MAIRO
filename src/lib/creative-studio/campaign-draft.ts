import { db } from "@/lib/db";
import type { CampaignPlan } from "@/lib/campaigns/plan";
import { attachAssetToCampaign } from "@/lib/creative-studio/campaign-link";
import { adCopyFrom } from "@/lib/creative-studio/ad-details";

// A campaign draft started from one Creative Library item.
//
// The draft holds only what differs from a new campaign: the creative as the
// ad, and its saved words as the first version of the ad text. The builder
// lays a saved draft over today's defaults (create/[service]/page.tsx), so
// the business details, goal, audience and budget start exactly as they do
// for any new campaign, and every step is still reviewed before launch.
//
// The private notes for MAIRO are never copied into the draft. MAIRO's AI
// reads them from the creative itself, on the server, when it writes for
// this campaign (campaign-wizard-actions.ts, campaign-link.ts).

export type CreativeDraftPlan = Pick<CampaignPlan, "service" | "adChoice" | "attachedPreview" | "studioAssetId" | "copyOptions" | "chosenCopy" | "testing" | "testPicks" | "creativeLink">;

/** The draft's plan, pure so the checks can confirm what it carries. */
export function creativeDraftPlan(asset: {
  id: string;
  imageUrl: string;
  adPrimaryText: string | null;
  adHeadline: string | null;
  adCallToAction: string | null;
  adDestinationUrl: string | null;
}): CreativeDraftPlan {
  // No destination is chosen yet, so the button is kept if a website ad can
  // carry it; the copy editor fits it again once a destination is picked.
  const words = adCopyFrom(asset, null);
  return {
    service: "meta",
    adChoice: "attached",
    attachedPreview: asset.imageUrl,
    studioAssetId: asset.id,
    copyOptions: words ? [words] : [],
    chosenCopy: 0,
    testing: false,
    testPicks: [],
    creativeLink: asset.adDestinationUrl ?? "",
  };
}

export async function draftFromCreative(
  organizationId: string,
  userId: string,
  assetId: string,
): Promise<{ ok: true; draftId: string } | { ok: false; error: string }> {
  const asset = await db.creativeStudioAsset.findFirst({
    where: { id: assetId, organizationId, archivedAt: null },
    select: {
      id: true,
      adPrimaryText: true,
      adHeadline: true,
      adCallToAction: true,
      adDestinationUrl: true,
      versions: { orderBy: { version: "desc" }, take: 1, select: { status: true, imageUrl: true } },
    },
  });
  if (!asset) return { ok: false, error: "That creative wasn't found." };
  const version = asset.versions[0];
  if (!version || version.status !== "COMPLETE" || !version.imageUrl) return { ok: false, error: "This creative isn't finished yet." };

  // The same reviewed bridge the campaign builder uses for a Studio picture:
  // launch reads the approved creative it makes. Idempotent.
  const attached = await attachAssetToCampaign(organizationId, asset.id);
  if (!attached.ok) return { ok: false, error: attached.error };

  // A new draft each time, so it always carries the details as they are now
  // (they can be edited in the library between campaigns).
  const plan = creativeDraftPlan({ ...asset, imageUrl: version.imageUrl });
  const label = `Your ad — ${asset.adHeadline?.trim() || "uploaded creative"}`.slice(0, 120);
  const draft = await db.campaignDraft.create({
    data: { organizationId, createdByUserId: userId, service: "meta", step: "business", label, data: JSON.parse(JSON.stringify(plan)) },
    select: { id: true },
  });
  return { ok: true, draftId: draft.id };
}
