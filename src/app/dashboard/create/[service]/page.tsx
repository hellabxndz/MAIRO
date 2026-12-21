import { instantFormAccess } from "@/lib/leads/instant-access";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { activeOrganizationId } from "@/lib/active-org";
import type { AdPlatform } from "@/generated/prisma/enums";
import { CampaignWizard } from "./campaign-wizard";
import { assistantNameOf } from "@/lib/ai/agents";
import { openAiImageConfigured } from "@/lib/ai/openai-image";
import { storageConfigured } from "@/lib/storage/blob";
import { creditBalance } from "@/lib/creative-studio/credits";
import { brandRulesFor } from "@/lib/brain/store";
import { NO_RULES } from "@/lib/brain/brand-check";
import { creditCosts } from "@/lib/creative-studio/pricing";
import { viewMode } from "@/lib/view-mode";
import { asDefaultDestination } from "@/lib/campaigns/destination";
import { isWizardStep, newPlan, type CampaignPlan, type WizardStep } from "@/lib/campaigns/plan";
import { canOptimizeTowards } from "@/lib/tracking/pixels";
import { campaignLaunchGate } from "@/lib/tracking/pixel-setup";
import { connectionSummaries } from "@/lib/ad-platforms/connections";
import { brainFacts, loadBrain } from "@/lib/business/brain";
import { planAbout, planFromCampaign, repeatStep } from "@/lib/campaigns/repeat";
import { explainMetaConnect, isMetaConnectCode } from "@/lib/onboarding/problems";

// The Create wizard's route.
//
// MAIRO runs Meta only. The old TikTok and Meta+TikTok addresses redirect
// here rather than 404, so a bookmark or an old link still lands somewhere
// that works.

export const dynamic = "force-dynamic";
// The ad step makes the first picture for the business's suggested ads
// (plan-creatives-actions.ts), which runs inside a server action on this page.
export const maxDuration = 300;

const SERVICES: Record<string, { name: string; platforms: AdPlatform[] }> = {
  meta: { name: "Meta", platforms: ["META"] },
};
const RETIRED = new Set(["tiktok", "multi"]);

export default async function CreateServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ service: string }>;
  searchParams: Promise<{ draft?: string | string[]; posts?: string; connected?: string; from?: string; about?: string; step?: string; igAccess?: string; formAccess?: string; metaError?: string; guided?: string }>;
}) {
  const { service: slug } = await params;
  if (RETIRED.has(slug)) redirect("/dashboard/create/meta");
  const service = SERVICES[slug];
  if (!service) notFound();
  const { draft: draftParam, posts: postsParam, connected: connectedParam, from: fromParam, about: aboutParam, step: stepParam, igAccess, formAccess, metaError, guided: guidedParam } = await searchParams;
  const draftId = typeof draftParam === "string" ? draftParam.slice(0, 64) : null;

  const session = await auth();
  if (!session?.user?.organizationId) redirect("/sign-in");
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const [organization, intake, pixel, draft, balance, costs, mode, connections] = await Promise.all([
    db.organization.findUnique({
      where: { id: organizationId },
      select: {
        name: true,
        website: true,
        phone: true,
        subscriptionTier: true,
        defaultDestination: true,
        defaultMessageChannel: true,
        assistantName: true,
        autoLaunchHeld: true,
      },
    }),
    db.onboardingIntake.findUnique({
      where: { organizationId },
      select: { offering: true, targetAudience: true, differentiator: true },
    }),
    db.trackingPixel.findUnique({
      where: { organizationId_platform: { organizationId, platform: "META" } },
      select: { status: true },
    }),
    draftId
      ? db.campaignDraft.findFirst({
          where: { id: draftId, organizationId, step: { not: "BUILDING" } },
          select: { id: true, service: true, step: true, data: true },
        })
      : Promise.resolve(null),
    creditBalance(organizationId),
    creditCosts(),
    viewMode(),
    connectionSummaries(organizationId),
  ]);
  const brand = await brandRulesFor(organizationId).catch(() => NO_RULES);
  // The Business Brain fills anything the signup answers left empty, so a
  // business that analyzed its website doesn't type its own description again.
  const brain = brainFacts((await loadBrain(organizationId)).profile);
  // A draft made from the approved free plan goes back to the launch review
  // once it's built, where the plan and the campaign are compared.
  const fromPlan = draft
    ? Boolean(await db.strategyPlan.findFirst({ where: { organizationId, campaignDraftId: draft.id }, select: { id: true } }))
    : false;
  if (!organization) redirect("/sign-in");

  // A draft opened under another service's address goes to its own.
  if (draft && draft.service !== slug && SERVICES[draft.service]) {
    redirect(`/dashboard/create/${draft.service}?draft=${draft.id}`);
  }

  const defaultDestination = asDefaultDestination(organization.defaultDestination);
  const pixelActive = pixel ? canOptimizeTowards(pixel.status) : false;
  // Whether a website-sales campaign could launch now (only an online shop's is ever held).
  const salesGate = await campaignLaunchGate(organizationId, { objective: "SALES", destinationType: "WEBSITE" });
  const purchaseGate = salesGate.ok ? null : { title: salesGate.title, reason: salesGate.reason };
  // Meta's instant form once MAIRO may create it on the business's Page: it
  // opens inside Facebook or Instagram with the details filled in, so far
  // more people finish it, and Meta optimizes for the lead itself.
  const instantForms = await instantFormAccess(organizationId);
  const fresh = newPlan({
    leadFormDelivery: instantForms.state === "ready" ? "META_NATIVE" : "HOSTED_PAGE",
    service: slug as CampaignPlan["service"],
    businessName: organization.name,
    website: organization.website,
    offering: intake?.offering || brain.offering || null,
    targetAudience: intake?.targetAudience || brain.targetAudience || null,
    differentiator: intake?.differentiator || brain.differentiator || null,
    messageChannel: organization.defaultMessageChannel,
    // Filled in by the browser, which knows where the customer is.
    timeZone: "",
    // Every campaign is Meta, so all of the budget goes there.
    metaPercent: 100,
  });

  // A saved draft over today's defaults, so a field added since it was saved
  // still has a value.
  const saved = draft && typeof draft.data === "object" && draft.data !== null && !Array.isArray(draft.data)
    ? (draft.data as Partial<CampaignPlan>)
    : null;
  // "Similar to my previous campaign" starts from one of this business's own
  // campaigns (never another's: the read is scoped to the organization), and
  // "Promote something different" from what they typed. A saved draft wins
  // over both.
  const previous = !saved && typeof fromParam === "string"
    ? await db.mairoCampaign.findFirst({
        where: { id: fromParam.slice(0, 64), organizationId },
        select: {
          name: true, objective: true, destinationType: true, destinationUrl: true, destinationPhone: true, messageChannel: true,
          geoKey: true, geoLabel: true, geoRadius: true, geoTargetsJson: true, ageMin: true, ageMax: true, genders: true, totalDailyBudgetCents: true,
          budgetType: true, lifetimeBudgetCents: true, placements: true, specialAdCategory: true, metaAppId: true, promotes: true,
        },
      })
    : null;
  const initialPlan: CampaignPlan = saved
    ? { ...fresh, ...saved, service: fresh.service }
    : previous
      ? planFromCampaign(fresh, previous)
      : typeof aboutParam === "string"
        ? planAbout(fresh, aboutParam)
        : fresh;
  // A review is never saved — it's re-run against the account as it is now.
  const savedStep: WizardStep = draft && isWizardStep(draft.step) ? draft.step : (previous && repeatStep(stepParam)) || "business";
  const initialStep: WizardStep = savedStep === "launch" ? "review" : savedStep;
  // Back from "Allow access to my Instagram posts" without it: Meta's reason,
  // in plain words, shown beside the Instagram posts.
  const instagramAccessError =
    igAccess === "1" && typeof metaError === "string" && isMetaConnectCode(metaError)
      ? (() => {
          const p = explainMetaConnect(metaError, { returnTo: "/dashboard/create/meta" });
          return `${p.title}. ${p.message}`;
        })()
      : null;

  // Back from "Allow instant forms" without them: Meta's reason, beside the choice.
  const instantFormError =
    formAccess === "1" && instantForms.state !== "ready"
      ? typeof metaError === "string" && isMetaConnectCode(metaError)
        ? (() => {
            const p = explainMetaConnect(metaError, { returnTo: "/dashboard/create/meta" });
            return `${p.title}. ${p.message}`;
          })()
        : "Meta didn't grant the instant-form permissions. Until MAIRO's App Review approves them, Meta only grants them to people with a role on MAIRO's Meta app — your campaign uses MAIRO's hosted form meanwhile."
      : null;

  return (
    <div>
      <Link
        href="/dashboard/create"
        className="mb-8 inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-white"
      >
        <span aria-hidden>←</span>
        Create campaign
      </Link>

      {previous && (
        <p className="mb-6 rounded-xl border px-4 py-3 text-[13.5px] text-white/90" style={{ borderColor: "var(--v3-line)" }}>
          Started from &ldquo;{previous.name}&rdquo; — its goal, audience, budget and destination are filled in. Change what you like; you&rsquo;ll pick the ad and see the full review before anything launches or spends.
        </p>
      )}
      {fromPlan && (
        <p className="mb-6 rounded-xl border border-violet/30 bg-violet/[0.06] px-4 py-3 text-[13.5px] text-white/90">
          Prefilled from your approved plan. Check each step, confirm your location, and make your final creatives — the campaign is built switched off, and nothing spends until you press Launch Campaign.
        </p>
      )}
      <CampaignWizard
        afterLaunchHref={fromPlan ? "/dashboard/launch" : undefined}
        initialPlan={initialPlan}
        initialDraftId={draft?.id ?? null}
        initialStep={initialStep}
        orgName={organization.name}
        platforms={service.platforms}
        defaultDestination={defaultDestination}
        pixelActive={pixelActive}
        purchaseGate={purchaseGate}
        businessPhone={organization.phone}
        autoLaunchHeld={organization.autoLaunchHeld}
        connected={service.platforms.filter((p) => connections.get(p)?.connected)}
        justConnected={connectedParam === "1"}
        openPosts={postsParam === "1"}
        guided={guidedParam === "1"}
        newPlan={!draftId && !fromPlan && !previous}
        instagramAccessError={instagramAccessError}
        instantForms={instantForms.state}
        instantFormError={instantFormError}
        mode={mode}
        studio={{
          assistantName: assistantNameOf(organization.assistantName),
          configured: openAiImageConfigured() && storageConfigured(),
          storageReady: storageConfigured(),
          organizationId,
          creditBalance: balance,
          costs,
          mode,
          brand,
        }}
      />
    </div>
  );
}
