// MAIRO evaluation, part 1: business understanding, strategy, the campaign
// MAIRO would build, creatives and the money — for one simulated business,
// through MAIRO's own production functions. Writes raw JSON; invents nothing.
//
// AI steps run MAIRO's real code. With ANTHROPIC_API_KEY set they call the real
// model (through scripts/eval/ai-recorder.mjs, which records each request and
// answer). Without a key the recorder answers "not available" and MAIRO's own
// production fallback runs — and the output says so.
//
//   npx tsx scripts/eval/intelligence.ts <scenario.json> <outDir>
//   (needs the app on EVAL_BASE_URL for the free-plan route, and the recorder on EVAL_AI_URL)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ownerEconomics } from "./owner-answers";

type Scenario = {
  id: string; businessName: string; industry: string; businessType: string;
  location: { label: string; city: string | null; region: string | null; country: string; radiusMiles: number | null };
  monthlyBudgetUsd: number; goal: "LEADS" | "SALES"; previewGoal: "sales" | "leads" | "bookings";
  destination: "LEAD_FORM" | "PHONE_CALL" | "WEBSITE"; contactMethods: string[];
  phone: string | null; website: string | null; offering: string; services: string[]; customer: string;
  problem: string; offer: string; proof: string; averageTransactionUsd: number; marginPercent: number;
  leadToCustomerRates: number[]; qualifiedRate: number; specialAdCategoryExpected: string | null;
};

const [scenarioPath, outDir] = process.argv.slice(2);
const BASE = process.env.EVAL_BASE_URL ?? "http://localhost:3200";
const AI = process.env.EVAL_AI_URL ?? "http://localhost:12117";
process.env.ANTHROPIC_BASE_URL = `${AI}/v1`;
if (!process.env.ANTHROPIC_API_KEY?.trim()) process.env.ANTHROPIC_API_KEY = "eval-record-only";
const LIVE_AI = process.env.ANTHROPIC_API_KEY !== "eval-record-only";

const s: Scenario = JSON.parse(readFileSync(scenarioPath, "utf8"));
mkdirSync(outDir, { recursive: true });
const save = (name: string, data: unknown) => writeFileSync(join(outDir, `${name}.json`), JSON.stringify(data, null, 2));
const aiLog = async () => (await fetch(`${AI}/__log`)).json() as Promise<{ model: string | null; request: unknown; response: unknown; mode: string; status?: number }[]>;
const aiReset = () => fetch(`${AI}/__reset`, { method: "POST" });

async function main() {
  const { buildPreview, emptyFacts, quickMissing, missingFacts, kindOf } = await import("../../src/lib/preview/build");
  const { generateStrategy } = await import("../../src/lib/ai/strategy");
  const { campaignPlanFromStrategy } = await import("../../src/lib/strategy/campaign");
  const { reviewFindings, reviewStatus } = await import("../../src/lib/campaigns/review-rules");
  const { planFormEntries } = await import("../../src/lib/campaigns/plan-form");
  const { classifyNiche } = await import("../../src/lib/tracking/niches");
  const { buildDirections, imagePromptFor, ctaTypeFor, headlineFor } = await import("../../src/lib/suggested-ads/directions");
  const { writeAdCopyOptions } = await import("../../src/lib/ai/ad-copy");
  const { serviceEconomics, breakEven, saleEconomics } = await import("../../src/lib/calc/economics");
  const { metaAdCreativeParams } = await import("../../src/lib/meta/creatives");

  const meta = { scenario: s.id, liveAi: LIVE_AI, startedAt: new Date().toISOString() };

  // --- 1. What a new customer types on the free plan, and what MAIRO answers ---
  const facts = {
    ...emptyFacts(s.website), name: s.businessName, offering: s.offering, customer: s.customer, location: s.location.label,
    offer: s.offer, proof: s.proof, problem: s.problem, businessType: s.businessType, typeFrom: "you" as const, goal: s.previewGoal,
    monthlyBudget: s.monthlyBudgetUsd, sources: {},
  };
  const preview = buildPreview(facts, { quick: true });
  const questions = { quick: quickMissing(facts), full: missingFacts(facts), kind: kindOf(facts) };
  await aiReset();
  let freePlan: unknown = null;
  try {
    const r = await fetch(`${BASE}/api/tools/ad-plan`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.9.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 200)}`, "user-agent": `mairo-eval-${s.id}` },
      body: JSON.stringify({
        facts: { name: s.businessName, offering: s.offering, customer: s.customer, location: s.location.label, offer: s.offer, proof: s.proof, problem: s.problem, businessType: s.businessType, website: s.website, fromWebsite: [] },
        goal: s.previewGoal, monthly: s.monthlyBudgetUsd,
      }),
    });
    freePlan = { status: r.status, body: await r.json() };
  } catch (error) {
    freePlan = { error: `The app wasn't reachable at ${BASE}: ${String(error)}` };
  }
  save("01-free-plan", { label: "Free plan: MAIRO's deterministic preview (buildPreview) and the AI plan route (/api/tools/ad-plan) exactly as returned", input: facts, questionsMairoAsks: questions, preview, freePlanRoute: freePlan, aiCalls: await aiLog() });

  // --- 2. The strategy MAIRO writes after sign-up (generateStrategy) ---
  // Only what MAIRO's onboarding collects — now including the owner's answers
  // to "What a customer is worth" (job value, margin, how many enquiries pay),
  // turned into economics by MAIRO's own calculator.
  await aiReset();
  const economics = ownerEconomics(s);
  const strategyInput = {
    businessName: s.businessName, industry: s.industry, goal: s.goal, monthlyBudgetCents: s.monthlyBudgetUsd * 100,
    destination: s.destination, website: s.website, targetAudience: s.customer, brandVoice: null, competitors: null,
    notes: null, offering: s.offering, offer: s.offer || null, location: s.location.label, brainBrief: null, siteIssues: [],
    purchaseTracking: false, economics,
  };
  const strategy = await generateStrategy(strategyInput);
  save("02-strategy", { label: strategy.ai ? "Strategy written by MAIRO's AI (real model output)" : "AI unavailable → MAIRO's production fallback (plainStrategy) — this is what a customer sees when the AI is down", input: strategyInput, ownerAnswers: { averageTransactionUsd: s.averageTransactionUsd, marginPercent: s.marginPercent, economics }, inputsNotCollectedByOnboarding: { services: s.services, contactMethods: s.contactMethods }, output: strategy, aiCalls: await aiLog() });

  // --- 3. The campaign it becomes (campaignPlanFromStrategy) + the customer's own audience answers ---
  const fromStrategy = campaignPlanFromStrategy(strategy.plan, { name: s.businessName, website: s.website, phone: s.phone, defaultMessageChannel: "MESSENGER", industry: s.industry }, {
    differentiator: null,
    // SIMULATED: the owner pressed "Allow instant forms", so — as draftFromApprovedPlan
    // does when instantFormAccess is ready — an enquiry form opens as Meta's instant form.
    leadFormDelivery: "META_NATIVE",
  });
  const customerAnswers = {
    // A national business picks no town: MAIRO then targets the whole country.
    geoLabel: s.location.city ? `${s.location.city}, ${s.location.region}` : null,
    geoKey: s.location.city ? "2421836" : null, // SIMULATED city key: not looked up on Meta
    geoRadius: s.location.radiusMiles ?? fromStrategy.geoRadius,
    audienceMode: s.location.city ? "manual" : fromStrategy.audienceMode,
    timeZone: "America/New_York",
    adChoice: "later" as const,
  };
  const plan = { ...fromStrategy, ...customerAnswers } as typeof fromStrategy;
  const reviewFacts = { metaConnected: true, pageChosen: true, funding: "funded" as const, currency: "USD", metaPixelActive: false, hasApprovedCreative: false, landing: null, industry: s.industry };
  const findings = reviewFindings(plan, reviewFacts);
  const form = planFormEntries(plan, { draftId: null });
  save("03-campaign-plan", {
    label: "The campaign MAIRO prefills from its strategy (campaignPlanFromStrategy), the review rules' findings, and the exact form posted to createCampaignAction",
    customerAnswersAddedByEval: customerAnswers, planFromStrategy: fromStrategy, finalPlan: plan, reviewFacts,
    review: { status: reviewStatus(findings), findings }, form,
    specialAdCategory: { chosen: plan.specialAdCategory ?? null, expectedForIndustry: s.specialAdCategoryExpected },
    niche: classifyNiche(s.industry, s.goal),
  });

  // --- 4. Creatives: suggested-ad directions (templates) + AI ad copy ---
  const confirmed = {
    businessName: s.businessName, offering: s.offering, customer: s.customer, location: s.location.label,
    presence: s.location.city ? ("local" as const) : ("online" as const), problem: s.problem, outcome: "", offer: s.offer,
    proof: s.proof, objection: "", goal: s.previewGoal === "sales" ? ("sales" as const) : s.previewGoal === "bookings" ? ("bookings" as const) : ("leads" as const),
    avoid: [], niche: s.businessType, website: s.website ?? undefined,
  };
  const built = buildDirections(confirmed);
  const directions = built.directions.map((d) => ({
    ...d,
    headline: headlineFor(d.hook, s.offering, { kind: d.kind, facts: confirmed }), // as the Suggested Ads page computes it
    ctaType: ctaTypeFor(d.cta),
    imagePrompt: imagePromptFor({ kind: d.kind, hook: d.hook }, confirmed),
  }));
  await aiReset();
  let copy: unknown;
  try {
    copy = { ok: true, options: await writeAdCopyOptions({ businessName: s.businessName, offering: s.offering, targetAudience: s.customer, differentiator: "", advertising: "My entire business", goal: s.goal === "SALES" ? "More sales" : "More leads", destination: s.destination, website: s.website ?? "" }) };
  } catch (error) {
    copy = { ok: false, error: String(error instanceof Error ? error.message : error).slice(0, 300), whatTheCustomerSees: "MAIRO couldn't write the ad text just now. Try again, or write your own below." };
  }
  // The creative Meta would receive for the first direction (pure function; nothing sent).
  const first = directions[0];
  const creativePayload = first
    ? metaAdCreativeParams({
        adAccountId: "act_SIM", accessToken: "[redacted]", name: `${s.businessName} — ${first.title}`, pageId: "SIM_PAGE_ID", imageHash: "SIM_IMAGE_HASH",
        destination: s.destination === "WEBSITE" ? { type: "WEBSITE", url: s.website ?? "https://example.com" } : s.destination === "PHONE_CALL" ? { type: "PHONE_CALL", phone: s.phone ?? "" } : { type: "LEAD_FORM", formId: "SIM_FORM_ID" },
        message: [first.hook, first.body].filter(Boolean).join("\n\n"), headline: first.headline, callToAction: first.ctaType,
      } as never)
    : null;
  save("04-creatives", { label: "Suggested-ad directions (MAIRO templates from confirmed facts), image prompts MAIRO would send to the image model, AI ad copy, and the creative payload for direction 1", confirmedFacts: confirmed, directions, missingFactsForMore: built.missing, aiAdCopy: copy, creativePayloadDirection1: creativePayload, aiCalls: await aiLog() });

  // --- 5. Money: MAIRO's own calculators, at several close rates ---
  const job = s.averageTransactionUsd;
  const jobCost = Math.round(job * (1 - s.marginPercent / 100) * 100) / 100;
  const monthly = s.monthlyBudgetUsd;
  const rows = s.leadToCustomerRates.map((rate) => {
    const econ = serviceEconomics({ jobValue: job, jobCost, rates: { mode: "one-step", leadToSalePct: rate * 100 }, reservePerJob: 0, currentCpl: null } as never);
    return { leadToCustomer: rate, mairoServiceEconomics: econ };
  });
  let shop: unknown = null;
  if (s.goal === "SALES") {
    const sale = saleEconomics({ price: job, productCost: jobCost, shipping: 0, paymentFeePct: 2.9, paymentFeeFixed: 0.3, returnRatePct: 0, discountPct: 0 } as never);
    shop = { sale, breakEven: sale.ok ? breakEven(sale.value as never) : null };
  }
  save("05-financial", { label: "MAIRO's calculators (lib/calc/economics). These exist as tools; this checks whether the strategy/optimizer use them.", inputs: { job, jobCost, marginPercent: s.marginPercent, monthly, qualifiedRate: s.qualifiedRate }, byCloseRate: rows, shop });

  save("00-meta", { ...meta, finishedAt: new Date().toISOString() });
  console.log(`${s.id}: strategy ${strategy.ai ? "AI" : "fallback"}, ${findings.length} review findings, ${directions.length} directions, copy ${(copy as { ok: boolean }).ok ? "AI" : "unavailable"}`);
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
