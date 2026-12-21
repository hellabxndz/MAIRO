import type { AdGoal } from "@/generated/prisma/enums";
import { AGE_CEILING, AGE_FLOOR } from "@/lib/campaigns/audience";
import type { AudienceReading } from "@/lib/campaigns/audience-interpreter";
import type { BudgetOption } from "@/lib/campaigns/budget-advisor";
import { geoPhrase } from "@/lib/campaigns/locations";
import { destinationsFor, goalOption } from "@/lib/campaigns/objectives";
import { dollars, plannedSpend, type CampaignPlan } from "@/lib/campaigns/plan";
import { localInputValue } from "@/lib/campaigns/schedule";

// The guided way to make a campaign: seven questions, one at a time, in the
// owner's words — what, goal, who, where, how much, which ad, how long — then
// the same review and launch screens as the full builder. Every answer lands
// in the same CampaignPlan, so there is still one launch path, one approval,
// one set of checks. What the Business Brain already knows is offered back to
// confirm rather than asked again.
//
// Behind the scenes MAIRO still picks everything the owner never needs to see:
// the Meta objective and optimization event for the goal, the campaign
// structure, placements, bidding, Advantage+ audience, conversion tracking
// and testing. strategyExplanation() says what was chosen and why, in plain
// words, on the launch summary.

export type GuideQuestion = "what" | "goal" | "who" | "where" | "budget" | "creative" | "duration";

export const GUIDE_QUESTIONS: { id: GuideQuestion; title: string; sub: string }[] = [
  { id: "what", title: "What are you advertising?", sub: "Your whole business, one service or product, or an offer." },
  { id: "goal", title: "What would you like the ad to do?", sub: "Pick the result you care about most. MAIRO sets Meta up to chase exactly that." },
  { id: "who", title: "Who is your ideal customer?", sub: "Describe them the way you'd tell a friend. MAIRO turns it into an audience." },
  { id: "where", title: "Where do you want to advertise?", sub: "Where your customers are — near you, a few towns, a state or the whole country." },
  { id: "budget", title: "How much are you comfortable spending?", sub: "Your budget is paid to Meta from your own ad account. Nothing is spent until you approve." },
  { id: "creative", title: "What would you like your ad to show?", sub: "MAIRO can make it, or you can use your own photos, video or posts." },
  { id: "duration", title: "How long would you like to advertise?", sub: "You can stop or pause it any time." },
];

/** The five goals a new advertiser picks from, in plain words. Apps stay in the full builder. */
export const GUIDE_GOALS: { goal: AdGoal; label: string; sub: string }[] = [
  { goal: "LEADS", label: "Get enquiries", sub: "Calls, quote requests or bookings from people interested in what you do" },
  { goal: "SALES", label: "Get sales", sub: "People buying from your online store" },
  { goal: "TRAFFIC", label: "Get website visitors", sub: "People reading your site — useful when there's no form or shop yet" },
  { goal: "ENGAGEMENT", label: "Get messages", sub: "People messaging you on Messenger, Instagram or WhatsApp" },
  { goal: "AWARENESS", label: "Get noticed", sub: "As many local people as possible seeing your name" },
];

export const GUIDE_DURATIONS: { days: number | null; label: string }[] = [
  { days: 7, label: "1 week" },
  { days: 14, label: "2 weeks" },
  { days: 30, label: "1 month" },
  { days: null, label: "Until I stop it" },
];

/** Creative choices, each the Ad screen's own choice, finished on that screen. */
export const GUIDE_CREATIVE: { choice: CampaignPlan["adChoice"]; label: string; sub: string }[] = [
  { choice: "generate", label: "Let MAIRO make it", sub: "MAIRO designs the ad from your business — you approve it first" },
  { choice: "images", label: "Use my own photos", sub: "Upload pictures you already have" },
  { choice: "video", label: "Use my own video", sub: "Upload a short video" },
  { choice: "FACEBOOK_POST", label: "Promote one of my posts", sub: "A Facebook or Instagram post you've already published" },
];

/** The end of a run of `days` from now, as the plan stores it (local time in its zone). */
export function endLocalFor(days: number, timeZone: string, now = new Date()): string {
  return localInputValue(new Date(now.getTime() + days * 86_400_000), timeZone);
}

/** How long, as a plan patch. "Until I stop it" is a daily budget with no end. */
export function applyDuration(plan: Pick<CampaignPlan, "timeZone">, days: number | null, now = new Date()): Partial<CampaignPlan> {
  if (days === null) return { budgetType: "DAILY", endOnDate: false, endLocal: "" };
  return { endOnDate: true, endLocal: endLocalFor(days, plan.timeZone, now) };
}

/** A Budget Advisor option, as a plan patch: a daily budget for its length, with MAIRO's reason kept for the summary. */
export function applyBudgetOption(plan: Pick<CampaignPlan, "timeZone">, option: Pick<BudgetOption, "id" | "dailyCents" | "days" | "why">, now = new Date()): Partial<CampaignPlan> {
  return {
    budgetType: "DAILY",
    dailyAmount: option.dailyCents / 100,
    ...applyDuration(plan, option.days, now),
    budgetChoice: { id: option.id, why: option.why },
  };
}

/**
 * The owner's description, as a plan patch. Ages and gender only when they
 * said them (and never for special-category ads, which the reading already
 * clears) — saying them means they're choosing, so the plan keeps to them.
 * Otherwise MAIRO finds the customers, and the description shapes the ad.
 */
export function applyReading(plan: Pick<CampaignPlan, "audienceMode" | "ageMin" | "ageMax" | "genders">, text: string, r: AudienceReading): Partial<CampaignPlan> {
  const explicit = r.ageMin !== null || r.genders !== null;
  return {
    targetAudience: text.trim().slice(0, 1000),
    ...(explicit
      ? {
          audienceMode: "manual" as const,
          ageMin: r.ageMin ?? AGE_FLOOR,
          ageMax: r.ageMax ?? AGE_CEILING,
          genders: r.genders ?? 0,
        }
      : { audienceMode: "ai" as const }),
    ...(r.radiusMiles ? { geoRadius: r.radiusMiles } : {}),
    ...(r.nationwide ? { locationScope: "nationwide" as const } : {}),
  };
}

/** The destination MAIRO picks for a goal, said back so the owner can change it. */
export function defaultDestinationFor(
  goal: AdGoal,
  ctx: { website: string; businessPhone: string | null; local: boolean; instantForms: boolean },
): Pick<CampaignPlan, "destinationType" | "destinationValue"> {
  const allowed = destinationsFor(goal).map((d) => d.type);
  if (goal === "LEADS") {
    // A business people ring gets calls; everyone else a quick form, which
    // counts every enquiry whether or not the website reports them.
    if (ctx.local && ctx.businessPhone && allowed.includes("PHONE_CALL")) return { destinationType: "PHONE_CALL", destinationValue: ctx.businessPhone };
    return { destinationType: "LEAD_FORM", destinationValue: "" };
  }
  if (goal === "ENGAGEMENT" && allowed.includes("DIRECT_MESSAGE")) return { destinationType: "DIRECT_MESSAGE", destinationValue: "" };
  if (goal === "AWARENESS") return { destinationType: allowed.includes("WEBSITE") && ctx.website ? "WEBSITE" : allowed[0] ?? null, destinationValue: ctx.website };
  return { destinationType: allowed.includes("WEBSITE") ? "WEBSITE" : allowed[0] ?? null, destinationValue: ctx.website };
}

/** What a question already has an answer for, from the Business Brain or earlier answers. */
export function knownAnswer(plan: CampaignPlan, q: GuideQuestion): string | null {
  switch (q) {
    case "what":
      return plan.offering.trim() || null;
    case "who":
      return plan.targetAudience.trim() || null;
    default:
      return null;
  }
}

/** The plan's strategy in plain words, for the launch summary. Nothing promised. */
export function strategyExplanation(plan: CampaignPlan): string {
  const parts: string[] = [];
  if (plan.goal) {
    const dest = plan.destinationType ? destinationsFor(plan.goal).find((d) => d.type === plan.destinationType) : null;
    const want: Record<string, string> = {
      LEADS: plan.destinationType === "PHONE_CALL" ? "people likely to call you" : "people likely to get in touch",
      SALES: "people likely to buy",
      TRAFFIC: "people likely to visit your site",
      ENGAGEMENT: plan.destinationType === "DIRECT_MESSAGE" ? "people likely to message you" : "people likely to react",
      AWARENESS: "as many people as possible in your area",
      APP_PROMOTION: "people likely to install your app",
    };
    parts.push(`MAIRO sets the campaign to “${goalOption(plan.goal).label}”, so Meta looks for ${want[plan.goal] ?? "the right people"}${dest ? `, and sends them to ${dest.label.toLowerCase()}` : ""}.`);
  }
  const where = geoPhrase(plan);
  parts.push(
    plan.audienceMode === "ai"
      ? `It shows the ad ${where} and lets Meta learn which people respond${plan.targetAudience.trim() ? ", with the ad written for the customers you described" : ""}.`
      : `It keeps to the people you chose: ${where}, ages ${plan.ageMin}–${plan.ageMax}.`,
  );
  const spend = plannedSpend(plan);
  parts.push(
    plan.budgetChoice?.why
      ? `Budget: ${plan.budgetChoice.why}`
      : spend.maxCents !== null
        ? `It can spend at most ${dollars(spend.maxCents)} in total.`
        : `It spends about ${dollars(spend.perDayCents)} a day until you stop it.`,
  );
  parts.push("MAIRO handles placements, bidding and tracking, checks results every day, and asks you before raising the budget. Results aren't guaranteed.");
  return parts.join(" ");
}
