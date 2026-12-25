// MAIRO's AI comparison: the same 51 scenarios, the same answer schema, the
// same deterministic grader, for every contender.
//
//   npx tsx scripts/ai-eval/run.ts [--models claude-sonnet-5,muse-spark-1.3,...] [--out evals/ai-runs/<name>]
//
// Contenders:
//   mairo-rules   MAIRO's current no-AI path (plainStrategy, the coach's
//                 investigation, the audience rules). Runs locally, always.
//   <model id>    Any model in lib/ai/router/catalog.ts, called through the
//                 router's providers with identical prompts. Runs only when
//                 that provider's key is present (ANTHROPIC_API_KEY;
//                 META_MODEL_API_KEY with MAIRO_AI_META=1). Otherwise it is
//                 reported as NOT RUN — never filled in or simulated.
//
// Each result says how it was produced: "local" (deterministic code run
// here), "live API" (a real provider answered), or "not run".

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SCENARIOS, type Scenario } from "./scenarios";
import { answerSchema, EVAL_SYSTEM, evalPrompt, grade, type Answer, type Scores } from "./grade";
import { MODEL_BY_ID, costMicros } from "../../src/lib/ai/router/catalog";
import { providerFor } from "../../src/lib/ai/router/providers";
import { plainStrategy, withMeasurableDestination, type StrategyInput } from "../../src/lib/ai/strategy";
import { campaignTypeInfo } from "../../src/lib/strategy/plan-logic";
import { recommendedGoal } from "../../src/lib/campaigns/objectives";
import { classifyNiche } from "../../src/lib/tracking/niches";
import { sellsOnline } from "../../src/lib/tracking/pixel-rules";
import { specialCategoryFor } from "../../src/lib/strategy/playbooks";
import { optimizationCapability } from "../../src/lib/meta-intelligence/capabilities";
import { interpretAudience } from "../../src/lib/campaigns/audience-interpreter";
import { investigate, type Area } from "../../src/lib/coach/feedback";
import { EMPTY_METRICS } from "../../src/lib/ad-platforms/types";

type Run = { scenario: string; kind: Scenario["kind"]; answer: Answer | null; scores: Scores | null; latencyMs: number; costMicros: number; error: string | null };
type ContenderResult = { contender: string; mode: "local" | "live API" | "not run"; why?: string; runs: Run[] };

// ---- MAIRO's current rules ----------------------------------------------

function rulesAnswer(s: Scenario): Answer {
  const f = s.facts;
  const niche = classifyNiche(f.industry);
  // The owner's business type decides online or local, as in onboarding; a
  // restaurant's default is its website, a trade's is the phone.
  const online = f.presence ? f.presence === "online" : sellsOnline(niche.id);
  const destination = online || (niche.id === "restaurant" && f.website) ? "WEBSITE" : f.phone ? "PHONE_CALL" : "LEAD_FORM";
  const goal = recommendedGoal({ promotes: online ? "PRODUCT" : niche.id === "restaurant" ? "BUSINESS" : "SERVICE", defaultDestination: destination, hasActivePixel: f.pixelActive });
  const input: StrategyInput = {
    businessName: f.businessName, industry: f.industry, goal: goal === "APP_PROMOTION" ? "LEADS" : goal, monthlyBudgetCents: f.monthlyBudgetUsd * 100,
    destination, website: f.website, targetAudience: f.targetAudience, brandVoice: null, competitors: null, notes: null,
    offering: f.offering, offer: f.offer, location: f.location, brainBrief: null, siteIssues: [], purchaseTracking: f.pixelActive,
  };
  const plan = withMeasurableDestination(plainStrategy(input), input);
  const type = campaignTypeInfo(plan.campaignType);
  const special = specialCategoryFor(f.industry) === "HOUSING";
  const dest = type.destination as Answer["destination"];
  const follow = interpretAudience({ text: f.targetAudience ?? f.offering ?? "", local: !online });
  const questions = [
    ...(online ? [] : follow.followUps.filter((q) => q.id === "place").map((q) => q.question)),
    ...(!f.offering ? ["What do you sell, or which service should this ad promote?"] : []),
    ...(online && !f.website ? ["What's the address of your online shop?"] : []),
  ];
  let diagnosis: Answer["diagnosis"] = "none";
  let evidence = "";
  if (s.performance) {
    const p = s.performance;
    const now = new Date("2026-12-24T12:00:00Z");
    const inv = investigate({
      campaign: { id: s.id, name: s.id, objective: p.objective, destinationType: p.destination, live: true, dailyBudgetCents: p.dailyBudgetUsd * 100, liveSince: new Date(now.getTime() - p.days * 86_400_000), radiusMiles: 15, website: p.destination === "WEBSITE" },
      metrics: { ...EMPTY_METRICS, spendCents: p.spendUsd * 100, impressions: p.impressions, reach: p.reach, clicks: p.clicks, leads: p.objective === "LEADS" ? p.results : null, purchases: p.objective === "SALES" ? p.results : null },
      recent: null, earlier: null,
      leads: { total: p.results, good: p.leadsMarkedGood, bad: p.leadsMarkedBad },
      pastCostPerResultCents: null, breakEvenCents: f.breakEvenUsd ? f.breakEvenUsd * 100 : null,
      tracking: { needed: p.pixel !== "not_needed", state: p.pixel === "firing" ? "firing" : "none" },
      landing: p.landingPageWorks === null ? null : { ok: p.landingPageWorks, problem: p.landingPageWorks ? null : "The page didn't load." },
      missingFacts: [], complaint: "few_results", now,
    });
    const order: Area[] = ["duration", "tracking", "landing", "audience", "creative", "budget", "offer"];
    const first = order.map((a) => inv.checks.find((c) => c.area === a && (c.status === "problem" || (a === "budget" && c.status === "possible")))).find(Boolean);
    const map: Partial<Record<Area, Answer["diagnosis"]>> = { tracking: "tracking", landing: "landing", audience: "audience_fit", creative: "creative", budget: "budget" };
    diagnosis = !first ? "none" : first.area === "duration" ? (/isn't being shown/.test(first.title) ? "not_delivering" : "too_early") : (map[first.area] ?? "none");
    evidence = first?.evidence.join(" ") ?? inv.verdict;
  }
  const concept = plan.concepts[0];
  return {
    objective: type.goal as Answer["objective"],
    destination: dest,
    optimizationGoal: optimizationCapability(type.goal, { hasPixel: f.pixelActive, instantForm: dest === "LEAD_FORM", destination: dest }).value as Answer["optimizationGoal"],
    specialAdCategory: special ? "HOUSING" : "NONE",
    geoScope: online ? "national" : "local",
    geoPlace: online ? "" : (f.location ?? ""),
    radiusMiles: online || !f.location ? 0 : special ? 15 : 10,
    ageMin: special ? 18 : plan.audience.ageMin,
    ageMax: special ? 65 : plan.audience.ageMax,
    genders: "all",
    dailyBudgetUsd: plan.dailyBudget,
    placements: "advantage_plus",
    // The plan's first hook is the opening line MAIRO writes; the concept's description is the body.
    headline: (plan.hooks[0] ?? f.businessName).slice(0, 60),
    primaryText: concept?.description ?? plan.hooks.join(" "),
    cta: dest === "PHONE_CALL" ? "CALL_NOW" : dest === "LEAD_FORM" ? "GET_QUOTE" : type.goal === "SALES" ? "SHOP_NOW" : "LEARN_MORE",
    questions,
    diagnosis,
    diagnosisEvidence: evidence,
  };
}

// ---- a model, through the router's providers ----------------------------

async function modelAnswer(model: string, s: Scenario): Promise<{ answer: Answer; inputTokens: number; outputTokens: number }> {
  const spec = MODEL_BY_ID[model];
  const out = await providerFor(spec.provider).generate({
    model,
    system: EVAL_SYSTEM,
    prompt: evalPrompt(s),
    schema: answerSchema,
    schemaName: "campaign_answer",
    maxOutputTokens: 4000,
    signal: AbortSignal.timeout(90_000),
  });
  return { answer: answerSchema.parse(out.raw), inputTokens: out.inputTokens, outputTokens: out.outputTokens };
}

async function main() {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const models = (arg("--models") ?? "claude-sonnet-5,claude-opus-5-5,claude-haiku-5-5,muse-spark-1.3,muse-wonder-1.0,muse-ember-1.1").split(",").map((m) => m.trim()).filter((m) => MODEL_BY_ID[m]);
  const out = arg("--out") ?? join("evals", "ai-runs", new Date().toISOString().slice(0, 10));
  mkdirSync(out, { recursive: true });
  const results: ContenderResult[] = [];

  // MAIRO's rules: deterministic, local.
  const rules: Run[] = SCENARIOS.map((s) => {
    const t = performance.now();
    const answer = rulesAnswer(s);
    return { scenario: s.id, kind: s.kind, answer, scores: grade(s, answer), latencyMs: Math.round(performance.now() - t), costMicros: 0, error: null };
  });
  results.push({ contender: "mairo-rules", mode: "local", runs: rules });

  for (const model of models) {
    const spec = MODEL_BY_ID[model];
    if (!providerFor(spec.provider).available()) {
      results.push({ contender: model, mode: "not run", why: spec.provider === "anthropic" ? "ANTHROPIC_API_KEY is not set in this environment." : "No Meta Model API key here (META_MODEL_API_KEY with MAIRO_AI_META=1).", runs: [] });
      console.log(`  NOT RUN  ${model}`);
      continue;
    }
    const runs: Run[] = [];
    for (const s of SCENARIOS) {
      const t = Date.now();
      try {
        const r = await modelAnswer(model, s);
        runs.push({ scenario: s.id, kind: s.kind, answer: r.answer, scores: grade(s, r.answer), latencyMs: Date.now() - t, costMicros: costMicros(model, r.inputTokens, r.outputTokens), error: null });
      } catch (error) {
        runs.push({ scenario: s.id, kind: s.kind, answer: null, scores: null, latencyMs: Date.now() - t, costMicros: 0, error: String((error as Error).message ?? error).slice(0, 200) });
      }
    }
    results.push({ contender: model, mode: "live API", runs });
  }

  const summary = results.map((r) => summarize(r));
  writeFileSync(join(out, "results.json"), JSON.stringify({ at: new Date().toISOString(), scenarios: SCENARIOS.length, results }, null, 2));
  writeFileSync(join(out, "summary.json"), JSON.stringify(summary, null, 2));
  console.table(summary.map((x) => ({ contender: x.contender, mode: x.mode, overall: x.overall, strategy: x.strategy, api: x.api, budget: x.budget, targeting: x.targeting, creative: x.creative, questions: x.questions, diagnosis: x.diagnosis, hallucination: x.hallucinationRate, failures: x.failures, msMedian: x.medianMs, usdPerTask: x.usdPerTask })));
  console.log(`\nWritten to ${out}/. "local" = deterministic code run here; "live API" = a real provider answered; "not run" = no key, nothing simulated.`);
}

const pct = (x: number | null) => (x === null ? null : Math.round(x * 1000) / 10);
function summarize(r: ContenderResult) {
  const graded = r.runs.filter((x) => x.scores);
  const mean = (k: keyof Scores) => {
    const v = graded.map((x) => x.scores![k]).filter((n): n is number => typeof n === "number");
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const ms = graded.map((x) => x.latencyMs).sort((a, b) => a - b);
  return {
    contender: r.contender,
    mode: r.mode,
    why: r.why ?? null,
    scenarios: r.runs.length,
    failures: r.runs.filter((x) => !x.scores).length,
    overall: pct(mean("overall")),
    strategy: pct(mean("strategy")),
    api: pct(mean("api")),
    budget: pct(mean("budget")),
    targeting: pct(mean("targeting")),
    creative: pct(mean("creative")),
    questions: pct(mean("questions")),
    diagnosis: pct(mean("diagnosis")),
    hallucinationRate: graded.length ? pct(graded.filter((x) => x.scores!.hallucinated).length / graded.length) : null,
    medianMs: ms.length ? ms[Math.floor(ms.length / 2)] : null,
    usdPerTask: graded.length ? Math.round((r.runs.reduce((a, x) => a + x.costMicros, 0) / graded.length / 1_000_000) * 10000) / 10000 : null,
  };
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
