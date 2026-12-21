import type { AdGoal } from "@/generated/prisma/enums";

// "How much should I spend?", answered for an owner who has never run an ad.
//
// Three options — Testing, Recommended, Growth — each with a daily amount, a
// length, the total it can spend, and why. What makes them honest:
//
//  * Every figure says where it came from. The business's own past cost per
//    result (from Meta, its own campaigns) is the only basis for a results
//    range, and only when two or more campaigns give a spread. What a lead or
//    a sale is worth to the owner sizes a budget ("if each lead cost what it's
//    worth to you, this buys about one a day") — it is never presented as
//    what a lead will cost. Meta's own delivery estimate is shown as Meta's.
//  * With none of that, the options are starting points sized for Meta's
//    learning, and say so. No industry averages, no invented benchmarks.
//  * Nothing is promised. Each option carries what is uncertain about it.
//
// Pure, so the wizard, the guided flow and scripts/check-campaign-guide.ts
// share one answer. The data is gathered in budget-advisor-data.ts.

export type OptionId = "testing" | "recommended" | "growth";

export type PastCampaign = {
  name: string;
  spendCents: number;
  /** The results its goal counts (leads, calls, purchases…). */
  results: number;
};

export type MetaEstimate = {
  /** Meta's estimate of the audience's size, as its own range. */
  audienceLow: number | null;
  audienceHigh: number | null;
  /** Meta's daily reach at a spend, when it gave a curve for this campaign's own optimization goal. */
  curve: { spendCents: number; reach: number }[];
};

export type AdvisorInput = {
  goal: AdGoal | null;
  /** "lead", "call", "purchase", "click"… (lib/protection/rules.ts resultWord). */
  resultWord: string;
  reach: "local" | "regional" | "national";
  /** What one result is worth to the owner before advertising (break-even cost), in cents; null when not given. */
  breakEvenCents: number | null;
  /** The business's past campaigns with the same goal that spent something. */
  history: PastCampaign[];
  /** The most the owner said they're comfortable spending a day, in cents; null when not said. */
  comfortDailyCents: number | null;
  /** The monthly budget given at setup, in cents; null when not given. */
  monthlyBudgetCents: number | null;
  /** The ceiling set in Automation settings, which nothing MAIRO suggests may pass. */
  maxDailyCents: number | null;
  meta: MetaEstimate | null;
};

export type BudgetOption = {
  id: OptionId;
  label: string;
  dailyCents: number;
  days: number;
  totalCents: number;
  /** Meta's daily reach estimate at this budget, when Meta gave one. */
  reach: { people: number; text: string } | null;
  /** A range from the business's own results, when the data supports one. */
  results: { low: number; high: number; text: string } | null;
  why: string;
  /** What to know before choosing it. */
  caution: string | null;
};

export type BudgetAdvice = {
  /** Said before the options: how a budget works, in three short lines. */
  explainer: string[];
  options: BudgetOption[];
  /** Which option MAIRO suggests. */
  suggested: OptionId;
  /** Where the numbers came from. */
  basis: string[];
  /** Said with every set of options. */
  uncertainty: string;
  /** What would make the advice better, and where to give it. */
  missing: string[];
};

const DAYS: Record<OptionId, number> = { testing: 7, recommended: 14, growth: 30 };
const LABEL: Record<OptionId, string> = { testing: "Testing", recommended: "Recommended", growth: "Growth" };

/** Meta's own guidance: about 50 optimization events in 7 days for an ad set to leave the learning phase. */
export const LEARNING_EVENTS_PER_WEEK = 50;
/** Below this MAIRO's review warns there's rarely enough delivery to learn from. */
const FLOOR_CENTS = 500;
/** Safety ceilings when the owner hasn't said what they're comfortable with. Policy, not prediction. */
const UNSTATED_CAP: Record<OptionId, number> = { testing: 5_000, recommended: 15_000, growth: 30_000 };
/** Starting points when MAIRO has no numbers at all, sized so Meta has enough delivery to learn something. */
const STARTING: Record<OptionId, number> = { testing: 1_000, recommended: 2_000, growth: 4_000 };

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents % 100 === 0 ? 0 : 2 });
const roundDollars = (cents: number) => Math.max(100, Math.round(cents / 100) * 100);
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
const people = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")} million` : n >= 10_000 ? `${Math.round(n / 1000)},000` : n.toLocaleString("en-US"));

/** Past campaigns with enough results to say what one cost. */
function usable(history: PastCampaign[]): PastCampaign[] {
  return history.filter((h) => h.spendCents > 0 && h.results >= 5);
}

/** Interpolates Meta's curve; null outside it (Meta's estimate doesn't stretch past what it gave). */
export function reachAt(curve: MetaEstimate["curve"], spendCents: number): number | null {
  const pts = curve.filter((p) => p.spendCents > 0 && p.reach > 0).sort((a, b) => a.spendCents - b.spendCents);
  if (pts.length === 0) return null;
  if (spendCents < pts[0].spendCents || spendCents > pts[pts.length - 1].spendCents) return null;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (spendCents >= a.spendCents && spendCents <= b.spendCents) {
      const t = b.spendCents === a.spendCents ? 0 : (spendCents - a.spendCents) / (b.spendCents - a.spendCents);
      return Math.round(a.reach + t * (b.reach - a.reach));
    }
  }
  return pts.length === 1 && pts[0].spendCents === spendCents ? pts[0].reach : null;
}

export function adviseBudget(input: AdvisorInput): BudgetAdvice {
  const word = input.resultWord;
  const past = usable(input.history);
  const pooled = past.length
    ? Math.round(past.reduce((s, h) => s + h.spendCents, 0) / past.reduce((s, h) => s + h.results, 0))
    : null;
  const each = past.map((h) => Math.round(h.spendCents / h.results));
  const spread = past.length >= 2 ? { low: Math.min(...each), high: Math.max(...each) } : null;
  const be = input.breakEvenCents && input.breakEvenCents > 0 ? input.breakEvenCents : null;
  const comfort =
    input.comfortDailyCents && input.comfortDailyCents > 0
      ? input.comfortDailyCents
      : input.monthlyBudgetCents && input.monthlyBudgetCents > 0
        ? Math.round(input.monthlyBudgetCents / 30)
        : null;

  const basis: string[] = [];
  const missing: string[] = [];
  let raw: Record<OptionId, number>;
  let whyFor: Record<OptionId, string>;

  if (pooled) {
    basis.push(
      `Your own results on Meta: ${plural(past.reduce((s, h) => s + h.results, 0), word)} for ${usd(past.reduce((s, h) => s + h.spendCents, 0))} across ${plural(past.length, "campaign")} — about ${usd(pooled)} per ${word}.`,
    );
    raw = {
      testing: Math.ceil((5 * pooled) / 7),
      recommended: Math.ceil((20 * pooled) / 14),
      growth: Math.ceil((LEARNING_EVENTS_PER_WEEK * pooled) / 7),
    };
    whyFor = {
      testing: `At your past cost of about ${usd(pooled)} per ${word}, a week at this budget is enough to see whether this ad brings ${word}s at all — not enough to judge the cost reliably.`,
      recommended: `Two weeks at this budget gives Meta time to learn who responds, and enough ${word}s to judge what each one costs you.`,
      growth: `Meta's own guidance is about ${LEARNING_EVENTS_PER_WEEK} ${word}s a week for a campaign to finish learning. At your past cost that takes roughly this budget.`,
    };
  } else if (be) {
    basis.push(`What a ${word} is worth to you, from the numbers you gave MAIRO: up to ${usd(be)} before it loses money. That sizes the budget — it isn't what a ${word} will cost.`);
    raw = { testing: Math.ceil((3 * be) / 7), recommended: be, growth: be * 2 };
    whyFor = {
      testing: `A short, low-cost test. If ${word}s cost what they're worth to you, a week buys about three — enough to see whether people respond.`,
      recommended: `If each ${word} cost what it's worth to you (${usd(be)}), this would bring about one a day; cheaper ${word}s mean more. Two weeks is enough for Meta to learn.`,
      growth: `Twice the recommended amount, for a month, once you've seen ${word}s come in below ${usd(be)} each.`,
    };
    missing.push(`MAIRO hasn't seen results from your business yet, so it can't estimate how many ${word}s to expect. After your first campaign, these options use your own results.`);
  } else {
    basis.push("MAIRO has no results from your business and no figures for what a customer is worth to you yet, so these are starting points sized for Meta to learn — not predictions.");
    raw = { ...STARTING };
    if (input.reach === "national") raw = { testing: 1_500, recommended: 3_000, growth: 6_000 };
    whyFor = {
      testing: "The smallest budget that still gives Meta enough delivery in a week to show early signs — clicks, interest, maybe a first result.",
      recommended: "Enough for two weeks of steady delivery, which is about how long Meta takes to learn who responds.",
      growth: "A month at twice the recommended amount, for once a test has shown the ad works.",
    };
    missing.push("Tell MAIRO what a new customer is worth to you (Settings → Your numbers) and these options will be sized to it.");
  }

  // Ordered, distinct, sensible, and inside the owner's limits.
  const cap = (id: OptionId, cents: number) => {
    let v = Math.max(FLOOR_CENTS, cents);
    if (!comfort) v = Math.min(v, UNSTATED_CAP[id]);
    if (input.maxDailyCents) v = Math.min(v, input.maxDailyCents);
    return roundDollars(v);
  };
  let testing = cap("testing", raw.testing);
  let recommended = cap("recommended", raw.recommended);
  let growth = cap("growth", raw.growth);
  if (comfort) {
    // What they said they're comfortable with is the recommended ceiling; the
    // test sits below it; growth may go past it, and says so.
    recommended = Math.min(recommended, roundDollars(comfort));
    testing = Math.min(testing, Math.max(FLOOR_CENTS, roundDollars(recommended / 2)));
    basis.push(
      input.comfortDailyCents
        ? `What you said you're comfortable with: about ${usd(roundDollars(comfort))} a day.`
        : `The monthly budget you gave at setup: ${usd(input.monthlyBudgetCents!)} a month, about ${usd(roundDollars(comfort))} a day.`,
    );
  }
  if (recommended <= testing) recommended = testing + 500;
  if (growth <= recommended) growth = roundDollars(recommended * 1.5);
  if (input.maxDailyCents) {
    recommended = Math.min(recommended, input.maxDailyCents);
    growth = Math.min(growth, input.maxDailyCents);
    testing = Math.min(testing, input.maxDailyCents);
    basis.push(`Your daily limit in Automation settings (${usd(input.maxDailyCents)}), which no option goes past.`);
  }

  const daily: Record<OptionId, number> = { testing, recommended, growth };
  const options: BudgetOption[] = (["testing", "recommended", "growth"] as OptionId[]).map((id) => {
    const days = DAYS[id];
    const totalCents = daily[id] * days;
    const r = input.meta ? reachAt(input.meta.curve, daily[id]) : null;
    const results = spread
      ? (() => {
          const low = Math.floor(totalCents / spread.high);
          const high = Math.floor(totalCents / spread.low);
          return high > 0 ? { low, high, text: `Your past campaigns suggest roughly ${low === high ? low : `${low}–${high}`} ${word}s over ${days} days, if this one performs like they did. It may not.` } : null;
        })()
      : null;
    let caution: string | null = null;
    if (comfort && daily[id] > roundDollars(comfort)) caution = input.comfortDailyCents ? `More than the ${usd(roundDollars(comfort))} a day you said you're comfortable with.` : `More than your setup budget of about ${usd(roundDollars(comfort))} a day.`;
    if (id === "growth" && pooled && be && pooled > be) caution = `Your past ${word}s cost about ${usd(pooled)}, more than one is worth to you (${usd(be)}). Fix that with a test before spending more.`;
    if (id === "testing") caution = caution ?? "A week is short: expect uneven results while Meta learns. Judge the ad, not the cost.";
    return {
      id,
      label: LABEL[id],
      dailyCents: daily[id],
      days,
      totalCents,
      reach: r ? { people: r, text: `Meta estimates about ${people(r)} people a day at this budget — Meta's estimate, not a promise.` } : null,
      results,
      why: whyFor[id],
      caution,
    };
  });

  if (input.meta && (input.meta.audienceLow || input.meta.audienceHigh)) {
    basis.push(
      `Meta's estimate of how many people are in this audience: ${input.meta.audienceLow && input.meta.audienceHigh ? `${people(input.meta.audienceLow)}–${people(input.meta.audienceHigh)}` : people((input.meta.audienceHigh ?? input.meta.audienceLow)!)}.`,
    );
  } else {
    missing.push("Meta's reach estimate wasn't available for this audience, so reach isn't shown. It appears once your Meta ad account is connected and Meta answers.");
  }
  if (past.length === 1) missing.push(`With only one past campaign to go on, MAIRO doesn't give a results range — one campaign isn't enough to show how much costs vary.`);

  return {
    explainer: [
      "Your budget is paid to Meta, from your own ad account, as it shows your ad. A campaign with an end date can never spend more than its total.",
      "The first week is Meta's learning period: it tries your ad on different people, so results are uneven before they settle.",
      "Starting smaller and raising the budget once results come in is safer than starting big. MAIRO never raises it without your approval.",
    ],
    options,
    // With nothing to go on, a test first; with the owner's numbers or past results, the recommended run.
    suggested: pooled || be ? "recommended" : "testing",
    basis,
    uncertainty: "Ad results vary with your offer, your ad, the season and how many others are advertising. None of these numbers is a promise.",
    missing,
  };
}
