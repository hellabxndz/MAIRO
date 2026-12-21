import type { AdGoal } from "@/generated/prisma/enums";
import type { PlatformMetrics } from "@/lib/ad-platforms/types";
import { LEARNING_DAYS, LEARNING_SPEND_CENTS } from "@/lib/campaigns/advice";
import { resultsFor, resultWord, usd } from "@/lib/protection/rules";

// "I'm not happy with my results", investigated rather than answered with a
// guess. Nine areas, each judged only from evidence MAIRO actually has:
//
//   creative · audience · budget · duration · competition · offer ·
//   landing page · tracking · missing business information
//
// Each check comes back as a problem (the numbers show it), a possibility
// (the numbers are consistent with it), fine, or unknown (not enough data to
// say) — and "unknown" is said as unknown. Missing business information is
// never named as the cause unless the evidence points at the message (people
// see the ad and don't act) AND the facts that message is built from are
// missing; otherwise it's a gap to fill, said as a gap, not as the reason.
//
// It asks targeted questions about what it can't see (what disappointed the
// owner, the offer, what was wrong with the leads), each saved to the
// Business Brain so the next campaign starts from them, and proposes an
// improved plan. Nothing here changes a campaign or its spend: changes that
// spend go through approval as always.
//
// Pure; pinned by scripts/check-campaign-guide.ts. The data is gathered by
// lib/coach/feedback-data.ts.

export type Area = "creative" | "audience" | "budget" | "duration" | "competition" | "offer" | "landing" | "tracking" | "information";
export type CheckStatus = "problem" | "possible" | "fine" | "unknown";

export type Check = {
  area: Area;
  status: CheckStatus;
  title: string;
  /** The figures behind it, in words. Empty for "unknown". */
  evidence: string[];
  explanation: string;
};

export type Complaint = "few_results" | "expensive" | "wrong_people" | "nothing_happening" | "not_sure";

export const COMPLAINTS: { value: Complaint; label: string }[] = [
  { value: "few_results", label: "Not enough enquiries or sales" },
  { value: "expensive", label: "Each result costs too much" },
  { value: "wrong_people", label: "The wrong kind of people are responding" },
  { value: "nothing_happening", label: "Nothing seems to be happening" },
  { value: "not_sure", label: "I'm not sure — it just doesn't feel right" },
];

export type FeedbackQuestion = {
  id: string;
  question: string;
  why: string;
  /** The Business Brain field the answer is saved to (lib/brain/catalog.ts). */
  saveTo: string;
};

export type PlanStep = { text: string; href?: string; needsApproval: boolean };

export type Investigation = {
  /** One plain paragraph: what MAIRO found, how sure it is. */
  verdict: string;
  tooEarly: boolean;
  checks: Check[];
  questions: FeedbackQuestion[];
  plan: PlanStep[];
};

export type FeedbackInput = {
  campaign: {
    id: string;
    name: string;
    objective: AdGoal;
    destinationType: string | null;
    live: boolean;
    dailyBudgetCents: number;
    /** When it started delivering (or was built). */
    liveSince: Date;
    /** Single-city radius, when it has one. */
    radiusMiles: number | null;
    /** The ad sends people to a website (not a form, call or message inside Meta). */
    website: boolean;
  };
  /** Lifetime figures from Meta. */
  metrics: PlatformMetrics | null;
  /** The last 7 days and the 7 before, for comparing costs. */
  recent: PlatformMetrics | null;
  earlier: PlatformMetrics | null;
  /** Leads MAIRO recorded for this campaign, and how many the owner marked good or not a fit. */
  leads: { total: number; good: number; bad: number };
  /** The business's other campaigns with this goal: what a result cost there. Null with none. */
  pastCostPerResultCents: number | null;
  /** What a result is worth to the owner (break-even), when known. */
  breakEvenCents: number | null;
  tracking: { needed: boolean; state: "none" | "waiting" | "firing" | "stopped" };
  /** MAIRO's last check of the landing page: null when it isn't a website ad or wasn't checked. */
  landing: { ok: boolean; problem: string | null } | null;
  /** Business Brain facts the ad's message is built from that are missing. */
  missingFacts: string[];
  /** What the owner said disappointed them. */
  complaint: Complaint | null;
  now?: Date;
};

const DAY = 86_400_000;
const pct = (x: number) => `${(x * 100).toFixed(x < 0.01 ? 2 : 1)}%`;

/** Missing Brain facts → the field a question saves to. Asked about only when missing. */
const FACT_QUESTIONS: Record<string, FeedbackQuestion> = {
  offers: { id: "offer", question: "Is there anything you can offer to make people act now — a free estimate, a guarantee, a first-visit price?", why: "A clear reason to act is often what turns interest into an enquiry.", saveTo: "offers" },
  usps: { id: "different", question: "Why do your best customers choose you over the competition?", why: "That becomes the ad's message, in your customers' terms.", saveTo: "usps" },
  painPoints: { id: "problem", question: "What problem are people trying to solve when they come to you?", why: "The strongest ads open with the customer's problem.", saveTo: "painPoints" },
  customerResults: { id: "proof", question: "What results or praise do customers mention most?", why: "Real proof makes an ad believable.", saveTo: "customerPraise" },
};

export function investigate(input: FeedbackInput): Investigation {
  const now = input.now ?? new Date();
  const c = input.campaign;
  const m = input.metrics;
  const word = resultWord(c.objective, c.destinationType);
  const days = Math.max(0, Math.floor((now.getTime() - c.liveSince.getTime()) / DAY));
  const spend = m?.spendCents ?? 0;
  const impressions = m?.impressions ?? 0;
  const clicks = m?.clicks ?? 0;
  const results = resultsFor(c.objective, m);
  const ctr = impressions > 0 ? clicks / impressions : null;
  const frequency = impressions > 0 && m?.reach ? impressions / m.reach : null;
  const cpr = results && results > 0 ? Math.round(spend / results) : null;
  const checks: Check[] = [];

  // Switched on for days and nothing spent: not "too early" — it isn't being shown.
  const notDelivering = c.live && days >= 2 && spend === 0;
  // Duration first: inside the learning window, nothing else can be judged fairly.
  const tooEarly = !notDelivering && (days < LEARNING_DAYS || spend < LEARNING_SPEND_CENTS);
  if (notDelivering) {
    checks.push({
      area: "duration",
      status: "problem",
      title: "It isn't being shown at all",
      evidence: [`Switched on ${days} days ago, and nothing has been spent.`],
      explanation: "So far it's not a question of how well the ad works — Meta isn't delivering it. The usual reasons are an ad still in Meta's review or rejected, a payment problem on the ad account, or an audience too small to reach. MAIRO's campaign page shows Meta's review status.",
    });
  } else checks.push(
    tooEarly
      ? {
          area: "duration",
          status: "problem",
          title: "It hasn't run long enough to judge",
          evidence: [`${days} day${days === 1 ? "" : "s"} live, ${usd(spend)} spent.`],
          explanation: `Meta spends the first days learning who responds, and results jump around. MAIRO judges after ${LEARNING_DAYS} days and ${usd(LEARNING_SPEND_CENTS)} spent; changing things sooner restarts that learning.`,
        }
      : { area: "duration", status: "fine", title: "It's had time to learn", evidence: [`${days} days live, ${usd(spend)} spent.`], explanation: "Long enough for Meta to settle, so the figures below mean something." },
  );

  // Tracking: if Meta can't see results, it can't find more of them, and MAIRO can't count them.
  if (input.tracking.needed && input.tracking.state !== "firing") {
    checks.push({
      area: "tracking",
      status: "problem",
      title: input.tracking.state === "stopped" ? "Your website stopped reporting results to Meta" : "Your website isn't reporting results to Meta",
      evidence: [input.tracking.state === "none" ? "No Meta Pixel is set up." : input.tracking.state === "waiting" ? "The Meta Pixel has never reported an event." : "The Meta Pixel reported before, but not in the last week."],
      explanation: `Without it, Meta can't tell which people ${word === "purchase" ? "buy" : "get in touch"}, so it can't find more like them — and some of your results may not be counted at all.`,
    });
  } else if (input.tracking.needed) {
    checks.push({ area: "tracking", status: "fine", title: "Results are being reported to Meta", evidence: ["The Meta Pixel fired in the last week."], explanation: "Meta can see who acts, and learn from it." });
  } else {
    checks.push({ area: "tracking", status: "fine", title: "Results are counted inside Meta", evidence: [`${word === "call" ? "Calls" : "Results"} from this ad are counted by Meta itself, without your website.`], explanation: "Nothing to set up for this kind of ad." });
  }

  // Creative: do people stop for the ad?
  if (impressions < 1000 || ctr === null) {
    checks.push({ area: "creative", status: "unknown", title: "Too few views to judge the ad", evidence: [], explanation: `Seen ${impressions.toLocaleString("en-US")} times so far — MAIRO needs about 1,000 to say whether people stop for it.` });
  } else if (ctr < 0.005) {
    checks.push({ area: "creative", status: "problem", title: "People scroll past the ad", evidence: [`${pct(ctr)} of people who saw it clicked (${clicks.toLocaleString("en-US")} of ${impressions.toLocaleString("en-US")}).`], explanation: "Fewer than 1 in 200 stopping usually means the picture or first line isn't speaking to them. A new ad usually matters more than any other change." });
  } else if (frequency !== null && frequency >= 3.5) {
    checks.push({ area: "creative", status: "problem", title: "The same people have seen it many times", evidence: [`Each person has seen it ${frequency.toFixed(1)} times on average.`], explanation: "Ads wear out. A fresh ad, or reaching more people, keeps it working." });
  } else if (ctr >= 0.01) {
    checks.push({ area: "creative", status: "fine", title: "People stop for the ad", evidence: [`${pct(ctr)} of people who saw it clicked.`], explanation: "The ad gets attention; if results are low, the reason is more likely after the click." });
  } else {
    checks.push({ area: "creative", status: "possible", title: "The ad gets some attention, not a lot", evidence: [`${pct(ctr)} of people who saw it clicked.`], explanation: "Not a clear problem. A second version of the ad, run against this one, would show whether a different message does better." });
  }

  // Audience: reach, delivery, and the leads' quality.
  const judged = input.leads.good + input.leads.bad;
  if (judged >= 5 && input.leads.bad / judged >= 0.5) {
    checks.push({ area: "audience", status: "problem", title: "Many of the people responding aren't a fit", evidence: [`You marked ${input.leads.bad} of ${judged} enquiries as not a fit.`], explanation: "The ad is reaching people, but often the wrong ones. Saying who it's for (and who it isn't) in the ad itself helps Meta find better people." });
  } else if (!tooEarly && c.live && impressions < 500 && spend < c.dailyBudgetCents * Math.max(1, days) * 0.3) {
    checks.push({ area: "audience", status: "problem", title: "It's barely being shown", evidence: [`${usd(spend)} spent of about ${usd(c.dailyBudgetCents * Math.max(1, days))} budgeted, ${impressions.toLocaleString("en-US")} views.`], explanation: "Usually an audience too small to reach, an ad still in Meta's review, or a payment problem." });
  } else if (c.radiusMiles !== null && c.radiusMiles <= 5 && frequency !== null && frequency >= 3) {
    checks.push({ area: "audience", status: "possible", title: "The area may be small for this budget", evidence: [`${c.radiusMiles} miles around your area; each person has seen it ${frequency.toFixed(1)} times.`], explanation: "A slightly wider area gives Meta more people to choose from." });
  } else if (judged >= 5) {
    checks.push({ area: "audience", status: "fine", title: "The people responding are mostly a fit", evidence: [`${input.leads.good} of ${judged} enquiries you marked were good.`], explanation: "The audience looks right." });
  } else {
    checks.push({ area: "audience", status: "unknown", title: "Not enough marked enquiries to judge the audience", evidence: [], explanation: "Marking enquiries good or not a fit on the Leads page is how MAIRO learns whether the right people are responding." });
  }

  // Budget: can it buy enough results for Meta to learn?
  const ref = cpr ?? input.pastCostPerResultCents ?? input.breakEvenCents;
  if (ref && c.dailyBudgetCents < ref && (results ?? 0) < 10) {
    checks.push({
      area: "budget",
      status: "possible",
      title: `The daily budget buys less than one ${word} a day`,
      evidence: [`${usd(c.dailyBudgetCents)} a day; a ${word} ${cpr ? "has cost" : input.pastCostPerResultCents ? "cost in your past campaigns" : "is worth to you"} about ${usd(ref)}.`],
      explanation: `Meta learns from results. With fewer than one a day, learning is slow and results look patchy. Running longer, or a higher budget once you're comfortable, helps — MAIRO won't change it without you.`,
    });
  } else if (ref) {
    checks.push({ area: "budget", status: "fine", title: "The budget is enough to learn from", evidence: [`${usd(c.dailyBudgetCents)} a day against about ${usd(ref)} per ${word}.`], explanation: "Budget isn't what's holding it back." });
  } else {
    checks.push({ area: "budget", status: "unknown", title: "Not enough to judge the budget yet", evidence: [], explanation: `With no ${word}s yet and no figures for what one is worth to you, MAIRO can't say whether the budget is the limit.` });
  }

  // Competition: what it costs to be shown, now against the week before.
  const cpm = (x: PlatformMetrics | null) => (x?.impressions && x.impressions >= 1000 && x.spendCents ? (x.spendCents / x.impressions) * 1000 : null);
  const now7 = cpm(input.recent);
  const before7 = cpm(input.earlier);
  if (now7 !== null && before7 !== null && now7 >= before7 * 1.3) {
    checks.push({ area: "competition", status: "possible", title: "It's costing more to be shown", evidence: [`${usd(Math.round(now7))} per 1,000 views this week, against ${usd(Math.round(before7))} the week before (+${Math.round((now7 / before7 - 1) * 100)}%).`], explanation: "Usually more businesses advertising to the same people — common around holidays and the start of a month. It isn't something you did, and it often eases." });
  } else if (now7 !== null && before7 !== null) {
    checks.push({ area: "competition", status: "fine", title: "Costs to be shown are steady", evidence: [`${usd(Math.round(now7))} per 1,000 views this week, ${usd(Math.round(before7))} the week before.`], explanation: "Competition hasn't changed enough to explain the results." });
  } else {
    checks.push({ area: "competition", status: "unknown", title: "Not enough views to compare costs week to week", evidence: [], explanation: "MAIRO compares what 1,000 views cost this week and last; there isn't enough delivery in both weeks yet." });
  }

  // After the click: the page, then the offer.
  const clickedNoResults = clicks >= 50 && (results ?? 0) === 0;
  const lowConversion = clicks >= 100 && results !== null && results / clicks < 0.02;
  if (c.website && input.landing && !input.landing.ok) {
    checks.push({ area: "landing", status: "problem", title: "Your page has a problem", evidence: [input.landing.problem ?? "MAIRO's last check of the page failed."], explanation: "People click and land on a page that doesn't work well. Fixing it comes before any other change." });
  } else if (c.website && (clickedNoResults || lowConversion)) {
    checks.push({ area: "landing", status: "possible", title: `People click, but few ${word === "purchase" ? "buy" : "get in touch"}`, evidence: [`${clicks.toLocaleString("en-US")} clicks and ${results ?? 0} ${word}s.`], explanation: "The ad is doing its job. The page after it may be slow on a phone, or not make the next step obvious — or the offer isn't strong enough yet." });
  } else if (c.website && clicks >= 50) {
    checks.push({ area: "landing", status: "fine", title: "The page turns visitors into results", evidence: [`${clicks.toLocaleString("en-US")} clicks, ${results ?? 0} ${word}s.`], explanation: "Nothing points at the page." });
  } else if (c.website) {
    checks.push({ area: "landing", status: "unknown", title: "Not enough clicks to judge the page", evidence: [], explanation: "MAIRO needs about 50 clicks to say how the page performs." });
  } else {
    checks.push({ area: "landing", status: "fine", title: "No website involved", evidence: [], explanation: "People respond inside Facebook or Instagram, so there's no page to lose them." });
  }

  const offerMissing = input.missingFacts.includes("offers");
  const attentionButNoAction = (ctr !== null && ctr >= 0.008 && (clickedNoResults || lowConversion)) || (!c.website && clicks >= 50 && (results ?? 0) <= 1);
  checks.push(
    attentionButNoAction
      ? { area: "offer", status: "possible", title: "Interest isn't turning into action", evidence: [`${clicks.toLocaleString("en-US")} people clicked; ${results ?? 0} became ${word}s.`], explanation: offerMissing ? "People are interested but not acting, and MAIRO has no offer on record to give them a reason to act now." : "People are interested but not acting. A clearer reason to act now — a free estimate, a guarantee, a deadline — often makes the difference." }
      : { area: "offer", status: clicks >= 50 ? "fine" : "unknown", title: clicks >= 50 ? "Nothing points at the offer" : "Too early to judge the offer", evidence: [], explanation: clicks >= 50 ? "People who click go on to act at a normal rate." : "MAIRO needs more clicks before it can say whether the offer holds people back." },
  );

  // Missing business information: a cause only when the evidence points at the message.
  const messageWeak = checks.some((x) => (x.area === "creative" || x.area === "offer") && (x.status === "problem" || x.status === "possible"));
  const messageFacts = input.missingFacts.filter((f) => f in FACT_QUESTIONS);
  checks.push(
    messageFacts.length === 0
      ? { area: "information", status: "fine", title: "MAIRO has what it needs to write your ads", evidence: [], explanation: "Your Business Brain covers your offer, what makes you different and your customers' problems." }
      : messageWeak
        ? { area: "information", status: "possible", title: "The ad may be missing what makes you worth choosing", evidence: [`MAIRO doesn't have: ${messageFacts.map((f) => FACT_LABELS[f] ?? f).join(", ")}.`], explanation: "The numbers show people seeing the ad without acting, and the facts that would make the message stronger are missing. The questions below fill that in." }
        : { area: "information", status: "fine", title: "Some business details are missing — not the cause here", evidence: [`MAIRO doesn't have: ${messageFacts.map((f) => FACT_LABELS[f] ?? f).join(", ")}.`], explanation: "Nothing in the results points at the message, so this isn't what's holding the campaign back. Filling it in still helps future ads." },
  );

  // The questions: targeted at what MAIRO can't see.
  const questions: FeedbackQuestion[] = [];
  if (input.complaint === "wrong_people" || (judged >= 5 && input.leads.bad / judged >= 0.5)) {
    questions.push({ id: "wrong", question: "What was wrong with the people who got in touch — too far away, wanting something you don't do, just price shopping?", why: "MAIRO saves this and steers future ads away from them.", saveTo: "excludedCustomers" });
  }
  for (const f of messageFacts) if (questions.length < 3) questions.push(FACT_QUESTIONS[f]);
  if (questions.length < 3 && (input.complaint === "expensive" || input.complaint === "few_results") && !input.breakEvenCents) {
    questions.push({ id: "worth", question: "Roughly what is a new customer worth to you?", why: "Then MAIRO can say whether a result costs too much, rather than guessing.", saveTo: "averageOrderValue" });
  }
  if (questions.length < 3) {
    questions.push({ id: "photos", question: "Do you have real photos or videos of your work, your team or happy customers?", why: "Real pictures usually beat stock or generated ones. MAIRO notes what you have for the next ad.", saveTo: "creativeAssets" });
  }

  // The improved plan: problems first, in the order to fix them.
  const plan: PlanStep[] = [];
  const has = (a: Area, s: CheckStatus[] = ["problem"]) => checks.some((x) => x.area === a && s.includes(x.status));
  if (notDelivering) plan.push({ text: "Check the ad's review status and your ad account's payment method — Meta isn't showing the ad yet.", href: `/dashboard/campaigns/${encodeURIComponent(c.id)}`, needsApproval: false });
  if (tooEarly) plan.push({ text: "Leave the campaign running a few more days — changing it now restarts Meta's learning.", needsApproval: false });
  if (has("tracking")) plan.push({ text: "Connect tracking on your website so Meta can see who acts.", href: "/dashboard/settings", needsApproval: false });
  if (has("landing")) plan.push({ text: "Fix the page people land on before spending more.", needsApproval: false });
  if (has("creative") || has("creative", ["possible"]) || has("information", ["possible"])) plan.push({ text: "Make a new version of the ad from your answers, and test it against this one.", href: `/dashboard/create/meta?from=${encodeURIComponent(c.id)}`, needsApproval: true });
  if (has("offer", ["possible"])) plan.push({ text: "Lead the ad with a clear reason to act now, using the offer you give MAIRO.", needsApproval: true });
  if (has("audience") || has("audience", ["possible"])) plan.push({ text: "Adjust who the ad reaches — MAIRO will propose the change for you to approve.", href: "/dashboard/decisions", needsApproval: true });
  if (has("budget", ["possible"]) && !tooEarly) plan.push({ text: "Give it longer at this budget, or raise it when you're comfortable. MAIRO never raises it without your approval.", needsApproval: true });
  if (plan.length === 0) plan.push({ text: "Nothing in the numbers needs changing yet. MAIRO keeps watching and will tell you the moment something does.", needsApproval: false });

  const problems = checks.filter((x) => x.status === "problem" && (x.area !== "duration" || notDelivering));
  const lowerFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
  const possibles = checks.filter((x) => x.status === "possible");
  const unknowns = checks.filter((x) => x.status === "unknown").length;
  const costLine = cpr && input.breakEvenCents ? ` Each ${word} has cost ${usd(cpr)}${cpr > input.breakEvenCents ? `, more than one is worth to you (${usd(input.breakEvenCents)})` : `, within what one is worth to you (${usd(input.breakEvenCents)})`}.` : "";
  const verdict = tooEarly
    ? `It's too early to say what's wrong — the campaign has had ${days} day${days === 1 ? "" : "s"} and ${usd(spend)}.${problems.length ? ` One thing can be fixed now: ${lowerFirst(problems[0].title)}.` : ""} MAIRO's questions below will make the next version stronger either way.`
    : problems.length
      ? `The clearest issue${problems.length > 1 ? "s are" : " is"}: ${problems.map((p) => lowerFirst(p.title)).join("; ")}.${possibles.length ? ` Also worth looking at: ${possibles.map((p) => lowerFirst(p.title)).join("; ")}.` : ""}${costLine}`
      : possibles.length
        ? `Nothing is clearly broken. The likeliest areas to improve: ${possibles.map((p) => lowerFirst(p.title)).join("; ")}.${costLine}`
        : `MAIRO can't find a clear problem in the numbers.${costLine}${unknowns ? ` Some areas don't have enough data yet to judge.` : ""} Your answers below help MAIRO look for what the numbers can't show.`;

  return { verdict, tooEarly, checks, questions: questions.slice(0, 3), plan };
}

const FACT_LABELS: Record<string, string> = {
  offers: "an offer or guarantee",
  usps: "what makes you different",
  painPoints: "the problems your customers have",
  customerResults: "customer results or praise",
};
