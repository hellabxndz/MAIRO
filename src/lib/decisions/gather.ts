import { fromAds } from "@/lib/leads/outcomes";
import { parseEconomics } from "@/lib/calc/assumptions";
import { db } from "@/lib/db";
import { getAdapter } from "@/lib/ad-platforms/registry";
import type { DateRange, PlatformMetrics } from "@/lib/ad-platforms/types";
import { probeLandingPage } from "@/lib/campaigns/landing-probe";
import { resultsFor } from "@/lib/protection/rules";
import type { AdSnapshot, CampaignSnapshot, DecisionInput, Guardrails } from "./types";
import { customerRulesFrom } from "@/lib/brain/customer-rules";

// Reads what MAIRO Decisions needs from the ad networks: every running
// campaign's figures over three windows, and the same per ad.
//
// Network-agnostic. Campaigns are grouped by platform and each platform's
// adapter is asked in one call per window, so a second network costs a few
// more requests and no new code here. A network that can't be read is left
// out rather than guessed at — a decision built on a missing figure is worse
// than no decision.

const DAY = 86_400_000;

/** The three windows the rules compare: last 3 days, the 4 before, last 7. */
export function windows(now: Date): { recent: DateRange; prior: DateRange; week: DateRange; baseline: DateRange } {
  // Whole days up to yesterday. Today's figures are partial and would make
  // every "last 3 days" look like a drop.
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - DAY);
  const back = (days: number) => new Date(end.getTime() - days * DAY);
  return {
    recent: { since: back(2), until: end },
    prior: { since: back(6), until: back(3) },
    week: { since: back(6), until: end },
    baseline: { since: back(27), until: back(7) },
  };
}

function parseProfileJson(raw: string | null | undefined): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as unknown;
    return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export const DEFAULT_GUARDRAILS: Guardrails = {
  maxDailyBudgetCents: null,
  maxDailyIncreasePercent: 20,
  maxDailyDecreasePercent: 30,
  maxBudgetShiftPercent: 15,
  minRoas: null,
  maxCpaCents: null,
};

export async function guardrailsFor(organizationId: string): Promise<Guardrails> {
  const [s, brain, intake] = await Promise.all([
    db.autoOptimizeSettings.findUnique({ where: { organizationId } }),
    db.businessBrain.findUnique({ where: { organizationId }, select: { profileJson: true } }),
    db.onboardingIntake.findUnique({ where: { organizationId }, select: { economicsJson: true } }),
  ]);
  // The business's own rules hold whatever its automation settings are.
  const { maxRadiusMiles } = customerRulesFrom(parseProfileJson(brain?.profileJson));
  // The owner's own break-even (what a lead or a sale is worth to them),
  // when they gave MAIRO their numbers: the cost ceiling the rules judge
  // against when no limit was set in Automation. Without it MAIRO could only
  // compare a campaign with itself, never with whether it makes money.
  const e = parseEconomics(intake?.economicsJson ?? null);
  const economics = e
    ? e.basis === "lead"
      ? { basis: "lead" as const, valueCents: Math.round(e.contributionPerJob * 100), leadToSale: e.leadToSale, breakEvenCents: Math.round(e.breakEvenCpl * 100) }
      : { basis: "sale" as const, valueCents: Math.round(e.contribution * 100), leadToSale: null, breakEvenCents: Math.round(e.breakEvenCpa * 100) }
    : null;
  const fromEconomics = (max: number | null | undefined) =>
    max ? { maxCpaCents: max, maxCpaFrom: "settings" as const } : economics ? { maxCpaCents: economics.breakEvenCents, maxCpaFrom: "economics" as const } : { maxCpaCents: null, maxCpaFrom: null };
  if (!s) return { ...DEFAULT_GUARDRAILS, maxRadiusMiles, economics, ...fromEconomics(null) };
  return {
    economics,
    maxRadiusMiles,
    maxDailyBudgetCents: s.maxDailyBudgetCents,
    maxDailyIncreasePercent: s.maxDailyIncreasePercent,
    maxDailyDecreasePercent: s.maxDailyDecreasePercent,
    maxBudgetShiftPercent: s.maxBudgetShiftPercent,
    minRoas: s.minRoas,
    ...fromEconomics(s.maxCpaCents),
  };
}

export async function gatherDecisionInput(organizationId: string, now = new Date()): Promise<DecisionInput> {
  const [campaigns, guardrails] = await Promise.all([
    db.mairoCampaign.findMany({
      where: { organizationId, status: { in: ["ACTIVE", "PAUSED"] } },
      include: {
        platformCampaigns: true,
        ads: { orderBy: { position: "asc" } },
      },
    }),
    guardrailsFor(organizationId),
  ]);

  const w = windows(now);
  const children = campaigns.flatMap((c) =>
    c.platformCampaigns
      .filter((p) => p.externalCampaignId)
      .map((p) => ({ campaign: c, child: p })),
  );

  // Campaign-level figures, one call per platform per window.
  const byPlatform = new Map<string, string[]>();
  for (const { child } of children) {
    byPlatform.set(child.platform, [...(byPlatform.get(child.platform) ?? []), child.externalCampaignId!]);
  }
  const campaignFigures = new Map<string, { recent?: PlatformMetrics; prior?: PlatformMetrics; week?: PlatformMetrics; baseline?: PlatformMetrics }>();
  await Promise.all(
    [...byPlatform.entries()].flatMap(([platform, ids]) => {
      const adapter = getAdapter(platform as never);
      if (!adapter) return [];
      return (["recent", "prior", "week", "baseline"] as const).map(async (key) => {
        const res = await adapter.getCampaignPerformance({ organizationId, externalCampaignIds: ids, range: w[key] });
        if (!res.ok) return;
        for (const row of res.data) {
          campaignFigures.set(row.externalCampaignId, { ...campaignFigures.get(row.externalCampaignId), [key]: row.metrics });
        }
      });
    }),
  );

  // Ad-level figures for running campaigns only: paused ones aren't judged.
  const adFigures = new Map<string, { recent?: PlatformMetrics; prior?: PlatformMetrics; week?: PlatformMetrics }>();
  await Promise.all(
    children
      .filter(({ child }) => child.status === "ACTIVE")
      .flatMap(({ child }) => {
        const adapter = getAdapter(child.platform);
        if (!adapter) return [];
        return (["recent", "prior", "week"] as const).map(async (key) => {
          const res = await adapter.getCreativePerformance({
            organizationId,
            externalCampaignId: child.externalCampaignId!,
            range: w[key],
          });
          if (!res.ok) return;
          for (const row of res.data) {
            adFigures.set(row.externalAdId, { ...adFigures.get(row.externalAdId), [key]: row.metrics });
          }
        });
      }),
  );

  const snapshots: CampaignSnapshot[] = children.map(({ campaign: c, child }) => {
    const adapter = getAdapter(child.platform);
    const figures = campaignFigures.get(child.externalCampaignId!) ?? {};
    const adIds = [child.externalAdId, ...child.extraExternalAdIds].filter((id): id is string => Boolean(id));
    const ads: AdSnapshot[] = adIds.map((externalAdId, i) => {
      const row = c.ads[i] ?? null;
      const f = adFigures.get(externalAdId) ?? {};
      return {
        label: `Creative #${i + 1}`,
        campaignAdId: row?.id ?? null,
        kind: row?.kind ?? null,
        externalAdId,
        headline: row?.headline ?? null,
        primaryText: row?.primaryText ?? null,
        callToAction: row?.callToAction ?? null,
        recent: f.recent ?? null,
        prior: f.prior ?? null,
        week: f.week ?? null,
      };
    });
    const lifetime = c.budgetType === "LIFETIME";
    return {
      mairoCampaignId: c.id,
      name: c.name,
      objective: c.objective,
      status: child.status,
      platform: child.platform,
      platformCampaignId: child.id,
      externalCampaignId: child.externalCampaignId!,
      externalAdGroupId: child.externalAdGroupId,
      // A total-budget campaign has no daily budget to move. Zero keeps the
      // budget rules off it (they never propose moving less than $1).
      dailyBudgetCents: lifetime ? 0 : child.dailyBudgetCents,
      liveSince: c.startDate && c.startDate > c.createdAt ? c.startDate : c.createdAt,
      recent: figures.recent ?? null,
      prior: figures.prior ?? null,
      week: figures.week ?? null,
      baseline: figures.baseline ?? null,
      ads,
      metaFeatures: c.metaFeatures,
      audience: {
        geoKey: c.geoKey,
        geoLabel: c.geoLabel,
        geoRadius: c.geoKey ? (c.geoRadius ?? 10) : null,
        ageMin: c.ageMin,
        ageMax: c.ageMax,
        specialAdCategory: c.specialAdCategory,
        advantageAudience: c.advantageAudience,
      },
      destinationType: c.destinationType,
      destinationUrl: c.destinationUrl,
      canPauseAd: typeof adapter?.pauseAd === "function",
      canChangeAudience: typeof adapter?.updateAdGroupTargeting === "function",
    };
  });

  // Leads MAIRO's own hosted form received, over the same windows. Without a
  // pixel on the form Meta never counts them, and the rules would judge a
  // campaign that is bringing in enquiries as one with no results at all.
  // Campaign-level only: a hosted-form lead is known to come from a campaign
  // (?c= on the form link), not from which of its ads.
  const hosted = snapshots.filter(
    (s) => s.objective === "LEADS" && s.destinationType === "LEAD_FORM" && campaigns.find((c) => c.id === s.mairoCampaignId)?.leadFormDelivery !== "META_NATIVE",
  );
  await Promise.all(
    hosted.flatMap((s) =>
      (["recent", "prior", "week", "baseline"] as const).map(async (key) => {
        const m = s[key];
        if (!m) return;
        m.formLeads = await db.lead.count({
          where: { organizationId, mairoCampaignId: s.mairoCampaignId, ...fromAds, createdAt: { gte: w[key].since, lt: new Date(w[key].until.getTime() + DAY) } },
        });
      }),
    ),
  );

  // Meta's own instant form: Meta counts every submission itself, and leaves
  // the lead action out of its report when there were none. For these
  // campaigns, a window that delivered with no lead action is zero leads —
  // not "unknown" — or a week with no leads, and an ad spending without any,
  // could never be noticed.
  const delivered = (m: PlatformMetrics) => (m.impressions ?? 0) > 0 || (m.spendCents ?? 0) > 0;
  for (const s of snapshots) {
    if (s.objective !== "LEADS" || s.destinationType !== "LEAD_FORM") continue;
    if (campaigns.find((c) => c.id === s.mairoCampaignId)?.leadFormDelivery !== "META_NATIVE") continue;
    const zero = (m: PlatformMetrics | null | undefined) => {
      if (m && m.leads == null && m.conversions == null && delivered(m)) m.leads = 0;
    };
    for (const key of ["recent", "prior", "week", "baseline"] as const) zero(s[key]);
    for (const ad of s.ads) for (const key of ["recent", "prior", "week"] as const) zero(ad[key]);
  }

  // A call ad's results are the calls Meta counted (it optimizes for them).
  // Judged on those and nothing else — a website pixel's leads belong to some
  // other ad — and, as with an instant form, a delivered window with no call
  // action is zero calls rather than unknown.
  for (const s of snapshots) {
    if (s.objective !== "LEADS" || s.destinationType !== "PHONE_CALL") continue;
    const asCalls = (m: PlatformMetrics | null | undefined) => {
      if (!m) return;
      const calls = m.calls ?? (delivered(m) ? 0 : null);
      m.calls = calls;
      m.leads = calls;
      m.conversions = null;
    };
    for (const key of ["recent", "prior", "week", "baseline"] as const) asCalls(s[key]);
    for (const ad of s.ads) for (const key of ["recent", "prior", "week"] as const) asCalls(ad[key]);
  }

  // A page check only where it could explain something: clicks and no results.
  const landing: DecisionInput["landing"] = {};
  await Promise.all(
    snapshots
      .filter((s) => s.destinationType === "WEBSITE" && s.destinationUrl && (s.week?.clicks ?? 0) >= 50)
      .filter((s) => resultsFor(s.objective, s.week) === 0)
      .map(async (s) => {
        landing[s.mairoCampaignId] = await probeLandingPage(s.destinationUrl!).catch(() => null);
      }),
  );

  // The business's own word on its recent leads, so a campaign Meta says is
  // bringing in cheap leads isn't given more money when the business has been
  // marking those leads as junk.
  const marked = await db.lead.groupBy({
    by: ["status"],
    where: { organizationId, ...fromAds, createdAt: { gte: new Date(now.getTime() - 30 * 86_400_000) }, status: { not: "NEW" } },
    _count: { _all: true },
  });
  const count = (statuses: string[]) => marked.filter((m) => statuses.includes(m.status)).reduce((n, m) => n + m._count._all, 0);
  const total = count(["QUALIFIED", "BOOKED", "WON", "LOST", "SPAM"]);
  const leadQuality = total > 0 ? { marked: total, junk: count(["LOST", "SPAM"]), good: count(["QUALIFIED", "BOOKED", "WON"]) } : null;

  return { now, campaigns: snapshots, guardrails, landing, leadQuality };
}
