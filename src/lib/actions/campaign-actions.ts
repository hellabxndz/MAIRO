"use server";

import { launchGateForCampaign } from "@/lib/tracking/pixel-setup";
import { recordRun } from "@/lib/team/runs";

import { linkMissionCampaign } from "@/lib/mission/store";
import { briefCampaignAds } from "@/lib/engine/brief";
import { executionBlock } from "@/lib/billing/execution";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { planFor } from "@/lib/plans";
import {
  checkPlatformSelection,
  entitlementsFor,
  type EntitlementFlag,
} from "@/lib/entitlements";
import { activeOrganizationId } from "@/lib/active-org";
import type { AdDestination, MessageChannel } from "@/generated/prisma/enums";
import {
  recommendAllocation,
  splitBudget,
  validateAllocation,
} from "@/lib/budget/allocation";
import { createMairoCampaign, type CampaignAdInput } from "@/lib/campaigns/launch";
import { resolveCampaignAds } from "@/lib/campaigns/campaign-ads-input";
import { linkExperimentCampaign } from "@/lib/experiments/store";
import { maybeGoLive } from "@/lib/campaigns/auto-launch";
import {
  END_PROBLEM_MESSAGE,
  instantFromLocal,
  SCHEDULE_PROBLEM_MESSAGE,
  validateEnd,
  validateStart,
} from "@/lib/campaigns/schedule";
import { getAdapter, platformName } from "@/lib/ad-platforms/registry";
import type { AdPlatform } from "@/generated/prisma/enums";
import {
  describeMissing,
  normalizePhone,
  normalizeUrl,
  resolveDestination,
} from "@/lib/campaigns/destination";
import { blankLeadForm, ensureLeadForm, leadFormUrl } from "@/lib/leads/forms";
import { pushFormToMeta } from "@/lib/leads/meta-form";
import { searchPlaces, type Place, type PlaceKind } from "@/lib/meta/places";
import { FACEBOOK_POST_ID, INSTAGRAM_MEDIA_ID } from "@/lib/campaigns/sales-source";
import { supportsDestination } from "@/lib/campaigns/objectives";
import { appStoreUrl, META_APP_ID } from "@/lib/campaigns/destination";
import { siteUrl } from "@/lib/site";
import { linkBuiltCampaign } from "@/lib/strategy/campaign";
import { deniedFor } from "@/lib/members/authorize";
import { recordLaunchApproval } from "@/lib/campaigns/approval";
import { claimOnce, finishOnce, releaseOnce } from "@/lib/requests/once";
import { parsePlaces } from "@/lib/campaigns/audience";
import { DUPLICATE_WINDOW_MS, isDuplicateOf } from "@/lib/campaigns/duplicates";

// MAIRO runs Meta only. Anything else arriving from a form is refused here.
const PLATFORM_VALUES = ["META"] as const;

const createCampaignSchema = z.object({
  name: z.string().min(1),
  objective: z.enum(["LEADS", "SALES", "AWARENESS", "TRAFFIC", "APP_PROMOTION", "ENGAGEMENT"]),
  dailyBudget: z.coerce.number().min(1),
  platforms: z.array(z.enum(PLATFORM_VALUES)).min(1, "Pick at least one place to advertise."),
  /** Whole per cent per platform, in the same order as `platforms`. */
  percents: z.array(z.coerce.number().min(0).max(100)),
  /**
   * When to start, as the wall-clock time the customer typed plus the zone
   * their browser is in. Both or neither — a time with no zone is not a time,
   * and reading it in the server's zone would put a launch hours out.
   */
  // nullish, not optional: an absent form field reads back as null rather
  // than undefined, and a schema that only accepts undefined rejects every
  // campaign created without a schedule — which is most of them.
  startLocal: z.string().trim().nullish(),
  startTimeZone: z.string().trim().max(64).nullish(),
  /**
   * What a click does, and the value it needs. Both nullish for the same
   * reason as the schedule: a form that omits the field sends null.
   */
  destinationType: z
    .enum(["WEBSITE", "PHONE_CALL", "LEAD_FORM", "DIRECT_MESSAGE", "POST_ENGAGEMENT", "APP"])
    .nullish(),
  destinationValue: z.string().trim().max(2000).nullish(),
  /** Who writes the lead form, when one is being made now. */
  formAuthor: z.enum(["MAIRO", "OWN"]).nullish(),
  /** Which inbox a message ad opens. */
  messageChannel: z.enum(["MESSENGER", "INSTAGRAM", "WHATSAPP"]).nullish(),
  /** Where the lead form lives: a page MAIRO hosts, or Meta's own. */
  leadFormDelivery: z.enum(["HOSTED_PAGE", "META_NATIVE"]).nullish(),
  // Who sees it. Everything here is re-checked by normalizeAudience, because a
  // form can be posted from a console and Meta refuses a bad age range at
  // launch with a message naming a field the customer never saw.
  geoKey: z.string().nullish(),
  geoLabel: z.string().nullish(),
  geoRadius: z.coerce.number().nullish(),
  /** Several places (lib/campaigns/audience.ts GeoTarget[]), as JSON. Re-checked by cleanPlaces. */
  geoTargets: z.string().max(20_000).nullish(),
  ageMin: z.coerce.number().nullish(),
  ageMax: z.coerce.number().nullish(),
  genders: z.coerce.number().nullish(),
  /** When it stops, in the same zone as the start. Empty keeps it running. */
  endLocal: z.string().trim().nullish(),
  /** How the Meta ad is made. Absent follows the business-wide setting. */
  adSource: z.enum(["CREATIVE", "FACEBOOK_POST", "INSTAGRAM_POST"]).nullish(),
  boostPostId: z.string().trim().regex(FACEBOOK_POST_ID, "That Facebook post can't be used.").nullish(),
  boostInstagramMediaId: z
    .string()
    .trim()
    .regex(INSTAGRAM_MEDIA_ID, "That Instagram post can't be used.")
    .nullish(),
  /** Empty lets Meta choose where the ad shows. */
  placements: z.array(z.enum(["FACEBOOK_FEED", "INSTAGRAM_FEED", "STORIES", "REELS"])).default([]),
  specialAdCategory: z
    .enum(["HOUSING", "EMPLOYMENT", "FINANCIAL_PRODUCTS_SERVICES", "ISSUES_ELECTIONS_POLITICS"])
    .nullish(),
  advantageAudience: z.boolean().default(false),
  /** DAILY spends dailyBudget each day; LIFETIME spends lifetimeBudget over the whole run. */
  budgetType: z.enum(["DAILY", "LIFETIME"]).default("DAILY"),
  lifetimeBudget: z.coerce.number().min(1).nullish(),
  metaAppId: z.string().trim().regex(META_APP_ID, "That Meta app id should be a number.").nullish(),
  promotes: z.string().trim().max(40).nullish(),
  // What the business told the Create flow about itself, saved back so the
  // next campaign doesn't ask again.
  offering: z.string().trim().max(1000).nullish(),
  differentiator: z.string().trim().max(1000).nullish(),
  targetAudience: z.string().trim().max(1000).nullish(),
  /** The draft this came from, removed once the campaign exists. */
  draftId: z.string().trim().max(64).nullish(),
});

export type CampaignActionState =
  | {
      error?: string;
      /**
       * Set when the plan is what stopped this, rather than the input. The
       * form opens the upgrade modal on this instead of showing a red error —
       * a customer reaching for a locked feature is expressing intent to buy, not
       * making a mistake.
       */
      upgradeNeeded?: EntitlementFlag;
      /** Per-platform outcome after a launch that partly worked. */
      partial?: { platform: string; error: string }[];
    }
  | undefined;

/**
 * Creates one MAIRO campaign, on however many networks the customer chose.
 *
 * The shape of this used to be "create a campaign on Meta". The change is not
 * that it loops: it is that the customer's campaign and the networks' campaigns
 * are now different things, and this creates the first and asks the adapters
 * for the second. What comes back can be a partial success, and that is a
 * normal outcome rather than an error — see src/lib/campaigns/launch.ts.
 */
export async function createCampaignAction(
  _prevState: CampaignActionState,
  formData: FormData
): Promise<CampaignActionState> {
  // Role check: budget.change (lib/members/roles.ts).
  const denied = await deniedFor("budget.change");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not authenticated" };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  // Building a real campaign is paid execution — checked here, and again
  // before every write to Meta.
  const blocked = await executionBlock(organizationId);
  if (blocked) return { error: blocked };

  const parsed = createCampaignSchema.safeParse({
    name: formData.get("name"),
    objective: formData.get("objective"),
    dailyBudget: formData.get("dailyBudget"),
    platforms: formData.getAll("platforms"),
    percents: formData.getAll("percents"),
    startLocal: formData.get("startLocal"),
    startTimeZone: formData.get("startTimeZone"),
    destinationType: formData.get("destinationType"),
    destinationValue: formData.get("destinationValue"),
    formAuthor: formData.get("formAuthor"),
    messageChannel: formData.get("messageChannel"),
    leadFormDelivery: formData.get("leadFormDelivery"),
    geoKey: formData.get("geoKey") || null,
    geoLabel: formData.get("geoLabel") || null,
    geoRadius: formData.get("geoRadius") || null,
    geoTargets: formData.get("geoTargets") || null,
    ageMin: formData.get("ageMin") || null,
    ageMax: formData.get("ageMax") || null,
    genders: formData.get("genders") || null,
    endLocal: formData.get("endLocal") || null,
    adSource: formData.get("adSource") || null,
    boostPostId: formData.get("boostPostId") || null,
    boostInstagramMediaId: formData.get("boostInstagramMediaId") || null,
    placements: formData.getAll("placements"),
    specialAdCategory: formData.get("specialAdCategory") || null,
    advantageAudience: formData.get("advantageAudience") === "on",
    budgetType: formData.get("budgetType") || "DAILY",
    lifetimeBudget: formData.get("lifetimeBudget") || null,
    metaAppId: formData.get("metaAppId") || null,
    promotes: formData.get("promotes") || null,
    offering: formData.get("offering") || null,
    differentiator: formData.get("differentiator") || null,
    targetAudience: formData.get("targetAudience") || null,
    draftId: formData.get("draftId") || null,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  // Picking "run one of my posts" without picking which post is caught here,
  // not at launch, where it would leave a campaign on Meta with no ad.
  const { adSource } = parsed.data;
  const boostPostId = adSource === "FACEBOOK_POST" ? (parsed.data.boostPostId ?? null) : null;
  const boostInstagramMediaId =
    adSource === "INSTAGRAM_POST" ? (parsed.data.boostInstagramMediaId ?? null) : null;
  if (adSource === "FACEBOOK_POST" && !boostPostId) {
    return { error: "Pick which Facebook post to run, or choose another way to make the ad." };
  }
  if (adSource === "INSTAGRAM_POST" && !boostInstagramMediaId) {
    return { error: "Pick which Instagram post to run, or choose another way to make the ad." };
  }

  const { name, objective, dailyBudget, platforms, percents } = parsed.data;
  const totalDailyBudgetCents = Math.round(dailyBudget * 100);

  // When they want it to begin. Empty means "as soon as Meta approves it",
  // which is the default and what most people pick.
  //
  // The conversion happens here rather than in the browser because the browser
  // is where a Date is easiest to get wrong — and a start time an hour out is
  // a day's budget spent overnight, with nothing on any screen to explain it.
  let startAt: Date | null = null;
  const startTimeZone = parsed.data.startTimeZone?.trim() || null;
  if (parsed.data.startLocal) {
    if (!startTimeZone) {
      return { error: "MAIRO couldn't tell what timezone that time is in. Try again." };
    }
    startAt = instantFromLocal(parsed.data.startLocal, startTimeZone);
    if (!startAt) {
      return { error: SCHEDULE_PROBLEM_MESSAGE.unreadable };
    }
    const problem = validateStart(startAt);
    if (problem) return { error: SCHEDULE_PROBLEM_MESSAGE[problem] };
  }

  let endAt: Date | null = null;
  if (parsed.data.endLocal) {
    if (!startTimeZone) {
      return { error: "MAIRO couldn't tell what timezone that end date is in. Try again." };
    }
    endAt = instantFromLocal(parsed.data.endLocal, startTimeZone);
    if (!endAt) return { error: END_PROBLEM_MESSAGE.unreadable };
    const problem = validateEnd(endAt, startAt);
    if (problem) return { error: END_PROBLEM_MESSAGE[problem] };
  }

  // Goals and destinations only MAIRO's newer paths build. Checked for those
  // alone so older combinations the advanced form already launches keep working.
  const requestedDestination = parsed.data.destinationType ?? "WEBSITE";
  const newPath =
    objective === "ENGAGEMENT" ||
    objective === "APP_PROMOTION" ||
    requestedDestination === "POST_ENGAGEMENT" ||
    requestedDestination === "APP";
  if (newPath && !supportsDestination(objective, requestedDestination)) {
    return { error: "That goal can't send people there. Pick one of the destinations offered for it." };
  }

  // A total budget is spent by an end date, so it needs one — and both networks
  // refuse a lifetime budget without it.
  let lifetimeBudgetCents: number | null = null;
  if (parsed.data.budgetType === "LIFETIME") {
    if (!parsed.data.lifetimeBudget) return { error: "Enter the total you want to spend." };
    if (!endAt) return { error: "A total budget needs an end date. Pick when the campaign should stop." };
    lifetimeBudgetCents = Math.round(parsed.data.lifetimeBudget * 100);
  }

  const organization = await db.organization.findUnique({
    where: { id: organizationId },
    select: { subscriptionTier: true, name: true },
  });
  if (!organization) return { error: "Organization not found" };

  // What the plan allows, asked once and in one place.
  const entitlements = await entitlementsFor(organizationId);
  const permission = checkPlatformSelection(platforms as AdPlatform[], entitlements);
  if (!permission.allowed) {
    return { upgradeNeeded: permission.missing };
  }

  // An archived campaign has been retired, so it doesn't hold a slot.
  const plan = planFor(organization.subscriptionTier);
  const activeCount = await db.mairoCampaign.count({
    where: { organizationId, status: { not: "ARCHIVED" } },
  });
  if (activeCount >= entitlements.campaign_limit) {
    return {
      error: `The ${plan.name} plan runs ${entitlements.campaign_limit} campaign${
        entitlements.campaign_limit === 1 ? "" : "s"
      } at a time. Archive one to free up a slot, or upgrade for more.`,
    };
  }

  // The customer may have dragged the split, or left MAIRO's suggestion alone.
  // Either way it is re-derived here rather than trusted: percentages arriving
  // from a form are user input, and the money is computed from them server-side.
  const allocations =
    percents.length === platforms.length && percents.reduce((a, b) => a + b, 0) === 100
      ? splitBudget(
          totalDailyBudgetCents,
          platforms.map((p, i) => ({ platform: p as AdPlatform, percent: percents[i] }))
        )
      : recommendAllocation(platforms as AdPlatform[], objective, totalDailyBudgetCents);

  const problems = validateAllocation(allocations);
  if (problems.length > 0) {
    return { error: problems[0].message };
  }

  // Where the click goes. Checked before anything is created, because the
  // alternative is a campaign built on Meta that can never carry an ad — which
  // is precisely what used to happen to a business with no website on file.
  const destinationType = parsed.data.destinationType ?? "WEBSITE";
  const rawDestination = parsed.data.destinationValue?.trim() ?? "";

  let destinationUrl: string | null = null;
  let destinationPhone: string | null = null;

  // A conversation needs nothing from anybody: the Page is already chosen on
  // the Meta connection screen, and that is what the ad opens a thread with.
  if (destinationType === "DIRECT_MESSAGE" || destinationType === "POST_ENGAGEMENT") {
    // Nothing to validate and nothing to store.
  } else if (destinationType === "APP") {
    destinationUrl = appStoreUrl(rawDestination);
    if (!destinationUrl) {
      return { error: "Paste your app's App Store or Google Play link." };
    }
    if (!parsed.data.metaAppId) {
      return {
        error:
          "Add your app's Meta app id — it's the number on your app's page at developers.facebook.com. Meta needs it to run app ads.",
      };
    }
  } else if (destinationType === "LEAD_FORM") {
    // Written here, at the moment somebody actually chooses it — not when they
    // open a page and look. A form is a public URL with this business's name
    // on it, and creating one for everybody who glanced at the option would
    // leave most of them with a page they never asked for.
    // Their choice of author, and it only matters the first time — after that
    // the business has a form and the campaign simply points at it.
    const form =
      parsed.data.formAuthor === "OWN"
        ? await blankLeadForm(organizationId)
        : await ensureLeadForm(organizationId);
    if (!form) {
      return { error: "MAIRO couldn't write your form just now. Try again in a moment." };
    }
    destinationUrl = leadFormUrl(form.slug, siteUrl());

    // Meta's own form is created now rather than at launch, so a permission
    // MAIRO does not have yet is refused here — where the customer is looking
    // at the choice — instead of leaving a campaign half-built on the network.
    if (parsed.data.leadFormDelivery === "META_NATIVE") {
      const pushed = await pushFormToMeta(form.id);
      if (!pushed.ok) return { error: pushed.error };
    }
  } else if (rawDestination.length > 0) {
    if (destinationType === "PHONE_CALL") {
      destinationPhone = normalizePhone(rawDestination);
      if (!destinationPhone) {
        return {
          error:
            "That doesn't look like a phone number MAIRO can dial. Include the area code — for example (555) 123-4567.",
        };
      }
    } else {
      destinationUrl = normalizeUrl(rawDestination);
      if (!destinationUrl) {
        return {
          error: "That doesn't look like a web address. Something like yourshop.com/offer.",
        };
      }
    }
  } else {
    // Nothing typed means "use whatever this business normally does", which
    // only works if the business has said. Caught here rather than at launch.
    const fallback = await db.organization.findUnique({
      where: { id: organizationId },
      select: { defaultDestination: true, website: true, phone: true },
    });
    const resolved = resolveDestination(
      { type: destinationType },
      {
        type: fallback?.defaultDestination ?? "WEBSITE",
        url: fallback?.website,
        phone: fallback?.phone,
      }
    );
    if (!resolved) return { error: describeMissing(destinationType) };
  }

  // What they told the Create flow about the business, kept so the next
  // campaign starts already knowing it. Only fields they actually answered.
  const businessAnswers = {
    ...(parsed.data.offering ? { offering: parsed.data.offering } : {}),
    ...(parsed.data.differentiator ? { differentiator: parsed.data.differentiator } : {}),
    ...(parsed.data.targetAudience ? { targetAudience: parsed.data.targetAudience } : {}),
  };
  // The campaign's own ads, when the Create wizard chose them. Checked before
  // anything is claimed or built.
  let ads: CampaignAdInput[] | undefined;
  const rawAds = formData.get("ads");
  if (typeof rawAds === "string" && rawAds.trim() && !boostPostId && !boostInstagramMediaId) {
    const resolved = await resolveCampaignAds({
      organizationId,
      raw: rawAds,
      destination: destinationType,
      perDayCents: totalDailyBudgetCents,
      businessName: organization.name,
      usesMeta: platforms.includes("META"),
    });
    if (!resolved.ok) return { error: resolved.error };
    ads = resolved.ads;
  }

  if (Object.keys(businessAnswers).length > 0) {
    await db.onboardingIntake.updateMany({ where: { organizationId }, data: businessAnswers });
  }

  // The same campaign, arriving again as a new submit minutes after the
  // first (a reload, a second tab): refused, so it can't be built and paid
  // for twice. Renaming it is how to make a deliberate second copy.
  const recent = await db.mairoCampaign.findMany({
    // Only ones that reached Meta: a build Meta refused is saved as a draft
    // for the owner to fix and build again, and that retry must go through.
    where: { organizationId, status: { not: "ARCHIVED" }, createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) }, platformCampaigns: { some: { externalCampaignId: { not: null } } } },
    select: { name: true, objective: true, totalDailyBudgetCents: true, destinationType: true, destinationUrl: true, destinationPhone: true, createdAt: true },
    take: 20,
  });
  const fingerprint = { name, objective, totalDailyBudgetCents, destinationType, destinationUrl, destinationPhone };
  if (recent.some((r) => isDuplicateOf(fingerprint, r))) {
    return { error: "You made this exact campaign a few minutes ago, so MAIRO didn't build it again. You'll find it on the Campaigns page — or give this one a different name to make a second copy." };
  }

  // Claimed before anything is built, so a double click or a retried request
  // for the same draft can't create the campaign twice. The claim is atomic:
  // only one request can move the draft to BUILDING.
  let claimedDraft: string | null = null;
  if (parsed.data.draftId) {
    const claim = await db.campaignDraft.updateMany({
      where: { id: parsed.data.draftId, organizationId, step: { not: "BUILDING" } },
      data: { step: "BUILDING" },
    });
    if (claim.count === 0) {
      const exists = await db.campaignDraft.count({ where: { id: parsed.data.draftId, organizationId } });
      if (exists > 0) {
        return { error: "This campaign is already being built. Check Campaigns in a moment." };
      }
      // A draft that no longer exists was already turned into a campaign.
      return { error: "This campaign was already created. You'll find it on the Campaigns page." };
    }
    claimedDraft = parsed.data.draftId;
  }

  // Without a draft to claim (the form on the Campaigns page, or a wizard
  // whose draft couldn't be saved), the form's one-time key does the same
  // job: a repeat of this submit is refused before anything reaches Meta.
  let onceKey: string | null = null;
  if (!claimedDraft) {
    const once = await claimOnce(organizationId, "create-campaign", formData.get("submissionKey"));
    if (!once.ok && once.reason === "duplicate") {
      return { error: once.resultId ? "This campaign was already created. You'll find it on the Campaigns page." : "This campaign is already being built. Check Campaigns in a moment." };
    }
    if (once.ok) onceKey = once.key;
  }

  let outcome: Awaited<ReturnType<typeof createMairoCampaign>>;
  try {
  outcome = await createMairoCampaign({
    organizationId,
    name,
    objective,
    totalDailyBudgetCents,
    allocations,
    startAt,
    startTimeZone: startAt || endAt ? startTimeZone : null,
    endAt,
    adSource: adSource ?? null,
    boostPostId,
    boostInstagramMediaId,
    placements: parsed.data.placements,
    specialAdCategory: parsed.data.specialAdCategory ?? null,
    advantageAudience: parsed.data.advantageAudience,
    lifetimeBudgetCents,
    metaAppId: destinationType === "APP" ? (parsed.data.metaAppId ?? null) : null,
    promotes: parsed.data.promotes ?? null,
    ads,
    destination: {
      type: destinationType,
      url: destinationUrl,
      phone: destinationPhone,
      channel: parsed.data.messageChannel ?? "MESSENGER",
      delivery: parsed.data.leadFormDelivery ?? "HOSTED_PAGE",
    },
    audience: {
      geoKey: parsed.data.geoKey ?? null,
      geoLabel: parsed.data.geoLabel ?? null,
      geoRadius: parsed.data.geoRadius ?? null,
      places: parsePlaces(parsed.data.geoTargets ?? null),
      ageMin: parsed.data.ageMin ?? undefined,
      ageMax: parsed.data.ageMax ?? undefined,
      genders: parsed.data.genders ?? undefined,
    },
  });
  } catch (error) {
    // Nothing was built: the same form may try again.
    if (onceKey) await releaseOnce(onceKey).catch(() => undefined);
    throw error;
  }
  if (onceKey) {
    if (outcome.results.some((r) => r.launched)) await finishOnce(onceKey, outcome.mairoCampaignId);
    else await releaseOnce(onceKey);
  }

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");

  const failures = outcome.results.filter((r) => !r.launched);

  // The draft is done with once anything reached a network; if nothing did,
  // it is released so the customer can fix the problem and build again.
  if (claimedDraft) {
    if (failures.length < outcome.results.length) {
      // A draft made from the approved free plan: the plan now points at the
      // campaign, so the launch review can compare the two.
      await linkBuiltCampaign(organizationId, claimedDraft, outcome.mairoCampaignId);
      // A draft MAIRO made from the mission: the campaign carries its objective and reason.
      await linkMissionCampaign(organizationId, claimedDraft, outcome.mairoCampaignId);
      // A draft made for a creative test: the test now knows which ad is which version.
      await linkExperimentCampaign(organizationId, claimedDraft, outcome.mairoCampaignId).catch((error) => console.error("Linking a creative test failed:", error));
      await db.campaignDraft.deleteMany({ where: { id: claimedDraft, organizationId } });
      revalidatePath("/dashboard/create");
    } else {
      await db.campaignDraft.updateMany({
        where: { id: claimedDraft, organizationId },
        data: { step: "launch" },
      });
    }
  }

  // Every ad that reached a network carries the Strategy Engine's brief.
  if (failures.length < outcome.results.length) {
    await briefCampaignAds(organizationId, outcome.mairoCampaignId).catch((error) => console.error("Writing creative briefs failed:", error));
    // The owner ticked "I agree to spend …" with the budget shown: that is
    // their approval to launch, recorded — unless they've asked MAIRO to hold
    // before going live, when only an Approve press counts. Auto-launch never
    // starts a campaign without this on record.
    const held = (await db.organization.findUnique({ where: { id: organizationId }, select: { autoLaunchHeld: true } }))?.autoLaunchHeld ?? true;
    const agreed = formData.get("spendAgreed") === "1" && !held;
    // Recorded with what was agreed (lib/campaigns/approval.ts): a later change to the budget,
    // dates, audience or destination means this approval no longer covers it.
    if (agreed) await recordLaunchApproval(organizationId, outcome.mairoCampaignId);
    // The Campaign Agent's record, once Meta has the campaign. Built paused.
    await recordRun({
      organizationId,
      agent: "ARCHITECT",
      task: "build-campaign",
      status: "DONE",
      summary: agreed
        ? `Built “${name}” on Meta, switched off. It goes live once Meta approves the ads and your ad account can be charged, at the budget you agreed to.`
        : `Built “${name}” on Meta, switched off — it waits for your approval before anything is spent.`,
      href: `/dashboard/campaigns/${outcome.mairoCampaignId}`,
    });
  } else {
    await recordRun({
      organizationId,
      agent: "ARCHITECT",
      task: "build-campaign",
      status: "NOTHING",
      summary: `Couldn't build “${name}” on Meta: ${failures[0]?.error ?? "Meta refused it"}. It's saved as a draft.`,
      // Meta's own words, so the setup steps can explain them plainly.
      detail: failures[0]?.error ?? null,
      href: "/dashboard/create",
    });
  }

  // Everything failed: the campaign is saved as a draft and the customer is
  // told why, in the network's own words.
  if (failures.length === outcome.results.length) {
    return {
      error:
        failures.length === 1
          ? failures[0].error ?? "Couldn't create the campaign."
          : "Couldn't reach any of the selected networks. The campaign is saved as a draft.",
      partial: failures.map((f) => ({
        platform: platformName(f.platform),
        error: f.error ?? "Unknown error",
      })),
    };
  }

  // Some worked. Not an error — the campaign exists and is running where it
  // could — but the customer needs to know which half didn't.
  if (failures.length > 0) {
    return {
      partial: failures.map((f) => ({
        platform: platformName(f.platform),
        error: f.error ?? "Unknown error",
      })),
    };
  }

  return undefined;
}

/**
 * MAIRO's suggested split, for the form to show before anything is created.
 *
 * Server-side so the weighting logic has one home rather than being duplicated
 * into the client for the preview and then again on the server for the real
 * thing — which is exactly how a preview ends up disagreeing with what gets
 * created.
 */
export async function suggestAllocationAction(input: {
  platforms: AdPlatform[];
  objective: "LEADS" | "SALES" | "AWARENESS" | "TRAFFIC" | "APP_PROMOTION";
  dailyBudget: number;
}): Promise<{ platform: AdPlatform; percent: number; dailyBudgetCents: number }[]> {
  const total = Math.round(input.dailyBudget * 100);
  return recommendAllocation(input.platforms, input.objective, total);
}

/**
 * Moves — or clears — a campaign's booked start.
 *
 * Only while it hasn't started. Once ads are delivering, "when does it start"
 * is no longer a question, and Meta refuses to move the start of something
 * already running anyway.
 *
 * The database is updated first and the networks after. That order is
 * deliberate: MAIRO's own gate is what actually holds a campaign paused, so
 * saving it first means the new time is honoured even if Meta is unreachable
 * this second. The network call is the belt to that pair of braces — it stops
 * delivery beginning early if MAIRO isn't running when the time arrives — and
 * a failure there is reported rather than rolled back.
 */
export async function rescheduleCampaignAction(
  mairoCampaignId: string,
  startLocal: string | null,
  startTimeZone: string | null
): Promise<{ error?: string; saved?: boolean; warning?: string }> {
  // Role check: launch.approve (lib/members/roles.ts).
  const denied = await deniedFor("launch.approve");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not authenticated" };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const campaign = await db.mairoCampaign.findFirst({
    // Scoped to the organization in the query rather than checked afterwards,
    // so a campaign id from another account reads as missing.
    where: { id: mairoCampaignId, organizationId },
    include: { platformCampaigns: true },
  });
  if (!campaign) return { error: "Campaign not found" };

  if (campaign.status === "ACTIVE") {
    return {
      error:
        "This campaign is already running, so its start time can't be moved. Pause it instead if you want it to stop.",
    };
  }

  let startAt: Date | null = null;
  if (startLocal) {
    if (!startTimeZone) {
      return { error: "MAIRO couldn't tell what timezone that time is in. Try again." };
    }
    startAt = instantFromLocal(startLocal, startTimeZone);
    if (!startAt) return { error: SCHEDULE_PROBLEM_MESSAGE.unreadable };
    const problem = validateStart(startAt);
    if (problem) return { error: SCHEDULE_PROBLEM_MESSAGE[problem] };
  }

  // A booked end still has to come at least a day after the new start.
  if (validateEnd(campaign.endDate, startAt) === "too_soon") {
    return { error: "That start is too close to this campaign's end date. Pick an earlier start." };
  }

  await db.mairoCampaign.update({
    where: { id: campaign.id },
    data: { startDate: startAt, startTimeZone: startAt ? startTimeZone : null },
  });

  // Tell each network that already has an ad set. One that doesn't will be
  // given the new time when it is built.
  const failures: string[] = [];
  for (const child of campaign.platformCampaigns) {
    if (!child.externalAdGroupId) continue;
    const adapter = getAdapter(child.platform);
    if (!adapter) continue;

    const result = await adapter.updateSchedule({
      organizationId,
      externalAdGroupId: child.externalAdGroupId,
      startAt,
      endAt: campaign.endDate,
    });
    if (!result.ok) failures.push(`${platformName(child.platform)}: ${result.error.message}`);
  }

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");

  if (failures.length > 0) {
    return {
      saved: true,
      // Saved, and MAIRO will hold it — but the network holds its old copy of
      // the start time, so the customer should know the two disagree.
      warning: `Saved. MAIRO will hold the campaign until then, but couldn't update the schedule on ${failures.join("; ")}`,
    };
  }

  return { saved: true };
}

/**
 * Stops a campaign everywhere and takes it off the customer's list.
 *
 * This exists because of the plan limits. Starter runs one campaign at a time,
 * so a customer whose first attempt was a dud had no way forward at all: the
 * create form simply wasn't rendered, with nothing saying why or what to do.
 * The honest options are "delete this one" or "pay more", and only the second
 * was on the screen.
 *
 * The rule that shapes the whole function: MAIRO never stops showing a
 * campaign it hasn't stopped spending. Every network is paused first, and if
 * any of them refuses, nothing is archived and the customer is told. The
 * alternative — tidying the row away and leaving the ads running on Meta —
 * turns a campaign into money leaving their account with no screen anywhere
 * that mentions it.
 *
 * Archived rather than erased. The row keeps the network ids, so a campaign
 * MAIRO created is always one MAIRO can still account for.
 */
export async function deleteCampaignAction(
  mairoCampaignId: string
): Promise<{ error?: string; deleted?: boolean; name?: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not authenticated" };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const campaign = await db.mairoCampaign.findFirst({
    // Scoped in the query rather than checked after, so an id from another
    // account reads as missing rather than as forbidden.
    where: { id: mairoCampaignId, organizationId },
    include: { platformCampaigns: true },
  });
  if (!campaign) return { error: "Campaign not found" };
  if (campaign.status === "ARCHIVED") return { deleted: true, name: campaign.name };

  // Stop it everywhere it reached, before anything is written down.
  const failures: string[] = [];
  for (const child of campaign.platformCampaigns) {
    // Never launched, so there is nothing out there to stop.
    if (!child.externalCampaignId) continue;

    const adapter = getAdapter(child.platform);
    if (!adapter) {
      // A campaign on a network MAIRO can no longer talk to is exactly the
      // case that must not be quietly archived.
      failures.push(
        `${platformName(child.platform)}: MAIRO can't reach this network to stop the campaign.`
      );
      continue;
    }

    const paused = await adapter.pauseCampaign({
      organizationId,
      externalCampaignId: child.externalCampaignId,
    });
    if (!paused.ok) failures.push(`${platformName(child.platform)}: ${paused.error.message}`);
  }

  if (failures.length > 0) {
    // Recorded on the row too, so the reason survives the customer navigating
    // away from the message.
    await db.platformCampaign.updateMany({
      where: { mairoCampaignId: campaign.id },
      data: { lastError: failures.join(" ") },
    });
    return {
      error: `MAIRO couldn't stop the ads, so it hasn't deleted the campaign — deleting it now would leave it running and spending with nothing on this screen to show it. ${failures.join(" ")}`,
    };
  }

  await db.platformCampaign.updateMany({
    where: { mairoCampaignId: campaign.id },
    data: { status: "ARCHIVED", lastError: null },
  });
  await db.mairoCampaign.update({
    where: { id: campaign.id },
    data: { status: "ARCHIVED" },
  });

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");

  return { deleted: true, name: campaign.name };
}

/**
 * Places matching what somebody typed, so a town becomes something Meta targets.
 *
 * Meta targets by its own id and there are eleven Austins, so the customer
 * picks which one they meant rather than MAIRO guessing — a campaign running
 * around the wrong Austin spends the whole budget before anybody notices.
 */
export async function searchPlacesAction(
  query: string,
  kind: PlaceKind = "city",
): Promise<{ ok: true; places: Place[] } | { ok: false; error: string }> {
  const session = await auth();
  if (!session?.user?.organizationId) return { ok: false, error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const safeKind: PlaceKind = kind === "region" || kind === "zip" ? kind : "city";
  return searchPlaces(organizationId, String(query ?? "").slice(0, 80), safeKind);
}

/**
 * Changes where an existing campaign sends people.
 *
 * The gap this fills: a campaign created without a destination says so on its
 * card, plainly — "there's no address on it yet" — and until now the only way
 * to act on that was to set the business's default in Settings, which changes
 * every campaign, or to delete this one and build it again, which throws away
 * the review it has already been through.
 *
 * Refused once an ad exists. The ad on Meta carries the link inside its
 * creative, and MAIRO has no path that rewrites a creative in place — so
 * storing a new address here would leave the dashboard showing one destination
 * while the live ad sent people to another. Saying that is better than being
 * quietly wrong about where a customer's money is going.
 */
export async function setCampaignDestinationAction(
  mairoCampaignId: string,
  input: { type: AdDestination; value: string; channel?: MessageChannel }
): Promise<{ error?: string; saved?: boolean }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not authenticated" };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const campaign = await db.mairoCampaign.findFirst({
    // Scoped in the query rather than checked after, so an id from another
    // account reads as missing.
    where: { id: mairoCampaignId, organizationId },
    include: { platformCampaigns: true },
  });
  if (!campaign) return { error: "Campaign not found" };

  if (campaign.platformCampaigns.some((c) => c.externalAdId)) {
    return {
      error:
        "The ad for this campaign is already built, and it carries the old address inside it. Create a new campaign to send people somewhere else.",
    };
  }

  let url: string | null = null;
  let phone: string | null = null;

  if (input.type === "WEBSITE") {
    url = normalizeUrl(input.value);
    if (!url) {
      return { error: "That doesn't look like a web address. Something like yourshop.com/offer." };
    }
  } else if (input.type === "PHONE_CALL") {
    phone = normalizePhone(input.value);
    if (!phone) {
      return {
        error:
          "That doesn't look like a phone number MAIRO can dial. Include the area code — for example (555) 123-4567.",
      };
    }
  } else if (input.type === "LEAD_FORM") {
    // Written now, for the same reason the campaign form writes it now: a form
    // is a public page carrying this business's name, so it is created when
    // somebody actually asks for one.
    const form = await ensureLeadForm(organizationId);
    if (!form) {
      return { error: "MAIRO couldn't write your form just now. Try again in a moment." };
    }
    url = leadFormUrl(form.slug, siteUrl());
  }

  await db.mairoCampaign.update({
    where: { id: campaign.id },
    data: {
      destinationType: input.type,
      destinationUrl: url,
      destinationPhone: phone,
      messageChannel: input.channel ?? "MESSENGER",
      // The old reason is about the address that has just been replaced.
      // Leaving it would have the card still explaining a problem they fixed
      // until the next launch attempt overwrote it.
      platformCampaigns: { updateMany: { where: {}, data: { lastError: null } } },
    },
  });

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");
  return { saved: true };
}

/**
 * A person approving one campaign.
 *
 * The only step in this product that a human has to take. Everything else —
 * writing the ads, choosing the audience, building it on the network, moving
 * budget once it runs — MAIRO does by itself; this is the moment money starts
 * being spent, so it is the moment somebody has to say so.
 *
 * It goes through maybeGoLive rather than flipping statuses here, because every
 * safeguard worth having already lives in there: the funding check, the
 * scheduled start floor, the half-built repair, and the per-network failure
 * handling. A second launch path would be a second copy of those, and the copy
 * would be the one that forgot the funding check.
 */
export async function approveCampaignAction(
  mairoCampaignId: string,
): Promise<{ error?: string; reviewing?: string } | undefined> {
  // Role check: launch.approve (lib/members/roles.ts).
  const denied = await deniedFor("launch.approve");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not authenticated" };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  // An id in a URL is not authorisation.
  const owned = await db.mairoCampaign.findFirst({
    where: { id: mairoCampaignId, organizationId },
    select: { id: true },
  });
  if (!owned) return { error: "Campaign not found." };
  const blocked = await executionBlock(organizationId);
  if (blocked) return { error: blocked };
  // A purchase campaign needs a working Pixel before it may launch — refused
  // here, before the approval is recorded, so nothing goes live later on it.
  const gate = await launchGateForCampaign(organizationId, owned.id);
  if (!gate.ok) return { error: `${gate.title}. ${gate.reason}` };

  // Recorded, so a campaign still in Meta's review goes live when it clears
  // even on an account that asked MAIRO to hold.
  // With what was approved, so a later change needs approving again.
  await recordLaunchApproval(organizationId, owned.id);

  const outcome = await maybeGoLive(organizationId, {
    onlyCampaignId: mairoCampaignId,
    approvedByPerson: true,
  });

  revalidatePath("/dashboard/campaigns");
  revalidatePath(`/dashboard/campaigns/${mairoCampaignId}`);
  revalidatePath("/dashboard");

  if (!outcome.launched) {
    // Not an error in itself — the network may simply still be reviewing it.
    // Returning the reason is the difference between "nothing happened" and
    // "nothing happened, and here is why".
    return {
      error:
        outcome.heldBecause ??
        "Not live yet — the network is still reviewing this campaign. MAIRO switches it on the moment that clears, without you having to come back.",
    };
  }
  // Switched on, but "live" is Meta's word to give: until its review approves
  // the ad, say that it's switched on and waiting.
  if (outcome.delivering.length === 0) {
    return { reviewing: "Switched on. Meta is reviewing the ad before it delivers, usually within a day — MAIRO tells you as soon as Meta answers." };
  }
  return undefined;
}
