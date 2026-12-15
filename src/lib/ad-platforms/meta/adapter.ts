import {
  EMPTY_METRICS,
  fail,
  ok,
  type AdPlatformAdapter,
  type CampaignPerformance,
  type ConnectedAccount,
  type CreateAdGroupInput,
  type CreateAdInput,
  type CreateCampaignInput,
  type CreatedCampaign,
  type CreatedEntity,
  type CreativePerformance,
  type DailyPerformance,
  type DateRange,
  type PlatformAccount,
  type PlatformMetrics,
  type PublisherPerformance,
  type PlatformResult,
} from "../types";
import { loadCredentials, markConnectionProblem } from "../connections";
import { MetaApiError, metaGraphRequest, RESULTS_TTL } from "@/lib/meta/client";
import { createMetaCampaign, metaObjectiveFor } from "@/lib/meta/campaigns";
import { loadMetaConnection } from "@/lib/meta/connection";
import { isSchedulable, metaStartTime } from "@/lib/campaigns/schedule";
import { CHANNEL_META, type Destination } from "@/lib/campaigns/destination";
import { isCallAd, metaCapabilities, optimizationCapability } from "@/lib/meta-intelligence/capabilities";
import { findInstagramAccount } from "@/lib/instagram/publish";
import { checkInstagramPostForAd } from "@/lib/meta/instagram-posts";
import {
  createAdCreative,
  createMetaAd,
  metaCustomEventType,
  uploadAdImage,
} from "@/lib/meta/creatives";

// Meta behind the shared interface.
//
// This is a wrapper, not a rewrite. The Graph calls it makes are the ones in
// src/lib/meta/* that have been running in production — createCampaign is
// literally the existing helper. What this file adds is the shape: the same
// method names, the same units and the same never-throw contract as every
// other network, so the code above can hold a list of adapters and not care
// which is which.
//
// Meta's own OAuth is not routed through here. It has a working callback at
// /api/meta/callback that predates this interface and does more than the
// interface describes (Page discovery, long-lived token exchange), so
// connectAccount reports that rather than offering a second, worse path to the
// same thing. The interface is for the code that runs campaigns; connecting
// Meta stays where it is.

export function toFailureKind(error: MetaApiError) {
  // Meta signals a dead token with 190, and permission problems with 200/10.
  const code = (error.body as { error?: { code?: number } } | null)?.error?.code;
  if (code === 190 || error.status === 401) return "not_connected" as const;
  if (code === 10 || code === 200) return "insufficient_scope" as const;
  if (error.status >= 500) return "unavailable" as const;
  return "rejected" as const;
}

async function toFailure<T>(
  organizationId: string,
  error: unknown,
  fallback: string
): Promise<PlatformResult<T>> {
  if (error instanceof MetaApiError) {
    const kind = toFailureKind(error);
    if (kind === "not_connected") {
      await markConnectionProblem(
        organizationId,
        "META",
        "TOKEN_EXPIRED",
        "Meta's permission for MAIRO has expired. Reconnect to keep campaigns running."
      );
      return fail(
        kind,
        "Meta's permission for MAIRO has expired or been revoked. Reconnect Meta in Settings.",
        error.body
      );
    }
    if (kind === "insufficient_scope") {
      return fail(
        kind,
        "This Meta account didn't grant MAIRO permission for that. Reconnect Meta and approve every permission it asks for.",
        error.body
      );
    }
    if (kind === "unavailable") {
      return fail(kind, "Meta didn't respond. Nothing was changed — try again shortly.", error.body);
    }
    return fail("rejected", `Meta rejected this: ${error.message}`, error.body);
  }
  return fail("unavailable", fallback, error);
}

async function credentialsOr<T>(organizationId: string) {
  const creds = await loadCredentials(organizationId, "META");
  if (!creds) {
    return {
      ok: false as const,
      result: fail<T>("not_connected", "No Meta account is connected. Connect one in Settings."),
    };
  }
  if (creds.status !== "CONNECTED") {
    return {
      ok: false as const,
      result: fail<T>("not_connected", "The Meta connection needs attention. Reconnect it in Settings."),
    };
  }
  return { ok: true as const, creds };
}

/** Meta reports money as a decimal string of whole currency units. */
function unitsToCents(value: string | number | undefined | null): number | null {
  if (value === undefined || value === null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

function num(value: string | number | undefined | null): number | null {
  if (value === undefined || value === null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

type MetaAction = { action_type: string; value: string };

type MetaInsightRow = {
  campaign_id?: string;
  date_start?: string;
  publisher_platform?: string;
  ad_id?: string;
  spend?: string;
  impressions?: string;
  reach?: string;
  clicks?: string;
  ctr?: string;
  cpc?: string;
  cpm?: string;
  actions?: MetaAction[];
  action_values?: MetaAction[];
  purchase_roas?: MetaAction[];
};

/**
 * Pulls one action type out of Meta's actions array.
 *
 * Meta reports conversions as a list of {action_type, value} rather than as
 * columns, and the action type that means "a purchase" differs by how the
 * advertiser set up their pixel — omni_purchase covers both web and offline,
 * purchase covers only the pixel. Trying them in order is what makes the
 * number match what the advertiser sees in Ads Manager.
 */
function actionValue(actions: MetaAction[] | undefined, types: string[]): number | null {
  if (!actions) return null;
  for (const type of types) {
    const hit = actions.find((a) => a.action_type === type);
    if (hit) return num(hit.value);
  }
  return null;
}

// Which insight action types count as each result: metaCapabilities.insightActions.
const PURCHASE_TYPES = metaCapabilities.insightActions.purchases;
const LEAD_TYPES = metaCapabilities.insightActions.leads;
const BOOKING_TYPES = metaCapabilities.insightActions.bookings;
const CONTACT_TYPES = metaCapabilities.insightActions.contacts;

/** Adds up several action types that each count once (messages + calls + contacts). */
function actionSum(actions: MetaAction[] | undefined, types: string[]): number | null {
  if (!actions) return null;
  const hits = types.map((t) => actions.find((a) => a.action_type === t)).filter(Boolean) as MetaAction[];
  return hits.length ? hits.reduce((n, a) => n + (num(a.value) ?? 0), 0) : null;
}

export const metaAdapter: AdPlatformAdapter = {
  platform: "META",
  // The campaign carries daily_budget, so the ad set must not.
  budgetLevel: "campaign",

  async connectAccount(): Promise<PlatformResult<ConnectedAccount>> {
    return fail(
      "not_implemented",
      "Meta connects through its own flow at /api/meta/connect, which also finds the business's Page and exchanges for a long-lived token."
    );
  },

  async getAccounts(organizationId: string): Promise<PlatformResult<PlatformAccount[]>> {
    const loaded = await credentialsOr<PlatformAccount[]>(organizationId);
    if (!loaded.ok) return loaded.result;

    try {
      const res = await metaGraphRequest<{
        data: { id: string; name?: string; currency?: string; account_status?: number }[];
      }>("/me/adaccounts", {
        accessToken: loaded.creds.accessToken,
        params: { fields: "id,name,currency,account_status" },
      });
      return ok(
        res.data.map((a) => ({
          id: a.id,
          name: a.name ?? a.id,
          currency: a.currency ?? null,
          // Meta's account_status 1 is ACTIVE; everything else can't spend.
          usable: a.account_status === undefined ? true : a.account_status === 1,
        }))
      );
    } catch (error) {
      return toFailure(organizationId, error, "Couldn't read your Meta ad accounts.");
    }
  },

  async createCampaign(input: CreateCampaignInput): Promise<PlatformResult<CreatedCampaign>> {
    const loaded = await credentialsOr<CreatedCampaign>(input.organizationId);
    if (!loaded.ok) return loaded.result;

    try {
      const campaign = await createMetaCampaign({
        adAccountId: loaded.creds.externalAccountId,
        accessToken: loaded.creds.accessToken,
        name: input.name,
        goal: input.goal,
        dailyBudgetCents: input.dailyBudgetCents,
        status: input.activate ? "ACTIVE" : "PAUSED",
        hasConversionTracking: input.hasConversionTracking ?? false,
        usesInstantForm: input.destination?.type === "INSTANT_FORM",
        usesCalls: input.destination?.type === "PHONE_CALL",
        lifetimeBudgetCents: input.lifetimeBudgetCents ?? null,
        specialAdCategory: input.specialAdCategory ?? null,
      });
      return ok({
        externalId: campaign.id,
        status: input.activate ? "ACTIVE" : "PAUSED",
      });
    } catch (error) {
      return toFailure(input.organizationId, error, "Couldn't create the campaign on Meta.");
    }
  },

  async createAdGroup(input: CreateAdGroupInput): Promise<PlatformResult<CreatedEntity>> {
    const loaded = await credentialsOr<CreatedEntity>(input.organizationId);
    if (!loaded.ok) return loaded.result;

    // An Instagram thread needs an Instagram account on the Page. Checked here
    // because Meta's refusal for this names destination_type and not Instagram,
    // and because the answer is one Graph call MAIRO already knows how to make
    // — far better than a customer reading "Invalid parameter" and having no
    // idea their Page was never linked.
    if (
      input.destination?.type === "DIRECT_MESSAGE" &&
      input.destination.channel === "INSTAGRAM"
    ) {
      const account = await findInstagramAccount(input.organizationId);
      if (!account.ok) return fail("rejected", account.error.message);
      if (!account.data) {
        return fail(
          "rejected",
          "This ad opens Instagram messages, but no Instagram account is linked to your Facebook Page. Link one in Meta Business settings, then launch again."
        );
      }
    }

    try {
      const res = await metaGraphRequest<{ id: string }>(
        `/${loaded.creds.externalAccountId}/adsets`,
        {
          method: "POST",
          accessToken: loaded.creds.accessToken,
          body: metaAdSetBody(input),
        }
      );
      return ok({ externalId: res.id });
    } catch (error) {
      return toFailure(input.organizationId, error, "Couldn't create the ad set on Meta.");
    }
  },

  /**
   * Uploads the picture, builds the creative and attaches the ad.
   *
   * Three dependent calls, each of which can fail on its own, so the failures
   * are separated: a missing Page is a different problem from an oversized
   * image and needs a different sentence. Everything lands PAUSED.
   */
  async createAd(input: CreateAdInput): Promise<PlatformResult<CreatedEntity>> {
    const loaded = await credentialsOr<CreatedEntity>(input.organizationId);
    if (!loaded.ok) return loaded.result;

    const connection = await loadMetaConnection(input.organizationId);
    // An ad is always published *by* a Page, even one that only ever runs as
    // an ad. Checked here rather than left to Meta, whose error for this names
    // object_story_spec and not the Page.
    if (!connection?.pageId) {
      return fail(
        "rejected",
        "Meta needs a Facebook Page to publish the ad from, and none is picked yet. Choose one on the Meta connection screen."
      );
    }

    // An ad already in the account: a new ad pointing at its creative. The
    // creative carries its own picture, words and destination.
    if (input.reuseCreativeId) {
      try {
        const ad = await createMetaAd({
          adAccountId: loaded.creds.externalAccountId,
          accessToken: loaded.creds.accessToken,
          name: input.name,
          adSetId: input.externalAdGroupId,
          creativeId: input.reuseCreativeId,
        });
        return ok({ externalId: ad.id });
      } catch (error) {
        return toFailure(input.organizationId, error, "Couldn't run that existing ad in the new campaign.");
      }
    }

    // None of the below applies to a post that already exists. It has its own
    // picture and its own words, on Meta, and demanding a generated image and a
    // written headline first would refuse the one kind of ad that needs neither.
    const boosting = Boolean(input.boostPostId || input.boostInstagramMediaId);

    // An Instagram post runs as the Instagram account it's on — checked with
    // Meta now, not assumed: the post must still exist, be on one of this
    // business's own Instagram accounts (its Page's or its ad account's), and
    // not be marked by Meta as unpromotable.
    let instagram: { mediaId: string; userId: string } | null = null;
    if (input.boostInstagramMediaId) {
      const check = await checkInstagramPostForAd(input.organizationId, input.boostInstagramMediaId);
      if (!check.ok) return fail(check.retryable ? "unavailable" : "rejected", check.error);
      instagram = { mediaId: input.boostInstagramMediaId, userId: check.instagramUserId };
    }

    if (!boosting && !input.creative.imageData) {
      return fail("rejected", "This creative has no finished picture to run.");
    }
    if (!boosting && (!input.creative.headline || !input.creative.primaryText)) {
      return fail(
        "rejected",
        "This creative is missing its headline or its main text, so MAIRO won't build an ad from it."
      );
    }

    try {
      // Skipped entirely when boosting: there is no picture to upload, and
      // uploading one would cost a Graph call to produce a hash nothing reads.
      const image = boosting
        ? null
        : await uploadAdImage(
            loaded.creds.externalAccountId,
            loaded.creds.accessToken,
            input.creative.imageData!,
            input.name
          );

      const creative = await createAdCreative({
        adAccountId: loaded.creds.externalAccountId,
        accessToken: loaded.creds.accessToken,
        name: input.name,
        pageId: connection.pageId,
        imageHash: image?.hash ?? "",
        videoId: boosting ? null : (input.metaVideoId ?? null),
        boostPostId: input.boostPostId ?? null,
        instagram,
        destination: input.destination,
        message: input.creative.primaryText ?? "",
        headline: input.creative.headline ?? "",
        callToAction: input.creative.cta ?? null,
      });

      const ad = await createMetaAd({
        adAccountId: loaded.creds.externalAccountId,
        accessToken: loaded.creds.accessToken,
        name: input.name,
        adSetId: input.externalAdGroupId,
        creativeId: creative.id,
      });

      return ok({ externalId: ad.id });
    } catch (error) {
      return toFailure(input.organizationId, error, "Couldn't build the ad on Meta.");
    }
  },

  async updateBudget(input): Promise<PlatformResult<void>> {
    const loaded = await credentialsOr<void>(input.organizationId);
    if (!loaded.ok) return loaded.result;

    try {
      await metaGraphRequest(`/${input.externalCampaignId}`, {
        method: "POST",
        accessToken: loaded.creds.accessToken,
        body: { daily_budget: input.dailyBudgetCents },
      });
      return ok(undefined);
    } catch (error) {
      return toFailure(input.organizationId, error, "Couldn't change the budget on Meta.");
    }
  },

  /**
   * Moves an ad set's start time after it has been created.
   *
   * Meta takes the same start_time field on an update as on a create, so this
   * is one POST. Clearing it back to "start on approval" is the awkward case —
   * Meta has no "unset" for start_time, so the nearest honest thing is to move
   * it to now, which lets delivery begin the moment review passes.
   */
  async updateSchedule(input): Promise<PlatformResult<void>> {
    const loaded = await credentialsOr<void>(input.organizationId);
    if (!loaded.ok) return loaded.result;

    try {
      await metaGraphRequest(`/${input.externalAdGroupId}`, {
        method: "POST",
        accessToken: loaded.creds.accessToken,
        body: {
          start_time: isSchedulable(input.startAt)
            ? metaStartTime(input.startAt)
            : metaStartTime(new Date()),
        },
      });
      return ok(undefined);
    } catch (error) {
      return toFailure(
        input.organizationId,
        error,
        "Couldn't move the start time on Meta."
      );
    }
  },

  async pauseCampaign(input): Promise<PlatformResult<void>> {
    return setStatus(input.organizationId, input.externalCampaignId, "PAUSED");
  },

  async resumeCampaign(input): Promise<PlatformResult<void>> {
    // The ad and ad set are built PAUSED. Switched on first, campaign last:
    // the campaign is what starts spending, so a failure part-way through
    // leaves nothing running.
    for (const id of [...(input.extraExternalAdIds ?? []), input.externalAdId, input.externalAdGroupId]) {
      if (!id) continue;
      const result = await setStatus(input.organizationId, id, "ACTIVE");
      if (!result.ok) return result;
    }
    return setStatus(input.organizationId, input.externalCampaignId, "ACTIVE");
  },

  async getCampaignPerformance(input): Promise<PlatformResult<CampaignPerformance[]>> {
    const loaded = await credentialsOr<CampaignPerformance[]>(input.organizationId);
    if (!loaded.ok) return loaded.result;
    if (input.externalCampaignIds.length === 0) return ok([]);

    try {
      // One account-level call filtered to these campaigns, rather than one
      // call per campaign. The plan limits cap campaigns at ten, so this is
      // the difference between one round trip and ten on every dashboard load.
      const res = await metaGraphRequest<{ data: MetaInsightRow[] }>(
        `/${loaded.creds.externalAccountId}/insights`,
        {
          accessToken: loaded.creds.accessToken,
          cacheFor: RESULTS_TTL,
          params: {
            level: "campaign",
            fields:
              "campaign_id,spend,impressions,reach,clicks,ctr,cpc,cpm,actions,action_values,purchase_roas",
            filtering: JSON.stringify([
              { field: "campaign.id", operator: "IN", value: input.externalCampaignIds },
            ]),
            ...(input.range
              ? {
                  time_range: JSON.stringify({
                    since: input.range.since.toISOString().slice(0, 10),
                    until: input.range.until.toISOString().slice(0, 10),
                  }),
                }
              : { date_preset: "maximum" }),
          },
        }
      );

      return ok(
        res.data.map((row) => ({
          externalCampaignId: row.campaign_id ?? "",
          metrics: normalizeInsights(row),
        }))
      );
    } catch (error) {
      return toFailure(input.organizationId, error, "Couldn't read Meta performance.");
    }
  },

  async getCreativePerformance(input): Promise<PlatformResult<CreativePerformance[]>> {
    const loaded = await credentialsOr<CreativePerformance[]>(input.organizationId);
    if (!loaded.ok) return loaded.result;

    try {
      const res = await metaGraphRequest<{ data: MetaInsightRow[] }>(
        `/${input.externalCampaignId}/insights`,
        {
          accessToken: loaded.creds.accessToken,
          cacheFor: RESULTS_TTL,
          params: {
            level: "ad",
            fields: "ad_id,spend,impressions,reach,clicks,ctr,cpc,cpm,actions,action_values,purchase_roas",
            ...(input.range
              ? {
                  time_range: JSON.stringify({
                    since: input.range.since.toISOString().slice(0, 10),
                    until: input.range.until.toISOString().slice(0, 10),
                  }),
                }
              : { date_preset: "maximum" }),
          },
        }
      );
      return ok(
        res.data.map((row) => ({
          externalAdId: row.ad_id ?? "",
          metrics: normalizeInsights(row),
        }))
      );
    } catch (error) {
      return toFailure(input.organizationId, error, "Couldn't read Meta creative performance.");
    }
  },

  async getDailyPerformance(input): Promise<PlatformResult<DailyPerformance[]>> {
    const rows = await campaignInsights(input, { time_increment: "1" }, "Couldn't read Meta's day-by-day figures.");
    if (!rows.ok) return rows;
    return ok(groupRows(rows.data, (row) => row.date_start).map(([date, metrics]) => ({ date, metrics })));
  },

  async getPublisherBreakdown(input): Promise<PlatformResult<PublisherPerformance[]>> {
    const rows = await campaignInsights(input, { breakdowns: "publisher_platform" }, "Couldn't read where Meta showed the ads.");
    if (!rows.ok) return rows;
    return ok(groupRows(rows.data, (row) => row.publisher_platform).map(([publisher, metrics]) => ({ publisher, metrics })));
  },

  async pauseAd(input): Promise<PlatformResult<void>> {
    return setStatus(input.organizationId, input.externalAdId, "PAUSED");
  },

  async updateAdGroupTargeting(input): Promise<PlatformResult<void>> {
    const loaded = await credentialsOr<void>(input.organizationId);
    if (!loaded.ok) return loaded.result;
    try {
      // The same shape createAdGroup sends, Advantage+ audience stated either
      // way, because newer API versions refuse an ad set that leaves it unsaid.
      await metaGraphRequest(`/${input.externalAdGroupId}`, {
        method: "POST",
        accessToken: loaded.creds.accessToken,
        body: {
          targeting: {
            ...input.targeting,
            targeting_automation: { advantage_audience: input.advantageAudience ? 1 : 0 },
          },
        },
      });
      return ok(undefined);
    } catch (error) {
      return toFailure(input.organizationId, error, "Couldn't change who the ad reaches on Meta.");
    }
  },
};

/**
 * Campaign-level insights for a set of campaigns over a range, with extra
 * parameters (a daily split, a breakdown). One call, paged by Meta only past
 * a thousand rows — ten campaigns over ninety days is nine hundred.
 */
async function campaignInsights(
  input: { organizationId: string; externalCampaignIds: string[]; range: DateRange },
  extra: Record<string, string>,
  failure: string
): Promise<PlatformResult<MetaInsightRow[]>> {
  const loaded = await credentialsOr<MetaInsightRow[]>(input.organizationId);
  if (!loaded.ok) return loaded.result;
  if (input.externalCampaignIds.length === 0) return ok([]);
  try {
    const res = await metaGraphRequest<{ data: MetaInsightRow[] }>(`/${loaded.creds.externalAccountId}/insights`, {
      accessToken: loaded.creds.accessToken,
      cacheFor: RESULTS_TTL,
      params: {
        level: "campaign",
        fields: "campaign_id,spend,impressions,reach,clicks,ctr,cpc,cpm,actions,action_values,purchase_roas",
        filtering: JSON.stringify([{ field: "campaign.id", operator: "IN", value: input.externalCampaignIds }]),
        time_range: JSON.stringify({
          since: input.range.since.toISOString().slice(0, 10),
          until: input.range.until.toISOString().slice(0, 10),
        }),
        limit: "1000",
        ...extra,
      },
    });
    return ok(res.data);
  } catch (error) {
    return toFailure(input.organizationId, error, failure);
  }
}

/**
 * Adds campaign rows up by a key (a day, a publisher), sorted by that key.
 *
 * Summed in Meta's own shape and then normalized once, so rates (CTR, CPC,
 * CPM, ROAS) are recomputed from the totals rather than averaged. Done here
 * rather than with the budget optimizer's aggregate(), which imports the
 * adapter registry and so can't be imported by an adapter.
 */
function groupRows(rows: MetaInsightRow[], keyOf: (row: MetaInsightRow) => string | undefined): [string, PlatformMetrics][] {
  const groups = new Map<string, MetaInsightRow[]>();
  for (const row of rows) {
    const key = keyOf(row);
    if (key) groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, parts]) => [key, normalizeInsights(sumRows(parts))]);
}

function sumRows(rows: MetaInsightRow[]): MetaInsightRow {
  const total = (pick: (r: MetaInsightRow) => string | undefined) => {
    const values = rows.map((r) => num(pick(r))).filter((v): v is number => v !== null);
    return values.length === 0 ? null : values.reduce((a, b) => a + b, 0);
  };
  const actions = (pick: (r: MetaInsightRow) => MetaAction[] | undefined): MetaAction[] => {
    const byType = new Map<string, number>();
    for (const r of rows) for (const a of pick(r) ?? []) byType.set(a.action_type, (byType.get(a.action_type) ?? 0) + (num(a.value) ?? 0));
    return [...byType.entries()].map(([action_type, value]) => ({ action_type, value: String(value) }));
  };
  const spend = total((r) => r.spend);
  const impressions = total((r) => r.impressions);
  const clicks = total((r) => r.clicks);
  const reach = total((r) => r.reach);
  const str = (v: number | null) => (v === null ? undefined : String(v));
  return {
    spend: str(spend),
    impressions: str(impressions),
    reach: str(reach),
    clicks: str(clicks),
    ctr: impressions && clicks !== null ? String((clicks / impressions) * 100) : undefined,
    cpc: spend !== null && clicks ? String(spend / clicks) : undefined,
    cpm: spend !== null && impressions ? String((spend / impressions) * 1000) : undefined,
    actions: actions((r) => r.actions),
    action_values: actions((r) => r.action_values),
  };
}

export function normalizeInsights(row: MetaInsightRow) {
  const spendCents = unitsToCents(row.spend);
  const purchases = actionValue(row.actions, PURCHASE_TYPES);
  const revenueCents = unitsToCents(
    actionValue(row.action_values, PURCHASE_TYPES) ?? undefined
  );
  const roasReported = actionValue(row.purchase_roas, PURCHASE_TYPES);

  return {
    ...EMPTY_METRICS,
    spendCents,
    impressions: num(row.impressions),
    reach: num(row.reach),
    clicks: num(row.clicks),
    // Meta reports CTR as a percentage; MAIRO holds fractions.
    ctr: num(row.ctr) === null ? null : num(row.ctr)! / 100,
    cpcCents: unitsToCents(row.cpc),
    cpmCents: unitsToCents(row.cpm),
    conversions: actionValue(row.actions, ["offsite_conversion", ...PURCHASE_TYPES]),
    purchases,
    costPerPurchaseCents:
      purchases && purchases > 0 && spendCents !== null
        ? Math.round(spendCents / purchases)
        : null,
    revenueCents,
    leads: actionValue(row.actions, LEAD_TYPES),
    bookings: actionValue(row.actions, BOOKING_TYPES),
    contacts: actionSum(row.actions, CONTACT_TYPES),
    calls: actionValue(row.actions, metaCapabilities.insightActions.calls),
    landingPageViews: actionValue(row.actions, metaCapabilities.insightActions.landingPageViews),
    videoViews: actionValue(row.actions, metaCapabilities.insightActions.videoViews),
    engagement: actionValue(row.actions, metaCapabilities.insightActions.engagement),
    // Prefer Meta's own ROAS; fall back to deriving it, but only when both
    // parts are actually known.
    roas:
      roasReported ??
      (revenueCents !== null && spendCents !== null && spendCents > 0
        ? revenueCents / spendCents
        : null),
  };
}

/**
 * The ad set exactly as Meta will receive it.
 *
 * Pulled out of the Graph call so it can be asserted without one. Every field
 * here is a rule Meta enforces silently — a wrong optimization goal is
 * accepted and under-delivers, a missing promoted_object is refused with a
 * message that names no field — and a check that has to reach the network to
 * see them is a check nobody runs.
 */
export function metaAdSetBody(input: CreateAdGroupInput): Record<string, unknown> {
  // Which conversion this can honestly chase. Without a pixel there is nothing
  // for Meta to optimize towards, so asking for purchases would be accepted
  // and then under-deliver forever with no error.
  // An instant form collects the lead inside the ad, so there is nothing
  // offsite to optimize towards and no pixel involved. LEAD_GENERATION is the
  // goal that actually means "get me these forms filled in" — the one case
  // where it is right, since MAIRO now does create the form.
  const instantForm = input.destination?.type === "INSTANT_FORM";
  // A call ad on a leads goal: Meta delivers it to people likely to phone,
  // not to people likely to tap (Meta's call ads guide; objective mapping
  // OUTCOME_LEADS + PHONE_CALL + QUALITY_CALL with the Page as promoted object).
  const callAd = isCallAd(input.goal, input.destination?.type) && Boolean(input.pageId);
  const app = input.destination?.type === "APP" ? input.destination : null;
  const optimization = instantForm
    ? metaCapabilities.optimizationGoals.instantForm.value
    : callAd
      ? metaCapabilities.optimizationGoals.call.value
      : metaOptimizationGoal(input.goal, Boolean(input.conversion), input.destination?.type === "PHONE_CALL" ? undefined : input.destination?.type);

  return {
    name: input.name,
    campaign_id: input.externalCampaignId,
    // Omitted when the campaign carries it. Meta rejects an ad set budget
    // under a campaign that has one, and MAIRO always sets the budget on the
    // campaign so the optimizer has one place to move it.
    ...(input.campaignOwnsBudget ? {} : { daily_budget: input.dailyBudgetCents }),
    billing_event: metaCapabilities.delivery.billingEvent.value,
    optimization_goal: optimization,
    status: "PAUSED",
    // Where a click lands, at the ad set level. Meta needs this to deliver a
    // message ad into the inbox rather than treating it as an ordinary link ad
    // with an unusual button.
    ...(input.destination?.type === "DIRECT_MESSAGE"
      ? { destination_type: CHANNEL_META[input.destination.channel].destinationType }
      : {}),
    // Engagement with the ad itself: likes, comments and shares on the post.
    ...(input.destination?.type === "ON_POST" ? { destination_type: metaCapabilities.destinationTypes.onPost.value } : {}),
    // An instant form lives on the ad, so the ad set says so and names the
    // Page the form belongs to. Without the promoted_object Meta refuses the
    // ad set; without ON_AD it builds a link ad whose button happens to carry
    // a form id and never opens it.
    ...(instantForm && input.pageId
      ? {
          destination_type: metaCapabilities.destinationTypes.instantForm.value,
          promoted_object: JSON.stringify({ page_id: input.pageId }),
        }
      : {}),
    // A call ad says so at the ad set and names the Page that takes the
    // calls; without PHONE_CALL Meta builds a link ad optimized for taps.
    ...(callAd
      ? {
          destination_type: metaCapabilities.destinationTypes.phoneCall.value,
          promoted_object: JSON.stringify({ page_id: input.pageId }),
        }
      : {}),
    // When the customer booked a start. Sent as ISO 8601 in UTC, which Meta
    // converts into the ad account's own timezone — safer than MAIRO guessing
    // that timezone, where being wrong means every scheduled campaign starts
    // hours out.
    //
    // Omitted when the time has already arrived, or is about to: Meta rejects
    // a start_time in the past outright, and failing a whole launch over a
    // customer who meant "now" would be absurd.
    ...(isSchedulable(input.startAt) ? { start_time: metaStartTime(input.startAt) } : {}),
    ...(input.endAt ? { end_time: metaStartTime(input.endAt) } : {}),
    targeting: {
      ...(input.targeting ?? { geo_locations: { countries: [...metaCapabilities.targetingRules.defaultGeo.countries] } }),
      // Stated either way: newer API versions refuse an ad set that leaves
      // Advantage+ audience unsaid. 1 lets Meta widen past the choices when
      // it expects better results; 0 keeps to them exactly.
      targeting_automation: { advantage_audience: input.advantageAudience ? 1 : 0 },
    },
    // Required whenever the ad set optimizes for a pixel conversion, and
    // meaningless otherwise. It is what ties the tracking MAIRO set up to the
    // thing the campaign is actually trying to cause.
    //
    // Never for an instant form, even when the business has a pixel. There is
    // one promoted_object and the form's Page has already claimed it — writing
    // the pixel over it leaves an ON_AD ad set that names no Page, which Meta
    // refuses. A form filled in inside the ad is not a pixel event anyway; the
    // lead is the conversion.
    ...(input.conversion && !instantForm && !callAd && !app
      ? {
          promoted_object: JSON.stringify({
            pixel_id: input.conversion.pixelId,
            custom_event_type: metaCustomEventType(input.conversion.event),
          }),
        }
      : {}),
    // An app campaign is refused without the app it promotes, named by its
    // Meta app id and its store listing.
    ...(app
      ? {
          promoted_object: JSON.stringify({
            application_id: app.metaAppId,
            object_store_url: app.storeUrl,
          }),
        }
      : {}),
  };
}

/**
 * Meta needs an optimization goal on the ad set that matches the campaign's
 * objective; a mismatch is rejected at creation with a message that does not
 * name the field.
 */
function metaOptimizationGoal(
  goal: Parameters<typeof metaObjectiveFor>[0],
  hasPixel: boolean,
  destination?: Destination["type"]
): string {
  // The rules (and why: a pixel-less sales or leads ad set optimizing for
  // conversions is accepted and then under-delivers forever; a message ad
  // counts conversations) live in metaCapabilities.optimizationGoals.
  return optimizationCapability(goal, { hasPixel, destination }).value;
}

/** Sets the status of a campaign, ad set or ad — Meta takes the same call for all three. */
async function setStatus(
  organizationId: string,
  externalId: string,
  status: "ACTIVE" | "PAUSED"
): Promise<PlatformResult<void>> {
  const loaded = await credentialsOr<void>(organizationId);
  if (!loaded.ok) return loaded.result;

  try {
    await metaGraphRequest(`/${externalId}`, {
      method: "POST",
      accessToken: loaded.creds.accessToken,
      body: { status },
    });
    return ok(undefined);
  } catch (error) {
    return toFailure(organizationId, error, "Couldn't change the status on Meta.");
  }
}
