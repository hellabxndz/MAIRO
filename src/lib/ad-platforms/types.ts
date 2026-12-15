import type { Audience } from "@/lib/campaigns/audience";
import type {
  AdGoal,
  AdPlatform,
  CreativeAspect,
  SpecialAdCategory,
} from "@/generated/prisma/enums";
import type { Destination } from "@/lib/campaigns/destination";

// The one interface every advertising network is reached through.
//
// The point of this file is that nothing above it knows what a network is. A
// campaign is created, a budget is changed, performance is read — and whether
// that meant a Graph API call to Meta or a POST to TikTok's business endpoint
// is the adapter's business and nobody else's. Adding Google later is a new
// folder implementing this and a new entry in the registry; no call site above
// changes.
//
// Two decisions here are worth explaining, because both were tempting to skip.
//
// Nothing returns a raw network response. Every method returns MAIRO's own
// shape, so Meta's `spend: "24.31"` string-dollars and TikTok's integer cents
// both arrive as cents, and a caller cannot accidentally grow a dependency on
// one network's field names.
//
// Nothing throws for an ordinary failure. A revoked token, a rejected budget,
// a network having a bad afternoon — these are all normal and all end up on a
// customer's dashboard, so they are returned as values. `PlatformResult` makes
// the failure case impossible to forget, which a thrown exception does not.

/** A network call that is expected to fail sometimes. */
export type PlatformResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: PlatformError };

export type PlatformErrorKind =
  /** No connection, or the token has expired or been revoked. Reconnect. */
  | "not_connected"
  /** Connected, but the granted scopes don't cover this call. */
  | "insufficient_scope"
  /** The network refused the request itself — bad budget, policy, etc. */
  | "rejected"
  /** Timeout, 5xx, or anything else worth retrying. */
  | "unavailable"
  /** MAIRO hasn't finished this platform yet. */
  | "not_implemented";

export type PlatformError = {
  kind: PlatformErrorKind;
  /** Safe to show a business owner. Names the fix where there is one. */
  message: string;
  /** The network's own response, for logs. Never rendered. */
  detail?: unknown;
};

export function ok<T>(data: T): PlatformResult<T> {
  return { ok: true, data };
}

export function fail<T>(
  kind: PlatformErrorKind,
  message: string,
  detail?: unknown
): PlatformResult<T> {
  return { ok: false, error: { kind, message, detail } };
}

// --- account connection ----------------------------------------------------

/** An advertising account the connected login can spend from. */
export type PlatformAccount = {
  /** The network's own id. advertiser_id on TikTok, act_xxx on Meta. */
  id: string;
  name: string;
  /** Business/portfolio the account sits under, where the network has one. */
  businessId?: string | null;
  currency?: string | null;
  /** False when the network says the account can't currently run ads. */
  usable?: boolean;
};

export type ConnectAccountInput = {
  organizationId: string;
  /** The authorization code from the network's OAuth redirect. */
  code: string;
  redirectUri: string;
};

export type ConnectedAccount = {
  account: PlatformAccount;
  scopes: string[];
};

// --- campaigns -------------------------------------------------------------

export type PlatformCampaignStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED";

export type CreateCampaignInput = {
  organizationId: string;
  name: string;
  goal: AdGoal;
  dailyBudgetCents: number;
  /**
   * Campaigns are created paused unless told otherwise, on every network.
   * A campaign with no ad group and no creative under it cannot spend, but
   * "created it live by default" is the kind of default that eventually
   * spends someone's money by accident.
   */
  activate?: boolean;
  /**
   * Whether a conversion pixel exists for this organization.
   *
   * Networks refuse a conversion objective with nothing to optimize towards,
   * so the objective has to be chosen knowing this rather than corrected after
   * the campaign already exists.
   */
  hasConversionTracking?: boolean;
  /** The pixel event to optimise for, when there is one (TikTok picks its objective from it). */
  conversionEvent?: string | null;
  /**
   * What a click does, when it changes how the campaign itself must be made.
   *
   * An instant form is OUTCOME_LEADS whatever the customer's goal says, and an
   * objective cannot be changed once the campaign exists.
   */
  destination?: Destination;
  /** One total for the whole run, instead of dailyBudgetCents. Needs an end date. */
  lifetimeBudgetCents?: number | null;
  /** Meta's special ad category, when the ad falls in one. */
  specialAdCategory?: SpecialAdCategory | null;
};

export type CreatedCampaign = {
  /** The network's campaign id. */
  externalId: string;
  status: PlatformCampaignStatus;
  /**
   * TikTok only: the campaign was created through the Smart+ API, so its ad
   * group, ad and every later change must go through Smart+ too. Stored on the
   * platform campaign by the caller.
   */
  smartPlus?: boolean;
};

export type CreateAdGroupInput = {
  organizationId: string;
  externalCampaignId: string;
  name: string;
  dailyBudgetCents: number;
  goal: AdGoal;
  /** Free-form targeting, interpreted per network. */
  targeting?: Record<string, unknown>;
  /**
   * True when the campaign above already carries the budget.
   *
   * Not a detail. MAIRO sets the budget on the campaign, and Meta rejects an
   * ad set that also carries one — "you can't set a budget at the ad set level
   * when campaign budget optimization is on". An adapter that sends both fails
   * every launch, so the caller says which level owns it and the adapter obeys.
   */
  campaignOwnsBudget?: boolean;
  /**
   * What the ad is for, when that changes how the ad set must be built.
   *
   * A click-to-message ad is not only a different button: Meta needs the ad
   * set to name the inbox it is optimizing towards, and an ad set that does
   * not say so delivers as an ordinary link ad however the creative is built.
   */
  destination?: Destination;
  /**
   * The Page the ad publishes as.
   *
   * Only the ad needed this before. An instant form belongs to a Page, and the
   * ad set has to name it in promoted_object, so it is passed down too.
   */
  pageId?: string | null;
  /**
   * The conversion to optimize towards, when the business has a pixel.
   *
   * Absent means there is nothing to optimize for yet, and the adapter falls
   * back to something the network can actually deliver — rather than asking
   * for purchase optimization on an account that has never reported a
   * purchase, which Meta accepts and then under-delivers indefinitely.
   */
  conversion?: {
    pixelId: string;
    /** The network's own event name, e.g. Meta's "Purchase". */
    event: string;
  } | null;
  /**
   * When the customer wants delivery to begin, as an absolute instant.
   *
   * Absent means "as soon as the network approves it", which is the default.
   * A date here is a floor rather than a promise — ad review is asynchronous
   * and nothing delivers before it passes, so the real start is the later of
   * this and the approval.
   *
   * Adapters must send this to the network rather than relying on MAIRO to
   * hold the campaign paused until the time arrives. MAIRO does that too, but
   * it only acts while it is running; the network's own schedule keeps working
   * when MAIRO is not.
   */
  startAt?: Date | null;
  /** When delivery stops. Absent runs until someone stops it. */
  endAt?: Date | null;
  /** Whether Meta may widen the audience past what was chosen (Advantage+ audience). */
  advantageAudience?: boolean;
  /** This network's share of a total-budget campaign, for networks that budget per ad group. */
  lifetimeBudgetCents?: number | null;
  /**
   * Who sees it, in MAIRO's own terms, for networks that don't take Meta's
   * targeting shape (`targeting` above is Meta's). TikTok builds from this.
   */
  audience?: Audience | null;
};

export type CreateAdInput = {
  organizationId: string;
  externalAdGroupId: string;
  name: string;
  creative: {
    aspectRatio: CreativeAspect;
    hook?: string | null;
    primaryText?: string | null;
    headline?: string | null;
    cta?: string | null;
    /** An https URL, for networks that fetch the asset themselves. */
    mediaUrl?: string | null;
    /** The picture itself, as a data URL, for networks that want the bytes. */
    imageData?: string | null;
  };
  /**
   * A video ad (Meta): the uploaded video's id, with imageData as its
   * thumbnail.
   */
  metaVideoId?: string | null;
  /**
   * Run an existing Meta creative as it is — from an ad already in the
   * account. Nothing is uploaded or written; the creative already has both.
   */
  reuseCreativeId?: string | null;
  /**
   * A video ad for networks that fetch the file themselves (TikTok): the
   * public address of the video and of a still for its cover.
   */
  video?: { url: string; posterUrl: string } | null;
  /** The name the ad appears under, where the network needs one (TikTok). */
  displayName?: string | null;
  /**
   * What a click does. Networks build a different creative for each, so this
   * is required — an ad with nowhere to go is not an ad.
   */
  destination: Destination;
  /**
   * A post the business already published, run as the ad itself.
   *
   * When set, `creative` is ignored: there is nothing to generate, upload or
   * write, because the post already carries its own picture and words. The
   * whole appeal is that real people already responded to this exact thing.
   */
  boostPostId?: string | null;
  /** An Instagram post to run as the ad, the same way. Meta only. */
  boostInstagramMediaId?: string | null;
};

export type CreatedEntity = { externalId: string };

// --- performance -----------------------------------------------------------

/**
 * The figures every network can answer for, in MAIRO's units.
 *
 * Money is always integer cents. Rates are always fractions, not percentages,
 * so 0.0134 is a 1.34% click-through rate — networks disagree about which they
 * return and converting at the edge means the rest of the app never has to ask.
 *
 * Every field is nullable and that is load-bearing. A campaign that has never
 * been switched on has no impressions because nothing ran; reporting that as
 * zero reads as failure when the truth is "this hasn't started". Null means
 * not known, zero means measured and it was zero.
 */
export type PlatformMetrics = {
  spendCents: number | null;
  impressions: number | null;
  reach: number | null;
  clicks: number | null;
  ctr: number | null;
  cpcCents: number | null;
  cpmCents: number | null;
  conversions: number | null;
  purchases: number | null;
  costPerPurchaseCents: number | null;
  revenueCents: number | null;
  roas: number | null;

  /**
   * Video and profile figures.
   *
   * Meta returns none of these and never will for most of them, so they stay
   * null there rather than being faked as zero. They are on the shared type
   * rather than a TikTok-only extension because the analytics screen renders
   * one table across platforms, and an optional field it can skip is simpler
   * than a union it has to narrow.
   */
  videoViews: number | null;
  videoViews2s: number | null;
  videoViews6s: number | null;
  averageWatchTimeSeconds: number | null;
  videoCompletionRate: number | null;
  profileVisits: number | null;
  followersGained: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;

  /**
   * Results for goals other than sales, read from Meta's actions when the
   * account tracks them. Optional and null when not tracked — a mission
   * about appointments must never show clicks as if they were bookings.
   */
  leads?: number | null;
  /**
   * Leads MAIRO's own hosted form received for this campaign over the same
   * days — set only on campaign-level figures by the daily review
   * (lib/decisions/gather.ts). Kept apart from `leads` (what Meta counted) so
   * a check comparing the two still can; results use it only when Meta
   * counted none (no pixel on the form).
   */
  formLeads?: number | null;
  /** Calls Meta counted from a call ad (insightActions.calls). */
  calls?: number | null;
  /** Meta's Schedule event: booked appointments, when the pixel sends it. */
  bookings?: number | null;
  /** Calls, messages started and Contact events. */
  contacts?: number | null;
  landingPageViews?: number | null;
  /** Meta's post engagement: reactions, comments, shares, clicks. Attention, never sales. */
  engagement?: number | null;
};

export const EMPTY_METRICS: PlatformMetrics = {
  spendCents: null,
  impressions: null,
  reach: null,
  clicks: null,
  ctr: null,
  cpcCents: null,
  cpmCents: null,
  conversions: null,
  purchases: null,
  costPerPurchaseCents: null,
  revenueCents: null,
  roas: null,
  videoViews: null,
  videoViews2s: null,
  videoViews6s: null,
  averageWatchTimeSeconds: null,
  videoCompletionRate: null,
  profileVisits: null,
  followersGained: null,
  likes: null,
  comments: null,
  shares: null,
};

export type DateRange = { since: Date; until: Date };

export type CampaignPerformance = {
  externalCampaignId: string;
  metrics: PlatformMetrics;
};

export type CreativePerformance = {
  externalAdId: string;
  metrics: PlatformMetrics;
};

/** One day's figures, across the campaigns asked about. `date` is YYYY-MM-DD. */
export type DailyPerformance = {
  date: string;
  metrics: PlatformMetrics;
};

/** Figures for one place the ads showed — on Meta, "facebook" or "instagram". */
export type PublisherPerformance = {
  publisher: string;
  metrics: PlatformMetrics;
};

// --- the interface ---------------------------------------------------------

export interface AdPlatformAdapter {
  readonly platform: AdPlatform;

  /**
   * Finishes an OAuth handshake and stores the resulting credentials.
   *
   * Takes an authorization code, never a username and password. No network
   * here is given a customer's login and none ever should be — MAIRO holds
   * revocable, scoped tokens or it holds nothing.
   */
  connectAccount(input: ConnectAccountInput): Promise<PlatformResult<ConnectedAccount>>;

  /** The advertising accounts the stored connection can spend from. */
  getAccounts(organizationId: string): Promise<PlatformResult<PlatformAccount[]>>;

  createCampaign(input: CreateCampaignInput): Promise<PlatformResult<CreatedCampaign>>;
  /**
   * Which level of the hierarchy carries the budget on this network.
   *
   * Not cosmetic. Meta refuses an ad set budget when the campaign has one;
   * TikTok expects the ad group to carry it unless campaign optimization is
   * explicitly turned on. Getting it wrong fails every launch, so the adapter
   * states it and the launcher obeys rather than each guessing about the other.
   */
  readonly budgetLevel: "campaign" | "adgroup";

  createAdGroup(input: CreateAdGroupInput): Promise<PlatformResult<CreatedEntity>>;
  createAd(input: CreateAdInput): Promise<PlatformResult<CreatedEntity>>;

  /**
   * Moves the start time of an ad group that already exists.
   *
   * Separate from createAdGroup because a customer who books a launch for
   * Friday and then changes their mind on Wednesday must not have a second
   * campaign built for them. Passing null clears the schedule, which means
   * "start as soon as it is approved".
   *
   * Networks generally refuse to move the start of something already
   * delivering, so this is only called on a campaign that has not begun.
   */
  updateSchedule(input: {
    organizationId: string;
    externalAdGroupId: string;
    startAt: Date | null;
    /** The campaign's booked end, which a network that rewrites the whole schedule must keep. */
    endAt?: Date | null;
  }): Promise<PlatformResult<void>>;

  updateBudget(input: {
    organizationId: string;
    externalCampaignId: string;
    dailyBudgetCents: number;
  }): Promise<PlatformResult<void>>;

  pauseCampaign(input: {
    organizationId: string;
    externalCampaignId: string;
  }): Promise<PlatformResult<void>>;

  /**
   * Switches the campaign on, along with the ad set and ad MAIRO built under
   * it. Those are created switched off, and a network only delivers when all
   * three are on.
   */
  resumeCampaign(input: {
    organizationId: string;
    externalCampaignId: string;
    externalAdGroupId?: string | null;
    externalAdId?: string | null;
    /** Test versions in the same ad set, switched on with the main ad. */
    extraExternalAdIds?: string[];
  }): Promise<PlatformResult<void>>;

  getCampaignPerformance(input: {
    organizationId: string;
    externalCampaignIds: string[];
    range?: DateRange;
  }): Promise<PlatformResult<CampaignPerformance[]>>;

  getCreativePerformance(input: {
    organizationId: string;
    externalCampaignId: string;
    range?: DateRange;
  }): Promise<PlatformResult<CreativePerformance[]>>;

  /**
   * Switches one ad off, leaving its campaign and the other ads running.
   *
   * Optional, like the one below: a network without ad-level control leaves
   * it out, and MAIRO Decisions simply doesn't offer the changes that need it
   * there rather than pretending to make them.
   */
  pauseAd?(input: { organizationId: string; externalAdId: string }): Promise<PlatformResult<void>>;

  /**
   * Replaces who an existing ad group reaches.
   *
   * `targeting` is in the network's own shape, built by the same function the
   * launch uses, so a change and a fresh launch can't describe an audience
   * differently.
   */
  updateAdGroupTargeting?(input: {
    organizationId: string;
    externalAdGroupId: string;
    targeting: Record<string, unknown>;
    advantageAudience: boolean;
  }): Promise<PlatformResult<void>>;

  /**
   * The same figures as getCampaignPerformance, one row per day, added up
   * across the campaigns. Days nothing delivered are absent, not zero-filled —
   * the caller decides how to draw them.
   *
   * Optional: the Advanced dashboard's chart asks for it and leaves the chart
   * out on a network that can't answer.
   */
  getDailyPerformance?(input: {
    organizationId: string;
    externalCampaignIds: string[];
    range: DateRange;
  }): Promise<PlatformResult<DailyPerformance[]>>;

  /** The same figures split by where the ads showed (Facebook, Instagram…). */
  getPublisherBreakdown?(input: {
    organizationId: string;
    externalCampaignIds: string[];
    range: DateRange;
  }): Promise<PlatformResult<PublisherPerformance[]>>;
}
