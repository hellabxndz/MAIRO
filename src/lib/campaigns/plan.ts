import type {
  AdDestination,
  AdGoal,
  MessageChannel,
  MetaPlacement,
  SpecialAdCategory,
} from "@/generated/prisma/enums";
import type { PagePost } from "@/lib/campaigns/sales-source";
import type { Promotes } from "@/lib/campaigns/objectives";
import { AGE_CEILING, AGE_FLOOR, type GeoTarget, type LocationScope } from "@/lib/campaigns/audience";
import { instantFromLocal } from "@/lib/campaigns/schedule";
import type { CopyOption } from "@/lib/campaigns/ad-copy";

// Everything the Create wizard knows about the campaign being planned, in one
// serializable shape: it is what the screens edit, what a draft saves, what the
// review checks and what becomes the form the server builds from.

/** The Create wizard's screens, in order. */
export const WIZARD_STEPS = [
  { id: "business", label: "Your Business" },
  { id: "goal", label: "Your Goal" },
  { id: "audience", label: "Your Audience" },
  { id: "budget", label: "Your Budget" },
  { id: "ad", label: "Your Advertisement" },
  { id: "review", label: "AI Review" },
  { id: "launch", label: "Launch" },
] as const;

export type WizardStep = (typeof WIZARD_STEPS)[number]["id"];

export function isWizardStep(value: unknown): value is WizardStep {
  return WIZARD_STEPS.some((s) => s.id === value);
}

export type AdChoice =
  | "none"
  | "generate"
  | "attached"
  | "upload"
  /** A video the customer uploads. */
  | "video"
  /** Pictures the customer uploads themselves — no credits, one ad each. */
  | "images"
  /** An ad already in their Meta ad account. */
  | "EXISTING_AD"
  | "later"
  | "FACEBOOK_POST"
  | "INSTAGRAM_POST";

export type CampaignPlan = {
  service: "meta";
  /** Who the campaign is for — the business, unless they said otherwise. */
  businessName: string;
  promotes: Promotes | null;
  /** The product, service or offer, when it's one thing. */
  promotesDetail: string;
  offering: string;
  targetAudience: string;
  differentiator: string;
  website: string;
  goal: AdGoal | null;
  destinationType: AdDestination | null;
  /** The URL, phone number or app store link the destination needs. */
  destinationValue: string;
  /**
   * For an enquiry form: Meta's own instant form (opens inside Facebook or
   * Instagram, details prefilled) or the page MAIRO hosts.
   */
  leadFormDelivery: "HOSTED_PAGE" | "META_NATIVE";
  messageChannel: MessageChannel;
  metaAppId: string;
  audienceMode: "ai" | "manual";
  geoKey: string | null;
  geoLabel: string | null;
  geoRadius: number;
  /**
   * Where the ad runs, as the owner chose it (lib/campaigns/locations.ts).
   * Null in drafts saved before the choice existed: read as "local" with a
   * city, otherwise nationwide.
   */
  locationScope?: LocationScope | null;
  /** Several cities, ZIP codes, states or a pin, for the scopes that take them. */
  places?: GeoTarget[];
  ageMin: number;
  ageMax: number;
  genders: number;
  specialAdCategory: SpecialAdCategory | null;
  choosingPlacements: boolean;
  placements: MetaPlacement[];
  budgetType: "DAILY" | "LIFETIME";
  /** Dollars per day. */
  dailyAmount: number;
  /** Dollars for the whole run. */
  lifetimeAmount: number;
  /**
   * The Budget Advisor option the owner chose, when they used it — so the
   * launch summary can say why this budget, in MAIRO's words.
   */
  budgetChoice?: { id: "testing" | "recommended" | "growth"; why: string } | null;
  /** The most the owner said they're comfortable spending a day, in dollars; null when not said. */
  comfortDaily?: number | null;
  /** Meta's share of the budget, in whole per cent. Always 100 now MAIRO runs Meta only. */
  metaPercent: number;
  startOnDate: boolean;
  startLocal: string;
  endOnDate: boolean;
  endLocal: string;
  timeZone: string;
  adChoice: AdChoice;
  selectedPost: PagePost | null;
  /**
   * The Instagram account an Instagram post ad runs as (an IG user id), when
   * adChoice is "INSTAGRAM_POST". The picker lists only this account's posts,
   * and choosing another account clears selectedPost. Re-checked against the
   * business's own accounts on Meta before the ad is built.
   */
  instagramUserId?: string | null;
  attachedPreview: string | null;
  /** The Creative Studio asset attached as the ad's picture. */
  studioAssetId: string | null;
  /**
   * The destination URL saved with the attached creative's ad details, or
   * empty. A website destination starts from it rather than the homepage.
   */
  creativeLink?: string;
  video: PlanVideo | null;
  /** The customer's own pictures, when adChoice is "images". */
  images: PlanImage[];
  existingAd: { id: string; name: string; thumbnailUrl: string | null; headline: string | null; body: string | null } | null;
  /** The versions of the ad's words, as written and then edited. */
  copyOptions: CopyOption[];
  /** Which version runs. */
  chosenCopy: number;
  /** Run several versions as separate ads and let Meta favour the winner. */
  testing: boolean;
  /** The versions in the test, by index into copyOptions. */
  testPicks: number[];
  /** What the owner told MAIRO about this campaign only (see CampaignContext). */
  context: CampaignContext;
};

/**
 * Campaign information: temporary facts that belong to this campaign and
 * never to the Business Profile — a current promotion, when it ends, a new
 * drop, a seasonal push. Answers to the Campaign Review's campaign questions
 * land here, so "20% off this weekend" is never remembered as a permanent
 * fact about the business.
 */
export type CampaignContext = {
  /** The promotion running for this campaign, in the owner's words. Empty when none. */
  promotion: string;
  /** When it ends, as the owner said it. */
  promotionEnds: string;
  /** Limited stock, a new drop, a seasonal moment — a real reason to act now. */
  urgency: string;
  /** Other campaign-only answers, by question id. */
  answers: Record<string, string>;
  /** Score areas the owner chose to keep as they are. */
  kept: string[];
};

export const EMPTY_CONTEXT: CampaignContext = { promotion: "", promotionEnds: "", urgency: "", answers: {}, kept: [] };

/** A draft saved before the field existed, or with parts missing, reads as empty. */
export function contextOf(plan: Pick<CampaignPlan, "context">): CampaignContext {
  const c = plan.context as Partial<CampaignContext> | undefined;
  return {
    promotion: typeof c?.promotion === "string" ? c.promotion : "",
    promotionEnds: typeof c?.promotionEnds === "string" ? c.promotionEnds : "",
    urgency: typeof c?.urgency === "string" ? c.urgency : "",
    answers: c?.answers && typeof c.answers === "object" ? c.answers : {},
    kept: Array.isArray(c?.kept) ? c.kept.filter((k): k is string => typeof k === "string") : [],
  };
}

export type PlanImage = {
  url: string;
  name: string;
  width: number;
  height: number;
};

/** How many of their own pictures one campaign takes. */
export const MAX_OWN_IMAGES = 5;

export type PlanVideo = {
  url: string;
  posterUrl: string;
  name: string;
  width: number;
  height: number;
  durationSec: number;
  bytes: number;
};

/** The ad choices that carry words the customer writes. */
export function hasOwnWords(plan: Pick<CampaignPlan, "adChoice">): boolean {
  return plan.adChoice === "attached" || plan.adChoice === "video" || plan.adChoice === "images";
}

/** The versions that will run, in order: the chosen one first. */
export function runningCopy(plan: CampaignPlan): CopyOption[] {
  const chosen = plan.copyOptions[plan.chosenCopy];
  if (!chosen) return [];
  if (!plan.testing) return [chosen];
  const others = plan.testPicks
    .filter((i) => i !== plan.chosenCopy)
    .map((i) => plan.copyOptions[i])
    .filter((c): c is CopyOption => Boolean(c));
  return [chosen, ...others];
}

export function newPlan(input: {
  service: CampaignPlan["service"];
  businessName: string;
  website: string | null;
  offering: string | null;
  targetAudience: string | null;
  differentiator: string | null;
  messageChannel: MessageChannel;
  timeZone: string;
  metaPercent: number;
  /** Where an enquiry form opens by default: Meta's instant form once MAIRO may create one. */
  leadFormDelivery?: CampaignPlan["leadFormDelivery"];
}): CampaignPlan {
  return {
    service: input.service,
    businessName: input.businessName,
    promotes: null,
    promotesDetail: "",
    offering: input.offering ?? "",
    targetAudience: input.targetAudience ?? "",
    differentiator: input.differentiator ?? "",
    website: input.website ?? "",
    goal: null,
    destinationType: null,
    destinationValue: "",
    leadFormDelivery: input.leadFormDelivery ?? "HOSTED_PAGE",
    messageChannel: input.messageChannel,
    metaAppId: "",
    audienceMode: "ai",
    geoKey: null,
    geoLabel: null,
    geoRadius: 10,
    locationScope: null,
    places: [],
    ageMin: AGE_FLOOR,
    ageMax: AGE_CEILING,
    genders: 0,
    specialAdCategory: null,
    choosingPlacements: false,
    placements: [],
    budgetType: "DAILY",
    dailyAmount: 20,
    lifetimeAmount: 300,
    budgetChoice: null,
    comfortDaily: null,
    metaPercent: input.metaPercent,
    startOnDate: false,
    startLocal: "",
    endOnDate: false,
    endLocal: "",
    timeZone: input.timeZone,
    adChoice: "none",
    selectedPost: null,
    instagramUserId: null,
    attachedPreview: null,
    studioAssetId: null,
    video: null,
    images: [],
    existingAd: null,
    copyOptions: [],
    chosenCopy: 0,
    testing: false,
    testPicks: [],
    context: { ...EMPTY_CONTEXT, answers: {}, kept: [] },
  };
}

/** The budget choices offered before "custom". */
export const DAILY_PRESETS = [10, 20, 50] as const;

/** Below this Meta can barely deliver at all; the review blocks it. */
export const MIN_DAILY_CENTS = 100;
/** Below this there's rarely enough delivery to learn from; the review says so. */
export const LOW_DAILY_CENTS = 500;

export type PlannedSpend = {
  /** The most this plan can spend, in cents. Null when it runs with no end. */
  maxCents: number | null;
  /** What it spends in a typical day, in cents. */
  perDayCents: number;
  /** How many days it runs, when it has an end. */
  days: number | null;
  /** What 30 days costs, for a campaign with no end. */
  per30DaysCents: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The planned spend, worked out the way the networks will spend it.
 *
 * A daily budget with no end has no maximum — it runs until stopped — so the
 * honest figure is what 30 days costs, not an invented total.
 */
export function plannedSpend(plan: CampaignPlan, now: Date = new Date()): PlannedSpend {
  const start = plan.startOnDate ? instantFromLocal(plan.startLocal, plan.timeZone) : null;
  const end = plan.endOnDate ? instantFromLocal(plan.endLocal, plan.timeZone) : null;
  const from = start && start.getTime() > now.getTime() ? start : now;
  const days = end ? Math.max(1, Math.ceil((end.getTime() - from.getTime()) / DAY_MS)) : null;

  if (plan.budgetType === "LIFETIME") {
    const total = Math.round(plan.lifetimeAmount * 100);
    const perDay = days ? Math.floor(total / days) : total;
    return { maxCents: total, perDayCents: perDay, days, per30DaysCents: perDay * 30 };
  }

  const perDay = Math.round(plan.dailyAmount * 100);
  return {
    maxCents: days ? perDay * days : null,
    perDayCents: perDay,
    days,
    per30DaysCents: perDay * 30,
  };
}

/** Whole dollars, for amounts shown to a person. */
export function dollars(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  });
}
