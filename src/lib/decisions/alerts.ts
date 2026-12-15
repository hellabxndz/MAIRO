import { db } from "@/lib/db";
import type { NotificationKind } from "@/generated/prisma/enums";
import { notify } from "@/lib/notifications/notify";

// The few decisions worth interrupting the owner for.
//
// Most of what the daily review finds waits on the Decisions page; a manager
// wouldn't phone a client about a headline test. These are the ones they
// would: leads stopped arriving, every lead costing more than it's worth,
// most leads being junk, the ad wearing out. Said once per situation (the
// problem, campaign and fortnight), by email and — when the owner asked for texts — SMS,
// and only while the decision is still waiting: a change MAIRO already made
// on Autopilot is announced by apply.ts instead.

const ALERTS: Record<string, { kind: NotificationKind; sms: (title: string) => string }> = {
  "results-stopped": { kind: "NEEDS_ATTENTION", sms: (t) => `MAIRO: ${t}. Something may be broken — open MAIRO to check.` },
  "over-break-even": { kind: "NEEDS_ATTENTION", sms: (t) => `MAIRO: ${t}. Open MAIRO to approve the fix.` },
  "leads-not-qualified": { kind: "NEEDS_ATTENTION", sms: () => "MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix." },
  "creative-fatigue": { kind: "CREATIVE_FATIGUE", sms: (t) => `MAIRO: ${t}. Open MAIRO to refresh the ad.` },
};

export function alertKindFor(decisionKind: string): NotificationKind | null {
  return ALERTS[decisionKind]?.kind ?? null;
}

/** Tells the owner about the alert-worthy decisions among `ids` that are still pending. Returns how many were new. */
const fortnight = (at: Date) => Math.floor(at.getTime() / (14 * 86_400_000));

export async function alertOwner(organizationId: string, ids: string[], now: Date = new Date()): Promise<number> {
  if (ids.length === 0) return 0;
  const rows = await db.mairoDecision.findMany({
    where: { id: { in: ids }, organizationId, status: "PENDING", kind: { in: Object.keys(ALERTS) } },
    select: { id: true, kind: true, dedupeKey: true, title: true, noticed: true, whyItMatters: true, recommendation: true, mairoCampaignId: true },
  });
  let created = 0;
  for (const d of rows) {
    const a = ALERTS[d.kind];
    const r = await notify({
      organizationId,
      kind: a.kind,
      // Once a fortnight per problem and campaign: a problem still open two
      // weeks on is worth saying again; every weekly re-check is not.
      dedupeKey: `alert:${d.kind}:${d.mairoCampaignId ?? "account"}:${fortnight(now)}`,
      title: d.title,
      body: `${d.noticed} ${d.whyItMatters} ${d.recommendation}`,
      actionLabel: "See the fix",
      actionHref: "/dashboard/decisions",
      mairoCampaignId: d.mairoCampaignId ?? undefined,
      evidence: { decisionId: d.id, kind: d.kind },
      smsBody: a.sms(d.title.replace(/[“”"]/g, "")),
    }).catch((error) => {
      console.error(`Alert for decision ${d.id} failed:`, error);
      return { created: false };
    });
    if (r.created) created++;
  }
  return created;
}
