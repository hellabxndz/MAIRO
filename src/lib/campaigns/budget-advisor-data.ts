import type { AdDestination, AdGoal } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { guardrailsFor } from "@/lib/decisions/gather";
import { loadAccountHistory } from "@/lib/meta/account-history";
import type { AccountCampaign } from "@/lib/meta/account-history-rules";
import { loadMetaConnection } from "@/lib/meta/connection";
import { metaGraphRequest, RESULTS_TTL } from "@/lib/meta/client";
import { optimizationCapability } from "@/lib/meta-intelligence/capabilities";
import { metaTargeting, normalizeAudience } from "@/lib/campaigns/audience";
import { adviseBudget, type BudgetAdvice, type MetaEstimate, type PastCampaign } from "@/lib/campaigns/budget-advisor";
import { geoReach, planGeo, type PlanGeo } from "@/lib/campaigns/locations";
import { resultWord } from "@/lib/protection/rules";

// What the Budget Advisor knows about this business, gathered from the
// places MAIRO already keeps it: the owner's numbers (break-even), the limit
// in Automation settings, the monthly budget from setup, the business's past
// campaigns on Meta (MAIRO's and its own), and Meta's delivery estimate for
// this audience. Each read is bounded: a slow or missing answer is simply
// missing, said so in the advice, never a guess.

const WAIT_MS = 4_000;

async function within<T>(p: Promise<T>, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([p.catch(() => fallback), new Promise<T>((r) => { timer = setTimeout(() => r(fallback), WAIT_MS); })]);
  } finally {
    clearTimeout(timer);
  }
}

/** The results a past campaign's goal counts — a call ad's calls are its leads. */
export function pastResults(c: Pick<AccountCampaign, "goal" | "metrics">): number | null {
  const m = c.metrics;
  if (!m) return null;
  switch (c.goal) {
    case "SALES":
      return m.purchases ?? null;
    case "LEADS":
      return m.leads ?? m.calls ?? null;
    case "TRAFFIC":
      return m.landingPageViews ?? m.clicks ?? null;
    case "APP_PROMOTION":
      return m.conversions ?? null;
    default:
      return null;
  }
}

/** The business's past campaigns with this goal that spent and counted results. */
export function historyFor(goal: AdGoal | null, campaigns: AccountCampaign[]): PastCampaign[] {
  if (!goal) return [];
  return campaigns
    .filter((c) => c.goal === goal && (c.metrics?.spendCents ?? 0) > 0)
    .map((c) => ({ name: c.name, spendCents: c.metrics!.spendCents!, results: pastResults(c) ?? 0 }));
}

/** Optimization goals Meta can estimate without a pixel, form or Page attached. */
const ESTIMABLE = new Set(["LINK_CLICKS", "LANDING_PAGE_VIEWS", "REACH", "IMPRESSIONS", "POST_ENGAGEMENT"]);

type EstimateRow = {
  estimate_ready?: boolean;
  estimate_mau_lower_bound?: number;
  estimate_mau_upper_bound?: number;
  users_lower_bound?: number;
  users_upper_bound?: number;
  daily_outcomes_curve?: { spend?: number; reach?: number }[];
};

/**
 * Meta's own estimate for this audience: its size, and — only when Meta could
 * estimate for this campaign's own optimization goal — daily reach by spend.
 * A curve for a different goal would overstate reach, so it isn't used.
 */
export function readEstimate(row: EstimateRow | undefined, sameGoal: boolean): MetaEstimate | null {
  if (!row) return null;
  const low = row.estimate_mau_lower_bound ?? row.users_lower_bound ?? null;
  const high = row.estimate_mau_upper_bound ?? row.users_upper_bound ?? null;
  const curve = sameGoal
    ? (row.daily_outcomes_curve ?? [])
        .filter((p) => Number.isFinite(p.spend) && Number.isFinite(p.reach))
        // Meta reports spend in the account currency's minor unit (cents).
        .map((p) => ({ spendCents: Math.round(p.spend!), reach: Math.round(p.reach!) }))
    : [];
  if (!low && !high && curve.length === 0) return null;
  return { audienceLow: low, audienceHigh: high, curve };
}

export async function metaEstimateFor(
  organizationId: string,
  input: { goal: AdGoal; destinationType: AdDestination | null; geo: PlanGeo; ageMin: number; ageMax: number; genders: number },
): Promise<MetaEstimate | null> {
  const connection = await loadMetaConnection(organizationId);
  if (!connection || connection.status !== "CONNECTED") return null;
  const audience = normalizeAudience({ geoKey: input.geo.geoKey, geoLabel: input.geo.geoLabel, geoRadius: input.geo.geoRadius, places: input.geo.places, ageMin: input.ageMin, ageMax: input.ageMax, genders: input.genders });
  const wanted = optimizationCapability(input.goal, {
    hasPixel: false,
    instantForm: input.destinationType === "LEAD_FORM",
    destination: input.destinationType ?? undefined,
  }).value;
  const sameGoal = ESTIMABLE.has(wanted);
  try {
    const res = await metaGraphRequest<{ data?: EstimateRow[] }>(`/${connection.metaAdAccountId}/delivery_estimate`, {
      accessToken: connection.accessToken,
      cacheFor: RESULTS_TTL,
      params: {
        targeting_spec: JSON.stringify(metaTargeting(audience)),
        optimization_goal: sameGoal ? wanted : "LINK_CLICKS",
      },
    });
    return readEstimate(res.data?.[0], sameGoal);
  } catch (error) {
    console.error("Meta's delivery estimate failed; advising without it:", error);
    return null;
  }
}

export type AdvisorPlan = {
  goal: AdGoal | null;
  destinationType: AdDestination | null;
  locationScope?: PlanGeo["scope"] | null;
  places?: PlanGeo["places"];
  geoKey: string | null;
  geoLabel: string | null;
  geoRadius: number;
  ageMin: number;
  ageMax: number;
  genders: number;
  audienceMode: "ai" | "manual";
  comfortDaily?: number | null;
};

export async function budgetAdviceFor(organizationId: string, plan: AdvisorPlan): Promise<BudgetAdvice> {
  const geo = planGeo(plan);
  const [guardrails, intake, history, meta] = await Promise.all([
    guardrailsFor(organizationId),
    db.onboardingIntake.findUnique({ where: { organizationId }, select: { monthlyBudgetCents: true } }),
    within(loadAccountHistory(organizationId, new Date(), { includeMairo: true }), null),
    plan.goal
      ? within(
          metaEstimateFor(organizationId, {
            goal: plan.goal,
            destinationType: plan.destinationType,
            geo,
            ageMin: plan.audienceMode === "ai" ? 18 : plan.ageMin,
            ageMax: plan.audienceMode === "ai" ? 65 : plan.ageMax,
            genders: plan.audienceMode === "ai" ? 0 : plan.genders,
          }),
          null,
        )
      : Promise.resolve(null),
  ]);
  return adviseBudget({
    goal: plan.goal,
    resultWord: plan.goal ? resultWord(plan.goal, plan.destinationType) : "result",
    reach: geoReach(plan),
    breakEvenCents: guardrails.economics?.breakEvenCents ?? null,
    history: history && history.ok ? historyFor(plan.goal, history.campaigns) : [],
    comfortDailyCents: plan.comfortDaily && plan.comfortDaily > 0 ? Math.round(plan.comfortDaily * 100) : null,
    monthlyBudgetCents: intake?.monthlyBudgetCents && intake.monthlyBudgetCents > 0 ? intake.monthlyBudgetCents : null,
    maxDailyCents: guardrails.maxDailyBudgetCents ?? null,
    meta,
  });
}
