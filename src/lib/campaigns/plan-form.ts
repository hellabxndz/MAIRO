import { planGeo } from "@/lib/campaigns/locations";
import type { AdGoal } from "@/generated/prisma/enums";
import { AGE_CEILING, AGE_FLOOR } from "@/lib/campaigns/audience";
import { hasOwnWords, MAX_OWN_IMAGES, plannedSpend, runningCopy, type CampaignPlan } from "@/lib/campaigns/plan";

/** The campaign's own ads, as createCampaignAction's `ads` field. Null follows the approved creative. */
export function planAds(plan: CampaignPlan): object[] | null {
  if (plan.adChoice === "EXISTING_AD" && plan.existingAd) {
    return [{ kind: "EXISTING_AD", sourceAdId: plan.existingAd.id, sourceAdName: plan.existingAd.name }];
  }
  if (!hasOwnWords(plan)) return null;
  const visual =
    plan.adChoice === "video" && plan.video
      ? { kind: "VIDEO", videoUrl: plan.video.url, videoPosterUrl: plan.video.posterUrl }
      : plan.adChoice === "attached" && plan.studioAssetId
        ? { kind: "IMAGE", studioAssetId: plan.studioAssetId }
        : null;
  const words = runningCopy(plan);
  const text = (w: (typeof words)[number]) => ({ headline: w.headline, primaryText: w.primaryText, cta: w.cta });
  // Their own pictures: one ad per picture, each with the chosen words. With a
  // single picture, testing words works as it does for any other ad.
  if (plan.adChoice === "images") {
    const images = (plan.images ?? []).slice(0, MAX_OWN_IMAGES);
    if (images.length === 0 || words.length === 0) return null;
    if (images.length === 1) return words.map((w) => ({ kind: "IMAGE", imageUrl: images[0].url, ...text(w) }));
    return images.map((img) => ({ kind: "IMAGE", imageUrl: img.url, ...text(words[0]) }));
  }
  if (!visual || words.length === 0) return null;
  return words.map((w) => ({ ...visual, ...text(w) }));
}

// The wizard's plan as the form createCampaignAction already accepts, so the
// Create wizard and the advanced campaign form share one launch path — its
// entitlements, plan limits and validation — rather than growing a second.

const GOAL_WORD: Record<AdGoal, string> = {
  SALES: "Sales",
  LEADS: "Enquiries",
  TRAFFIC: "Visitors",
  AWARENESS: "Awareness",
  ENGAGEMENT: "Engagement",
  APP_PROMOTION: "App installs",
};

/** A name someone will recognise in a list, without asking them for one. */
export function campaignName(plan: CampaignPlan, now: Date = new Date()): string {
  const month = now.toLocaleDateString("en-US", { month: "long" });
  const what = plan.promotesDetail.trim() || plan.businessName.trim() || "Campaign";
  return `${what} — ${plan.goal ? GOAL_WORD[plan.goal] : "Campaign"}, ${month}`.slice(0, 120);
}

export function planFormEntries(
  plan: CampaignPlan,
  opts: { draftId: string | null; name?: string; now?: Date }
): [string, string][] {
  const out: [string, string][] = [];
  const put = (key: string, value: string | number | null | undefined) => {
    if (value === null || value === undefined || value === "") return;
    out.push([key, String(value)]);
  };

  const spend = plannedSpend(plan, opts.now);
  put("name", opts.name?.trim() || campaignName(plan, opts.now));
  put("objective", plan.goal);
  // The daily figure every screen shows; for a total budget, its average day.
  put("dailyBudget", Math.max(1, spend.perDayCents / 100).toFixed(2));
  put("budgetType", plan.budgetType);
  if (plan.budgetType === "LIFETIME") put("lifetimeBudget", plan.lifetimeAmount.toFixed(2));

  put("platforms", "META");

  put("destinationType", plan.destinationType);
  if (plan.destinationType === "WEBSITE" || plan.destinationType === "PHONE_CALL" || plan.destinationType === "APP") {
    put("destinationValue", plan.destinationValue.trim());
  }
  put("messageChannel", plan.messageChannel);
  put("formAuthor", "MAIRO");
  if (plan.destinationType === "LEAD_FORM") put("leadFormDelivery", plan.leadFormDelivery ?? "HOSTED_PAGE");
  if (plan.destinationType === "APP") put("metaAppId", plan.metaAppId.trim());

  // Letting MAIRO find customers keeps only the place, and lets Meta widen
  // from there. Choosing yourself sends every answer and keeps to them.
  const ai = plan.audienceMode === "ai";
  // Only the places that belong to the chosen scope (lib/campaigns/locations.ts).
  const geo = planGeo(plan);
  if (geo.geoKey) {
    put("geoKey", geo.geoKey);
    put("geoLabel", geo.geoLabel);
    put("geoRadius", geo.geoRadius);
  }
  if (geo.places.length) put("geoTargets", JSON.stringify(geo.places));
  put("ageMin", ai ? AGE_FLOOR : plan.ageMin);
  put("ageMax", ai ? AGE_CEILING : plan.ageMax);
  put("genders", ai ? 0 : plan.genders);
  if (ai && !plan.specialAdCategory) put("advantageAudience", "on");
  put("specialAdCategory", plan.specialAdCategory);

  if (plan.choosingPlacements) for (const p of plan.placements) put("placements", p);

  put("startTimeZone", plan.timeZone);
  if (plan.startOnDate) put("startLocal", plan.startLocal);
  if (plan.endOnDate) put("endLocal", plan.endLocal);

  if (plan.adChoice === "FACEBOOK_POST" || plan.adChoice === "INSTAGRAM_POST") {
    put("adSource", plan.adChoice);
    if (plan.adChoice === "FACEBOOK_POST") put("boostPostId", plan.selectedPost?.id);
    if (plan.adChoice === "INSTAGRAM_POST") put("boostInstagramMediaId", plan.selectedPost?.id);
  } else if (plan.adChoice !== "none") {
    put("adSource", "CREATIVE");
    const ads = planAds(plan);
    if (ads) put("ads", JSON.stringify(ads));
  }

  put("promotes", plan.promotes);
  put("offering", plan.offering.trim());
  put("differentiator", plan.differentiator.trim());
  put("targetAudience", plan.targetAudience.trim());
  put("draftId", opts.draftId);
  return out;
}
