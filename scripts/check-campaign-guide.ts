// The guided campaign builder for owners with no advertising experience:
// the Budget Advisor, plain-English audiences, six ways to say where, the
// "not happy with my results" investigation, learnings in new plans, and the
// approval and duplicate protections around launching.
//
//   npm run check:campaign-guide        (local database; Meta is simulated)
//
// MOCKED, NOT LIVE. Every Meta call here goes to a fake Graph API inside this
// script. A pass shows MAIRO builds the right requests and handles Meta's
// answers and errors; it is not evidence that Meta accepted anything. The
// read-only live checks are in docs/META-LIVE-VALIDATION.md (Test 6).

import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { withGraphTransport } from "../src/lib/meta/client";
import { encryptSecret } from "../src/lib/crypto/secret-box";
import { EMPTY_METRICS, type PlatformMetrics } from "../src/lib/ad-platforms/types";
import { metaTargeting, normalizeAudience, restrictForSpecialCategory, describeAudience, parsePlaces, type GeoTarget } from "../src/lib/campaigns/audience";
import { planGeo, locationProblems, describePlanGeo, geoReach } from "../src/lib/campaigns/locations";
import { adviseBudget, reachAt, type AdvisorInput } from "../src/lib/campaigns/budget-advisor";
import { budgetAdviceFor, historyFor, readEstimate, metaEstimateFor } from "../src/lib/campaigns/budget-advisor-data";
import { interpretAudience, settleReading } from "../src/lib/campaigns/audience-interpreter";
import { applyBudgetOption, applyDuration, applyReading, defaultDestinationFor, strategyExplanation } from "../src/lib/campaigns/guide";
import { investigate, type FeedbackInput } from "../src/lib/coach/feedback";
import { saveFeedbackAnswers } from "../src/lib/coach/feedback-data";
import { approvalHash, type ApprovalTermsInput } from "../src/lib/campaigns/approval-terms";
import { isDuplicateOf } from "../src/lib/campaigns/duplicates";
import { newPlan, plannedSpend, type CampaignPlan } from "../src/lib/campaigns/plan";
import { planFormEntries } from "../src/lib/campaigns/plan-form";
import { reviewFindings } from "../src/lib/campaigns/review-rules";
import { createMairoCampaign } from "../src/lib/campaigns/launch";
import { strategyFacts } from "../src/lib/ai/strategy";
import { learnedFor } from "../src/lib/strategy/store";
import { searchPlaces } from "../src/lib/meta/places";
import { loadBrain } from "../src/lib/business/brain";
import { specialCategoryFor } from "../src/lib/strategy/playbooks";

const TAG = `guide-${Date.now()}`;
const ORG = `${TAG}-org`;
const OTHER = `${TAG}-other`;
const DAY = 86_400_000;
const NOW = new Date("2026-12-21T15:00:00Z");

// ---------------------------------------------------------------- fake Meta
type Asked = { method: string; path: string; params: URLSearchParams; body: URLSearchParams | null };
const asked: Asked[] = [];
let metaDown = false;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const fakeMeta: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  const path = url.pathname.replace(/^\/v\d+\.\d+/, "");
  const method = (init?.method ?? "GET").toUpperCase();
  const raw = init?.body && typeof init.body === "string" ? init.body : null;
  const body = raw === null ? null : raw.trim().startsWith("{")
    ? new URLSearchParams(Object.entries(JSON.parse(raw) as Record<string, unknown>).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))
    : new URLSearchParams(raw);
  asked.push({ method, path, params: url.searchParams, body });
  if (metaDown) return json({ error: { message: "Invalid OAuth access token.", type: "OAuthException", code: 190 } }, 400);
  if (path.endsWith("/delivery_estimate")) {
    return json({ data: [{ estimate_ready: true, estimate_mau_lower_bound: 180000, estimate_mau_upper_bound: 210000, daily_outcomes_curve: [{ spend: 0, reach: 0 }, { spend: 1000, reach: 1400 }, { spend: 5000, reach: 5200 }, { spend: 20000, reach: 14000 }] }] });
  }
  if (path === "/search") {
    const kind = JSON.parse(url.searchParams.get("location_types") ?? "[]")[0];
    if (kind === "region") return json({ data: [{ key: "3886", name: "Florida", country_name: "United States" }] });
    if (kind === "zip") return json({ data: [{ key: "US:33101", name: "33101", region: "Florida", country_name: "United States" }] });
    return json({ data: [{ key: "2421836", name: "Tampa", region: "Florida", country_name: "United States" }] });
  }
  if (path.endsWith("/campaigns") && method === "GET") {
    return json({ data: [{ id: "OLD-1", name: "Spring leads", objective: "OUTCOME_LEADS", effective_status: "PAUSED" }, { id: "OLD-2", name: "Summer leads", objective: "OUTCOME_LEADS", effective_status: "PAUSED" }, { id: "OLD-3", name: "Shop", objective: "OUTCOME_SALES", effective_status: "PAUSED" }] });
  }
  if (path.endsWith("/insights")) {
    return json({ data: [
      { campaign_id: "OLD-1", spend: "400.00", impressions: "40000", clicks: "500", actions: [{ action_type: "lead", value: "20" }] },
      { campaign_id: "OLD-2", spend: "300.00", impressions: "30000", clicks: "300", actions: [{ action_type: "lead", value: "10" }] },
      { campaign_id: "OLD-3", spend: "200.00", impressions: "20000", clicks: "200", actions: [{ action_type: "purchase", value: "4" }] },
    ] });
  }
  if (method === "POST" && path.endsWith("/campaigns")) return json({ id: "CAMP-G" });
  if (method === "POST" && path.endsWith("/adsets")) return json({ id: "ADSET-G" });
  if (method === "POST" && path.endsWith("/adimages")) return json({ images: { "image.png": { hash: "HASH-1" } } });
  if (method === "POST" && path.endsWith("/adcreatives")) return json({ id: "CREATIVE-G" });
  if (method === "POST" && path.endsWith("/ads")) return json({ id: "AD-G" });
  if (method === "POST") return json({ success: true });
  if (path.startsWith("/act_")) return json({ id: "act_g", currency: "USD", account_status: 1, funding_source_details: { type: 1, display_string: "Visa" } });
  return json({ data: [] });
};
const viaMeta = <T,>(fn: () => Promise<T>) => withGraphTransport({ fetch: fakeMeta, record: false, retryBaseMs: 1 }, fn);
const posted = (suffix: string) => {
  const a = [...asked].reverse().find((x) => x.method === "POST" && x.path.endsWith(suffix));
  return a ? (a.body ?? a.params) : null;
};

let passed = 0;
async function check(area: string, name: string, fn: () => Promise<void> | void) {
  await fn();
  passed++;
  console.log(`  ok  [${area}] ${name}`);
}

const plan = (patch: Partial<CampaignPlan> = {}): CampaignPlan => ({
  ...newPlan({ service: "meta", businessName: "Cool Air Tampa", website: "https://coolair.example", offering: "Same-day AC repair", targetAudience: null, differentiator: null, messageChannel: "MESSENGER", timeZone: "America/New_York", metaPercent: 100 }),
  promotes: "SERVICE",
  ...patch,
});

const advisor = (patch: Partial<AdvisorInput> = {}): AdvisorInput => ({
  goal: "LEADS", resultWord: "lead", reach: "local", breakEvenCents: null, history: [], comfortDailyCents: null, monthlyBudgetCents: null, maxDailyCents: null, meta: null, ...patch,
});

const PROMISES = /\bguarantee[ds]?\b(?! results aren't)|\bwill (?:get|bring|deliver|generate)\b|\bexpect \d/i;

const metrics = (m: Partial<PlatformMetrics>): PlatformMetrics => ({ ...EMPTY_METRICS, ...m });
const feedback = (patch: Partial<FeedbackInput> = {}): FeedbackInput => ({
  campaign: { id: "c1", name: "AC leads", objective: "LEADS", destinationType: "WEBSITE", live: true, dailyBudgetCents: 3000, liveSince: new Date(NOW.getTime() - 14 * DAY), radiusMiles: 15, website: true },
  metrics: metrics({ spendCents: 42000, impressions: 30000, reach: 15000, clicks: 450, leads: 9 }),
  recent: null,
  earlier: null,
  leads: { total: 9, good: 0, bad: 0 },
  pastCostPerResultCents: null,
  breakEvenCents: null,
  tracking: { needed: true, state: "firing" },
  landing: { ok: true, problem: null },
  missingFacts: [],
  complaint: "few_results",
  now: NOW,
  ...patch,
});

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");
  console.log("MOCKED tests — Meta is simulated in this script; nothing is sent to Meta, built, spent or messaged.\n");

  // ------------------------------------------------ no-experience customer
  await check("no experience", "the guided answers make a complete, launchable form with an end date and total", () => {
    let p = plan({ goal: "LEADS", ...defaultDestinationFor("LEADS", { website: "https://coolair.example", businessPhone: "(813) 555-0142", local: true, instantForms: false }) });
    assert.equal(p.destinationType, "PHONE_CALL", "a local business with a phone gets calls");
    assert.equal(p.destinationValue, "(813) 555-0142");
    p = { ...p, locationScope: "local", geoKey: "2421836", geoLabel: "Tampa, Florida", geoRadius: 15 };
    p = { ...p, ...applyBudgetOption(p, { id: "recommended", dailyCents: 2500, days: 14, why: "Two weeks gives Meta time to learn." }, NOW) };
    const spend = plannedSpend(p, NOW);
    assert.equal(spend.days, 14);
    assert.equal(spend.maxCents, 2500 * 14, "the total authorized spend is fixed");
    const form = new Map(planFormEntries({ ...p, adChoice: "later" }, { draftId: null, now: NOW }));
    assert.equal(form.get("objective"), "LEADS");
    assert.equal(form.get("geoKey"), "2421836");
    assert.equal(form.get("geoRadius"), "15");
    assert.ok(form.get("endLocal"), "the end date goes to the server");
    assert.equal(form.get("advantageAudience"), "on", "MAIRO finds customers; Meta widens within the place");
  });

  await check("no experience", "the launch summary explains the strategy in plain words and promises nothing", () => {
    const p = { ...plan({ goal: "LEADS", destinationType: "LEAD_FORM", locationScope: "cities", places: [{ kind: "city", key: "1", label: "Tampa", radius: 10 }, { kind: "city", key: "2", label: "Clearwater", radius: 10 }] as GeoTarget[] }), ...applyDuration(plan(), 7, NOW) };
    const text = strategyExplanation(p);
    assert.match(text, /Find Potential Customers/);
    assert.match(text, /Tampa \+ 10 mi, Clearwater \+ 10 mi/);
    assert.match(text, /asks you before raising the budget/);
    assert.match(text, /Results aren't guaranteed/);
    assert.doesNotMatch(text.replace("Results aren't guaranteed", ""), PROMISES);
    assert.doesNotMatch(text, /CPM|CTR|ROAS|optimization event|Advantage\+/, "no jargon");
  });

  // ------------------------------------------------ unsure budget
  await check("unsure budget", "with no data, options are labelled starting points: no reach, no results, a test suggested", () => {
    const a = adviseBudget(advisor());
    assert.deepEqual(a.options.map((o) => o.id), ["testing", "recommended", "growth"]);
    assert.ok(a.options[0].dailyCents < a.options[1].dailyCents && a.options[1].dailyCents < a.options[2].dailyCents);
    assert.deepEqual(a.options.map((o) => o.days), [7, 14, 30]);
    for (const o of a.options) {
      assert.equal(o.totalCents, o.dailyCents * o.days);
      assert.equal(o.results, null, "no results range without the business's own results");
      assert.equal(o.reach, null, "no reach without Meta's estimate");
      assert.doesNotMatch(o.why, PROMISES);
    }
    assert.equal(a.suggested, "testing");
    assert.match(a.basis.join(" "), /starting points .* not predictions/);
    assert.ok(a.missing.some((m) => /worth to you/.test(m)));
    assert.match(a.uncertainty, /None of these numbers is a promise/);
    assert.equal(a.explainer.length, 3, "explains before it offers");
  });

  await check("unsure budget", "the owner's break-even sizes the budget and is never presented as the cost", () => {
    const a = adviseBudget(advisor({ breakEvenCents: 4000 }));
    assert.equal(a.options[1].dailyCents, 4000, "about one lead a day at break-even");
    assert.match(a.basis[0], /isn't what a lead will cost/);
    assert.match(a.options[1].why, /If each lead cost what it's worth to you/);
    assert.equal(a.options[1].results, null);
    assert.equal(a.suggested, "recommended");
  });

  await check("unsure budget", "two or more past campaigns give a results range; one does not", () => {
    const two = adviseBudget(advisor({ history: [{ name: "A", spendCents: 40000, results: 20 }, { name: "B", spendCents: 30000, results: 10 }] }));
    const rec = two.options[1];
    assert.ok(rec.results, "a range from the spread of their own costs");
    // $20 and $30 per lead → total / 3000 .. total / 2000.
    assert.equal(rec.results!.low, Math.floor(rec.totalCents / 3000));
    assert.equal(rec.results!.high, Math.floor(rec.totalCents / 2000));
    assert.match(rec.results!.text, /if this one performs like they did\. It may not\./);
    const one = adviseBudget(advisor({ history: [{ name: "A", spendCents: 40000, results: 20 }] }));
    assert.equal(one.options[1].results, null);
    assert.ok(one.missing.some((m) => /only one past campaign/.test(m)));
    const thin = adviseBudget(advisor({ history: [{ name: "A", spendCents: 40000, results: 2 }, { name: "B", spendCents: 9000, results: 1 }] }));
    assert.equal(thin.options[1].results, null, "campaigns with under 5 results don't count");
  });

  await check("unsure budget", "it stays inside what the owner is comfortable with and the Automation limit", () => {
    const comfy = adviseBudget(advisor({ breakEvenCents: 9000, comfortDailyCents: 3000 }));
    assert.ok(comfy.options[1].dailyCents <= 3000);
    assert.ok(comfy.options[0].dailyCents <= 1500);
    assert.match(comfy.options[2].caution ?? "", /More than the \$30 a day you said/);
    const setup = adviseBudget(advisor({ monthlyBudgetCents: 90000 }));
    assert.match(setup.basis.join(" "), /monthly budget you gave at setup: \$900 a month, about \$30 a day/, "says where the figure came from");
    const capped = adviseBudget(advisor({ breakEvenCents: 50000, maxDailyCents: 6000 }));
    assert.ok(capped.options.every((o) => o.dailyCents <= 6000), "never past the Automation daily limit");
    const huge = adviseBudget(advisor({ breakEvenCents: 80000 }));
    assert.ok(huge.options[1].dailyCents <= 15000, "a safety ceiling when no comfort level was given");
  });

  await check("unsure budget", "Meta's own estimate is shown as Meta's, and only for the right optimization goal", () => {
    const curve = [{ spendCents: 1000, reach: 1400 }, { spendCents: 5000, reach: 5200 }];
    assert.equal(reachAt(curve, 3000), 3300);
    assert.equal(reachAt(curve, 90000), null, "no extrapolation past Meta's curve");
    const a = adviseBudget(advisor({ meta: { audienceLow: 180000, audienceHigh: 210000, curve } }));
    const t = a.options.find((o) => o.dailyCents >= 1000 && o.dailyCents <= 5000)!;
    assert.match(t.reach!.text, /Meta's estimate, not a promise/);
    assert.match(a.basis.join(" "), /180,000–210,000/);
    assert.deepEqual(readEstimate({ estimate_mau_lower_bound: 5, estimate_mau_upper_bound: 9, daily_outcomes_curve: [{ spend: 100, reach: 50 }] }, false)?.curve, [], "a curve for another goal is not used");
  });

  // ------------------------------------------------ local and nationwide
  await check("location", "each of the six choices becomes the right Meta geo field", () => {
    const base = plan();
    assert.deepEqual(metaTargeting(normalizeAudience({})).geo_locations, { countries: ["US"] }, "nationwide");
    const local = planGeo({ ...base, locationScope: "local", geoKey: "2421836", geoLabel: "Tampa", geoRadius: 15 });
    assert.equal(local.geoKey, "2421836");
    const cities: GeoTarget[] = [{ kind: "city", key: "2421836", label: "Tampa", radius: 15 }, { kind: "city", key: "2418956", label: "Clearwater", radius: 10 }];
    const zips: GeoTarget[] = [{ kind: "zip", key: "US:33101", label: "33101" }, { kind: "zip", key: "us:33139", label: "33139" }];
    const states: GeoTarget[] = [{ kind: "region", key: "3886", label: "Florida" }];
    const pin: GeoTarget[] = [{ kind: "point", latitude: 27.950575, longitude: -82.457178, radius: 12, label: "Our shop" }];
    const t = (scope: CampaignPlan["locationScope"], places: GeoTarget[]) => {
      const g = planGeo({ ...base, locationScope: scope, places });
      return metaTargeting(normalizeAudience({ geoKey: g.geoKey, geoLabel: g.geoLabel, geoRadius: g.geoRadius, places: g.places })).geo_locations as Record<string, unknown>;
    };
    assert.deepEqual(t("cities", cities), { cities: [{ key: "2421836", radius: 15, distance_unit: "mile" }, { key: "2418956", radius: 10, distance_unit: "mile" }] });
    assert.deepEqual(t("zips", zips), { zips: [{ key: "US:33101" }, { key: "US:33139" }] }, "ZIP keys as Meta keys them");
    assert.deepEqual(t("state", states), { regions: [{ key: "3886" }] });
    assert.deepEqual(t("custom", pin), { custom_locations: [{ latitude: 27.95058, longitude: -82.45718, radius: 12, distance_unit: "mile" }] });
    assert.deepEqual(t("nationwide", cities), { countries: ["US"] }, "switching to nationwide drops the places");
    assert.deepEqual(t("zips", [...cities, ...zips]), { zips: [{ key: "US:33101" }, { key: "US:33139" }] }, "only the chosen scope's places count");
    const one = planGeo({ ...base, locationScope: "cities", places: [cities[0]] });
    assert.equal(one.geoKey, "2421836", "one city is stored as before, so MAIRO's radius changes keep working");
    assert.equal(geoReach({ ...base, locationScope: "state", places: states }), "regional");
    assert.equal(describePlanGeo({ ...base, locationScope: "zips", places: zips }), "ZIP 33101, ZIP 33139");
  });

  await check("location", "bad or hostile places are dropped, not sent to Meta", () => {
    const junk = parsePlaces(JSON.stringify([{ kind: "city", key: "drop table", label: "x" }, { kind: "zip", key: "33101" }, { kind: "point", latitude: 200, longitude: 0, radius: 5 }, { kind: "region", key: "3886", label: "Florida" }, { kind: "region", key: "3886", label: "Florida again" }]));
    assert.deepEqual(junk, [{ kind: "region", key: "3886", label: "Florida" }]);
    assert.deepEqual(parsePlaces("not json"), []);
    const a = normalizeAudience({ places: [{ kind: "city", key: "1", label: "A", radius: 400 }] });
    assert.equal((a.places![0] as { radius: number }).radius, 50, "Meta's 50-mile ceiling");
  });

  await check("location", "housing, jobs and credit ads: no ZIP codes, circles of 15 miles or more", () => {
    const zips: GeoTarget[] = [{ kind: "zip", key: "US:33101", label: "33101" }];
    assert.ok(locationProblems({ ...plan(), locationScope: "zips", places: zips, specialAdCategory: "HOUSING" }).some((p) => /ZIP code targeting/.test(p)));
    const r = restrictForSpecialCategory(normalizeAudience({ places: [...zips, { kind: "point", latitude: 27.9, longitude: -82.4, radius: 5, label: "p" }] }));
    assert.deepEqual(r.places!.map((p) => p.kind), ["point"]);
    assert.equal((r.places![0] as { radius: number }).radius, 15);
    const ids = reviewFindings({ ...plan({ goal: "LEADS", destinationType: "LEAD_FORM", specialAdCategory: "HOUSING" }), locationScope: "zips", places: zips }, { metaConnected: true, pageChosen: true, funding: "funded", currency: "USD", metaPixelActive: false, hasApprovedCreative: true, landing: null }).map((f) => f.id);
    assert.ok(ids.includes("special-zip"), "the review blocks it before launch");
  });

  await check("location", "a home builder needs Meta's Housing category too (found by the AI comparison)", () => {
    assert.equal(specialCategoryFor("Home builder"), "HOUSING");
    assert.equal(specialCategoryFor("New homes"), "HOUSING");
    assert.equal(specialCategoryFor("Roofing"), null, "a trade isn't housing");
  });

  await check("location", "a local business sent nationwide is flagged; an empty list is blocked", () => {
    const facts = { metaConnected: true, pageChosen: true, funding: "funded" as const, currency: "USD", metaPixelActive: false, hasApprovedCreative: true, landing: null };
    const ids = (p: CampaignPlan) => reviewFindings(p, facts).map((f) => f.id);
    assert.ok(ids(plan({ goal: "LEADS", destinationType: "LEAD_FORM", locationScope: "nationwide" })).includes("local-nationwide"));
    assert.ok(ids(plan({ goal: "LEADS", destinationType: "LEAD_FORM", locationScope: "cities", places: [] })).includes("no-location"));
    assert.ok(!ids(plan({ goal: "SALES", destinationType: "WEBSITE", destinationValue: "https://shop.example", promotes: "PRODUCT", locationScope: "nationwide" })).includes("local-nationwide"), "a shop that ships can go nationwide");
  });

  // ------------------------------------------------ insufficient targeting info
  await check("missing info", "only what was said: no invented ages; vague age words become questions", () => {
    const r = interpretAudience({ text: "Busy moms in Tampa who want a clean house without the hassle", local: true });
    assert.equal(r.genders, 2);
    assert.equal(r.placeHint, "Tampa");
    assert.equal(r.ageMin, null, "'moms' is not an age");
    assert.deepEqual(r.followUps, []);
    const old = interpretAudience({ text: "retirees", local: true });
    assert.equal(old.ageMin, null);
    assert.deepEqual(old.followUps.map((f) => f.id), ["age", "place", "who"], "asks rather than assumes");
    const explicit = interpretAudience({ text: "women 30-55 within 20 miles of Austin, TX who need a reliable cleaner" });
    assert.deepEqual([explicit.ageMin, explicit.ageMax, explicit.radiusMiles, explicit.placeHint], [30, 55, 20, "Austin, TX"]);
  });

  await check("missing info", "Meta's policies: sensitive traits never targeted, income and homeowners only in the message", () => {
    const r = interpretAudience({ text: "Wealthy homeowners with diabetes, Christians, people in debt", local: false });
    assert.equal(r.policyNotes.length, 5, r.policyNotes.join(" | "));
    assert.ok(r.traits.every((t) => !/diabet|christian|debt/i.test(t)), "sensitive words never become traits");
    assert.ok(r.traits.includes("own their home"));
    const housing = interpretAudience({ text: "Women 25-40 looking for an apartment", specialAdCategory: "HOUSING" });
    assert.equal(housing.ageMin, null, "housing ads can't target age");
    assert.equal(housing.genders, null);
    assert.ok(housing.policyNotes.some((n) => /every adult and every gender/.test(n)));
  });

  await check("missing info", "the AI's reading can add words, never ages, genders, places or policy breaches", () => {
    const rules = interpretAudience({ text: "people who need AC repair", local: true });
    const s = settleReading({ ageMin: 35, genders: 1, placeHint: "Miami", angle: "Struggling with debt? Fix your AC", traits: ["want fast repairs"], summary: "Homeowners." } as never, rules);
    assert.equal(s.ageMin, null);
    assert.equal(s.genders, null);
    assert.equal(s.placeHint, null);
    assert.equal(s.angle, rules.angle, "a sensitive angle is refused");
    assert.ok(s.traits.includes("want fast repairs"));
    assert.equal(s.source, "ai");
  });

  await check("missing info", "using the reading: stated ages keep to them; otherwise MAIRO finds the customers", () => {
    const stated = applyReading(plan(), "women 30-55", interpretAudience({ text: "women 30-55" }));
    assert.equal(stated.audienceMode, "manual");
    assert.deepEqual([stated.ageMin, stated.ageMax, stated.genders], [30, 55, 2]);
    const open = applyReading(plan(), "people who need AC repair", interpretAudience({ text: "people who need AC repair" }));
    assert.equal(open.audienceMode, "ai");
    assert.equal(open.targetAudience, "people who need AC repair");
  });

  // ------------------------------------------------ underperforming campaigns
  await check("underperforming", "too early: says so, and asks to leave it running", () => {
    const r = investigate(feedback({ campaign: { ...feedback().campaign, liveSince: new Date(NOW.getTime() - 1 * DAY) }, metrics: metrics({ spendCents: 1500, impressions: 900, clicks: 4 }) }));
    assert.equal(r.tooEarly, true);
    assert.match(r.verdict, /too early to say/);
    assert.match(r.plan[0].text, /Leave the campaign running/);
    assert.equal(r.checks.find((c) => c.area === "creative")!.status, "unknown", "not enough views is said as unknown");
  });

  await check("underperforming", "live for days with nothing spent is 'not being shown', never 'too early'", () => {
    const r = investigate(feedback({ metrics: metrics({ spendCents: 0, impressions: 0 }) }));
    assert.equal(r.tooEarly, false);
    assert.equal(r.checks.find((c) => c.area === "duration")!.title, "It isn't being shown at all");
    assert.match(r.verdict, /it isn't being shown at all/);
    assert.match(r.plan[0].text, /review status/);
    const t = investigate(feedback({ tracking: { needed: true, state: "none" } }));
    assert.match(t.verdict, /reporting results to Meta/, "Meta keeps its capital");
  });

  await check("underperforming", "people scroll past: a creative problem, with the figures", () => {
    const r = investigate(feedback({ metrics: metrics({ spendCents: 42000, impressions: 60000, reach: 30000, clicks: 180, leads: 2 }) }));
    const c = r.checks.find((x) => x.area === "creative")!;
    assert.equal(c.status, "problem");
    assert.match(c.evidence[0], /0\.30% of people who saw it clicked/);
    assert.ok(r.plan.some((s) => /new version of the ad/.test(s.text) && s.needsApproval));
  });

  await check("underperforming", "missing business details are NOT blamed when the numbers don't point at the message", () => {
    const r = investigate(feedback({ missingFacts: ["offers", "usps"], metrics: metrics({ spendCents: 42000, impressions: 30000, reach: 15000, clicks: 450, leads: 14 }) }));
    const info = r.checks.find((x) => x.area === "information")!;
    assert.equal(info.status, "fine");
    assert.match(info.title, /not the cause here/);
    assert.doesNotMatch(r.verdict, /missing|business details/i);
    assert.ok(r.questions.some((q) => q.saveTo === "offers"), "still asks, to make future ads stronger");
  });

  await check("underperforming", "…and named as a possibility only when attention isn't turning into action AND facts are missing", () => {
    const r = investigate(feedback({ missingFacts: ["offers"], metrics: metrics({ spendCents: 42000, impressions: 30000, reach: 15000, clicks: 400, leads: 0 }) }));
    assert.equal(r.checks.find((x) => x.area === "offer")!.status, "possible");
    assert.equal(r.checks.find((x) => x.area === "information")!.status, "possible");
    assert.equal(r.checks.find((x) => x.area === "landing")!.status, "possible");
  });

  await check("underperforming", "a broken page, wrong-fit leads, rising competition and a small budget are each found from evidence", () => {
    const page = investigate(feedback({ landing: { ok: false, problem: "The page answered with an error (500)." } }));
    assert.equal(page.checks.find((x) => x.area === "landing")!.status, "problem");
    const fit = investigate(feedback({ complaint: "wrong_people", leads: { total: 10, good: 2, bad: 6 } }));
    assert.equal(fit.checks.find((x) => x.area === "audience")!.status, "problem");
    assert.equal(fit.questions[0].saveTo, "excludedCustomers");
    const comp = investigate(feedback({ recent: metrics({ spendCents: 21000, impressions: 10000 }), earlier: metrics({ spendCents: 14000, impressions: 10000 }) }));
    assert.equal(comp.checks.find((x) => x.area === "competition")!.status, "possible");
    assert.match(comp.checks.find((x) => x.area === "competition")!.evidence[0], /\+50%/);
    const small = investigate(feedback({ campaign: { ...feedback().campaign, dailyBudgetCents: 1000 }, metrics: metrics({ spendCents: 14000, impressions: 12000, reach: 8000, clicks: 160, leads: 3 }) }));
    assert.equal(small.checks.find((x) => x.area === "budget")!.status, "possible");
    assert.ok(small.plan.some((s) => /never raises it without your approval/.test(s.text)));
  });

  // ------------------------------------------------ missing conversion tracking
  await check("tracking", "a website campaign without a working pixel: the first thing to fix", () => {
    const r = investigate(feedback({ tracking: { needed: true, state: "none" } }));
    const t = r.checks.find((x) => x.area === "tracking")!;
    assert.equal(t.status, "problem");
    assert.match(t.evidence[0], /No Meta Pixel/);
    assert.equal(r.plan[0].href, "/dashboard/settings");
    const stopped = investigate(feedback({ tracking: { needed: true, state: "stopped" } }));
    assert.match(stopped.checks.find((x) => x.area === "tracking")!.title, /stopped reporting/);
    const form = investigate(feedback({ campaign: { ...feedback().campaign, destinationType: "LEAD_FORM", website: false }, tracking: { needed: false, state: "none" } }));
    assert.equal(form.checks.find((x) => x.area === "tracking")!.status, "fine", "an instant form needs no pixel");
  });

  // ------------------------------------------------ approval and duplicates
  await check("authorization", "places are part of what an approval covers; older campaigns' approvals still hold", () => {
    const terms: ApprovalTermsInput = { objective: "LEADS", budgetType: "DAILY", totalDailyBudgetCents: 2500, lifetimeBudgetCents: null, startDate: null, endDate: null, geoKey: null, geoRadius: null, ageMin: 18, ageMax: 65, genders: 0, destinationType: "LEAD_FORM", destinationUrl: null, destinationPhone: null, placements: [], specialAdCategory: null, advantageAudience: true, platformCampaigns: [{ platform: "META", dailyBudgetCents: 2500, lifetimeBudgetCents: null }] };
    assert.equal(approvalHash(terms), approvalHash({ ...terms, geoTargetsJson: null }), "no places, same fingerprint as before");
    const a = approvalHash({ ...terms, geoTargetsJson: JSON.stringify([{ kind: "zip", key: "US:33101", label: "33101" }]) });
    const b = approvalHash({ ...terms, geoTargetsJson: JSON.stringify([{ kind: "zip", key: "US:33139", label: "33139" }]) });
    assert.notEqual(a, b, "changing the ZIP codes after approval needs approval again");
  });

  await check("authorization", "the same campaign submitted again minutes later is a duplicate; a renamed or later one isn't", () => {
    const fp = { name: "AC leads — Dec", objective: "LEADS", totalDailyBudgetCents: 2500, destinationType: "LEAD_FORM", destinationUrl: "https://x/f/abc", destinationPhone: null };
    assert.ok(isDuplicateOf(fp, { ...fp, destinationUrl: "https://x/f/zzz", createdAt: new Date(NOW.getTime() - 5 * 60_000) }, NOW), "a hosted form's new address doesn't hide it");
    assert.ok(!isDuplicateOf({ ...fp, name: "AC leads — second" }, { ...fp, createdAt: new Date(NOW.getTime() - 5 * 60_000) }, NOW));
    assert.ok(!isDuplicateOf(fp, { ...fp, createdAt: new Date(NOW.getTime() - 60 * 60_000) }, NOW));
    assert.ok(!isDuplicateOf({ ...fp, totalDailyBudgetCents: 3000 }, { ...fp, createdAt: NOW }, NOW), "a budget change is a different campaign");
  });

  // ------------------------------------------------ with the database and the fake Meta
  try {
    for (const id of [ORG, OTHER]) {
      await db.organization.create({ data: { id, name: id === ORG ? "Cool Air Tampa" : "Other business", phone: "+18135550142", subscriptionTier: "PRO", subscriptionStatus: "active", hasPaid: true, currentPeriodEnd: new Date(Date.now() + 20 * DAY) } });
    }
    const owner = await db.user.create({ data: { email: `${TAG}@example.test`, name: "Owner", role: "CLIENT", organizationId: ORG } });
    await db.organizationMember.create({ data: { organizationId: ORG, userId: owner.id, role: "OWNER" } });
    await db.metaAdAccount.create({ data: { organizationId: ORG, metaAdAccountId: "act_g", pageId: "PAGE-G", pageName: "Cool Air", accessToken: encryptSecret("GUIDE-TOKEN") } });
    await db.onboardingIntake.create({ data: { organizationId: ORG, primaryGoal: "LEADS", monthlyBudgetCents: 90000 } });
    await db.creativeRequest.create({
      data: { organizationId: ORG, month: new Date().toISOString().slice(0, 7), type: "IMAGE", brief: "Test", status: "APPROVED", aiConcept: "**Headline:** AC fixed today\n\n**Primary text:** Same-day AC repair.\n\n**Call to action:** Learn more", images: { create: { version: 1, imageData: "data:image/png;base64,iVBORw0KGgo=", isFinal: true } } },
    });

    await check("budget + Meta (mocked)", "the advisor reads past results from the ad account and Meta's estimate for the audience", async () => {
      const a = await viaMeta(() => budgetAdviceFor(ORG, { ...plan({ goal: "LEADS", destinationType: "LEAD_FORM" }), locationScope: "zips", places: [{ kind: "zip", key: "US:33101", label: "33101" }] }));
      assert.match(a.basis[0], /30 leads for \$700 across 2 campaigns/, "only the two leads campaigns, not the shop");
      assert.ok(a.options[1].results, "two past campaigns → a range");
      const est = asked.find((x) => x.path.endsWith("/delivery_estimate"))!;
      assert.deepEqual(JSON.parse(est.params.get("targeting_spec")!).geo_locations, { zips: [{ key: "US:33101" }] }, "Meta is asked about the audience the owner chose");
      assert.equal(est.params.get("optimization_goal"), "LINK_CLICKS", "an instant-form goal can't be estimated without the form, so only the audience size is used");
      assert.ok(a.options.every((o) => o.reach === null), "no reach curve for a different goal");
      assert.match(a.basis.join(" "), /180,000–210,000/);
      assert.equal(historyFor("SALES", [{ id: "x", name: "s", goal: "SALES", state: "ended", startedAt: null, endedAt: null, metrics: metrics({ spendCents: 100, purchases: 2 }) }])[0].results, 2);
    });

    await check("invalid Meta config (mocked)", "a rejected token: the advisor still answers, without Meta's figures, and says so", async () => {
      metaDown = true;
      try {
        const est = await viaMeta(() => metaEstimateFor(ORG, { goal: "TRAFFIC", destinationType: "WEBSITE", geo: planGeo(plan()), ageMin: 18, ageMax: 65, genders: 0 }));
        assert.equal(est, null);
        const a = await viaMeta(() => budgetAdviceFor(ORG, plan({ goal: "TRAFFIC", destinationType: "WEBSITE" })));
        assert.equal(a.options.length, 3);
        assert.ok(a.options.every((o) => o.reach === null && o.results === null));
        assert.ok(a.missing.some((m) => /reach estimate wasn't available/.test(m)));
        const search = await viaMeta(() => searchPlaces(ORG, "Florida", "region"));
        assert.equal(search.ok, false);
        assert.match((search as { error: string }).error, /Meta couldn't look that up/);
      } finally {
        metaDown = false;
      }
    });

    await check("location + Meta (mocked)", "states and ZIP codes are searched as their own kind, in the US", async () => {
      const r = await viaMeta(() => searchPlaces(ORG, "Florida", "region"));
      assert.ok(r.ok && r.places[0].key === "3886");
      const q = [...asked].reverse().find((x) => x.path === "/search")!;
      assert.equal(q.params.get("location_types"), JSON.stringify(["region"]));
      assert.equal(q.params.get("country_code"), "US");
    });

    let built = "";
    await check("launch (mocked)", "several cities are stored, shown, approved and sent to Meta exactly as chosen", async () => {
      const places: GeoTarget[] = [{ kind: "city", key: "2421836", label: "Tampa", radius: 15 }, { kind: "city", key: "2418956", label: "Clearwater", radius: 10 }];
      const out = await viaMeta(() => createMairoCampaign({
        organizationId: ORG, name: `${TAG} guided`, objective: "TRAFFIC", totalDailyBudgetCents: 2500,
        allocations: [{ platform: "META", percent: 100, dailyBudgetCents: 2500 }],
        destination: { type: "WEBSITE", url: "https://coolair.example" },
        audience: { places },
      }));
      built = out.mairoCampaignId;
      assert.equal(out.results[0].launched, true, out.results[0].error ?? "");
      const targeting = JSON.parse(posted("/adsets")!.get("targeting")!);
      assert.deepEqual(targeting.geo_locations, { cities: [{ key: "2421836", radius: 15, distance_unit: "mile" }, { key: "2418956", radius: 10, distance_unit: "mile" }] });
      assert.equal(posted("/adsets")!.get("status"), "PAUSED", "built switched off");
      const row = await db.mairoCampaign.findUniqueOrThrow({ where: { id: built } });
      assert.equal(row.geoKey, null);
      assert.deepEqual(parsePlaces(row.geoTargetsJson), places);
      assert.equal(describeAudience(normalizeAudience(row)), "people aged 18+, Tampa + 15 mi, Clearwater + 10 mi");
    });

    await check("creation failure (mocked)", "Meta refusing the build leaves nothing live or charged, and the places kept for the retry", async () => {
      metaDown = true;
      try {
        const out = await viaMeta(() => createMairoCampaign({
          organizationId: ORG, name: `${TAG} failing`, objective: "TRAFFIC", totalDailyBudgetCents: 2500,
          allocations: [{ platform: "META", percent: 100, dailyBudgetCents: 2500 }],
          destination: { type: "WEBSITE", url: "https://coolair.example" },
          audience: { places: [{ kind: "zip", key: "US:33101", label: "33101" }] },
        }));
        assert.equal(out.results[0].launched, false);
        assert.ok(out.results[0].error);
        const row = await db.mairoCampaign.findUniqueOrThrow({ where: { id: out.mairoCampaignId }, include: { platformCampaigns: true } });
        assert.notEqual(row.status, "ACTIVE");
        assert.ok(row.platformCampaigns.every((p) => !p.externalCampaignId), "nothing exists on Meta, so the retry isn't a duplicate");
        assert.equal((parsePlaces(row.geoTargetsJson)[0] as { key: string }).key, "US:33101");
      } finally {
        metaDown = false;
      }
    });

    await check("learning (mocked)", "feedback answers land in this business's Brain and its next plan — never another business's", async () => {
      const { saved } = await saveFeedbackAnswers(ORG, "AC leads", "wrong_people", [
        { saveTo: "excludedCustomers", answer: "People outside Hillsborough County" },
        { saveTo: "offers", answer: "Free diagnostic with every repair" },
        { saveTo: "notAField", answer: "ignored" },
      ]);
      assert.deepEqual(saved.sort(), ["Customers you don't want", "Standing offers"].sort());
      const profile = (await loadBrain(ORG)).profile as unknown as Record<string, unknown>;
      assert.ok(String(profile.excludedCustomers).includes("Hillsborough"));
      await db.mairoLearning.create({ data: { organizationId: ORG, key: `${TAG}-l1`, category: "creative", statement: "Before-and-after photos have generated more enquiries than illustrations", detail: "", evidenceJson: "[]", confidence: "HIGH" } });
      const mine = await learnedFor(ORG);
      assert.match(mine ?? "", /Before-and-after photos/);
      assert.match(mine ?? "", /Feedback on “AC leads”: wrong people/);
      assert.equal(await learnedFor(OTHER), null, "each business is isolated");
      const facts = strategyFacts({ businessName: "x", industry: null, goal: "LEADS", monthlyBudgetCents: 30000, destination: null, website: null, targetAudience: null, brandVoice: null, competitors: null, notes: null, offering: null, offer: null, location: null, brainBrief: null, siteIssues: [], purchaseTracking: false, learned: mine });
      assert.match(facts, /Before-and-after photos[\s\S]*observations, not proof of cause/);
    });

    void built;
  } finally {
    await db.user.deleteMany({ where: { email: `${TAG}@example.test` } });
    await db.organization.deleteMany({ where: { id: { in: [ORG, OTHER] } } });
  }
  console.log(`\nCampaign guide: ${passed} checks passed. MOCKED — simulated Meta only; nothing was sent to Meta, built, spent or messaged.`);
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
