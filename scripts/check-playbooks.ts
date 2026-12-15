// Industry playbooks and the owner's setup economics: the parts of a plan that
// must differ by kind of business, and the break-even MAIRO judges ads against.
// Pure — no database, no network, no AI key.
//
//   npx tsx scripts/check-playbooks.ts

import assert from "node:assert/strict";
import { classifyNiche } from "../src/lib/tracking/niches";
import { playbookFor, specialCategoryFor } from "../src/lib/strategy/playbooks";
import { generateStrategy, plainStrategy, withEconomics, withMeasurableDestination, economicsLine, type StrategyInput } from "../src/lib/ai/strategy";
import { strategySchema } from "../src/lib/strategy/plan-logic";
import { campaignPlanFromStrategy } from "../src/lib/strategy/campaign";
import { reviewFindings, type ReviewFacts } from "../src/lib/campaigns/review-rules";
import { startEconomics } from "../src/lib/onboarding/start-economics";

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ok  ${name}`);
}

const input = (industry: string, offering: string, goal: StrategyInput["goal"] = "LEADS"): StrategyInput => ({
  businessName: "Test Co",
  industry,
  goal,
  monthlyBudgetCents: 150000,
  destination: null,
  website: "https://test.example",
  targetAudience: null,
  brandVoice: null,
  competitors: null,
  notes: null,
  offering,
  offer: null,
  location: "Miami, FL",
  brainBrief: null,
  siteIssues: [],
  purchaseTracking: false,
});

check("each kind of business lands in its own niche", () => {
  const cases: [string, string][] = [
    ["Junk removal", "home_services"],
    ["HVAC", "home_services"],
    ["Roofing", "home_services"],
    ["Landscaping", "home_services"],
    ["Med spa", "beauty"],
    ["Real estate agency", "real_estate"],
    ["Clothing", "ecommerce"],
    ["home_services", "home_services"],
  ];
  for (const [text, id] of cases) assert.equal(classifyNiche(text)?.id ?? null, id, text);
});

check("real estate must declare Meta's housing category; others don't", () => {
  assert.equal(specialCategoryFor("Real estate agency"), "HOUSING");
  for (const i of ["Junk removal", "Med spa", "Clothing", "HVAC"]) assert.equal(specialCategoryFor(i), null, i);
  assert.equal(specialCategoryFor(null), null);
});

check("plans differ by industry: ages, creative direction and hooks", () => {
  const junk = plainStrategy(input("Junk removal", "Junk removal and hauling"));
  const spa = plainStrategy(input("Med spa", "Botox and fillers"));
  const shop = plainStrategy(input("Clothing", "Streetwear", "SALES"));
  for (const p of [junk, spa, shop]) assert.equal(strategySchema.safeParse(p).success, true);
  assert.equal(junk.audience.ageMin, playbookFor("Junk removal")!.ageMin);
  assert.equal(spa.audience.ageMin, playbookFor("Med spa")!.ageMin);
  assert.notEqual(junk.creativeStrategy, spa.creativeStrategy);
  assert.notDeepEqual(junk.hooks, spa.hooks);
  assert.match(spa.creativeStrategy, /result|before/i);
  assert.notEqual(shop.creativeStrategy, junk.creativeStrategy);
});

check("playbook hooks claim nothing the owner didn't say, and name the place once", () => {
  const f = { businessName: "Test Co", offering: "Junk removal in Miami: furniture removal", location: "Miami, Florida", offer: null };
  for (const industry of ["Junk removal", "Med spa", "Real estate agency", "Clothing", "Dentist"]) {
    for (const h of playbookFor(industry, industry === "Clothing" ? "SALES" : "LEADS")!.hooks(f)) {
      assert.ok(!/made to last|qualified|certified|guarantee|best|#1|minutes|free|cheapest/i.test(h), `${industry}: ${h}`);
      assert.ok(!/Miami.*Miami/.test(h), `${industry}: place twice: ${h}`);
    }
  }
});

check("an unknown industry still gets a valid general plan", () => {
  const p = plainStrategy(input("Underwater basket weaving", "Baskets"));
  assert.equal(strategySchema.safeParse(p).success, true);
});

check("a real estate plan becomes a Housing draft with an open audience", () => {
  const plan = plainStrategy(input("Real estate agency", "Homes for sale in Miami"));
  const org = { name: "Test Realty", website: "https://realty.example", phone: null, defaultMessageChannel: "MESSENGER" as const, industry: "Real estate agency" };
  const draft = campaignPlanFromStrategy(plan, org, { differentiator: null });
  assert.equal(draft.specialAdCategory, "HOUSING");
  assert.equal(draft.ageMin, 18);
  assert.equal(draft.ageMax, 65);
  const other = campaignPlanFromStrategy(plainStrategy(input("Junk removal", "Junk removal")), { ...org, industry: "Junk removal" }, { differentiator: null });
  assert.equal(other.specialAdCategory, null);

});

const facts: ReviewFacts = { metaConnected: true, pageChosen: true, funding: "funded", currency: "USD", metaPixelActive: true, hasApprovedCreative: true, landing: null };

check("review blocks a real estate ad that skips the housing category", () => {
  const plan = plainStrategy(input("Real estate agency", "Homes for sale"));
  const org = { name: "R", website: "https://r.example", phone: null, defaultMessageChannel: "MESSENGER" as const, industry: null };
  const undeclared = campaignPlanFromStrategy(plan, org, { differentiator: null });
  const ids = reviewFindings(undeclared, { ...facts, industry: "Real estate agency" }).map((f) => f.id);
  assert.ok(ids.includes("special-category-missing"));
  const declared = { ...undeclared, specialAdCategory: "HOUSING" as const };
  assert.ok(!reviewFindings(declared, { ...facts, industry: "Real estate agency" }).some((f) => f.id === "special-category-missing"));
});

check("review warns a med spa about Meta's cosmetic rules", () => {
  const plan = campaignPlanFromStrategy(plainStrategy(input("Med spa", "Botox")), { name: "S", website: "https://s.example", phone: null, defaultMessageChannel: "MESSENGER", industry: "Med spa" }, { differentiator: null });
  const f = reviewFindings(plan, { ...facts, industry: "Med spa" }).find((x) => x.id === "industry-policy");
  assert.ok(f);
  assert.equal(f.severity, "recommendation");
  assert.ok(!reviewFindings(plan, { ...facts, industry: "Junk removal" }).some((x) => x.id === "industry-policy"));
});

check("setup answers become a break-even cost per lead (the owner's arithmetic)", () => {
  // $400 job, 60% margin → $240 per job; 3 of 10 enquiries buy → $72 per lead.
  const e = startEconomics({ basis: "lead", value: 400, marginPct: 60, customersPerTen: 3 });
  assert.ok(e && e.basis === "lead");
  assert.equal(e.contributionPerJob, 240);
  assert.equal(e.leadToSale, 0.3);
  assert.equal(e.breakEvenCpl, 72);
  assert.equal(e.tool, "setup-answers");
});

check("missing or impossible answers give no economics, never a guess", () => {
  assert.equal(startEconomics({ basis: "lead", value: 400, marginPct: 60, customersPerTen: null }), null);
  assert.equal(startEconomics({ basis: "lead", value: null, marginPct: 60, customersPerTen: 3 }), null);
  assert.equal(startEconomics({ basis: "lead", value: 400, marginPct: 140, customersPerTen: 3 }), null);
  assert.equal(startEconomics({ basis: "lead", value: 400, marginPct: 60, customersPerTen: 11 }), null);
  assert.ok(startEconomics({ basis: "sale", value: 60, marginPct: 50, customersPerTen: null }));
  // "About 1 in 20" for a slow-closing business: $9,000 × 70% × 5% = $315 a lead.
  const slow = startEconomics({ basis: "lead", value: 9000, marginPct: 70, customersPerTen: 0.5 });
  assert.ok(slow && slow.basis === "lead");
  assert.equal(slow.breakEvenCpl, 315);
});

check("the plan explains the budget against the owner's break-even", () => {
  const economics = startEconomics({ basis: "lead", value: 400, marginPct: 60, customersPerTen: 3 });
  const i = { ...input("Junk removal", "Junk removal"), economics };
  const line = economicsLine(i);
  assert.ok(line);
  assert.match(line, /\$72/);
  const plan = withEconomics(plainStrategy(i), i);
  assert.match(plan.budgetWhy, /\$72/);
  assert.ok(plan.budgetWhy.length <= 400);
  assert.equal(strategySchema.safeParse(plan).success, true);
  assert.equal(economicsLine({ economics: null, monthlyBudgetCents: 150000 }), null);
});

check("a website lead campaign without tracking becomes a form — Meta can't see website enquiries", () => {
  const web = { ...plainStrategy({ ...input("Med spa", "Botox"), destination: "WEBSITE" }), campaignType: "LEADS_WEBSITE" as const };
  const untracked = withMeasurableDestination(web, { purchaseTracking: false });
  assert.equal(untracked.campaignType, "LEAD_FORM");
  assert.match(untracked.campaignTypeWhy, /doesn't report enquiries to Meta/);
  assert.equal(strategySchema.safeParse(untracked).success, true);
  assert.equal(withMeasurableDestination(web, { purchaseTracking: true }).campaignType, "LEADS_WEBSITE", "with tracking the website stays");
  const shop = { ...web, campaignType: "SALES_WEBSITE" as const };
  assert.equal(withMeasurableDestination(shop, { purchaseTracking: false }).campaignType, "SALES_WEBSITE", "a shop's sales have no form to switch to");
});

void (async () => {
  const prev = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  const r = await generateStrategy({ ...input("Med spa", "Botox"), destination: "WEBSITE", purchaseTracking: false });
  if (prev !== undefined) process.env.ANTHROPIC_API_KEY = prev;
  assert.equal(r.plan.campaignType, "LEAD_FORM", "the strategy MAIRO writes applies it");
  passed++;
  console.log("  ok  the written strategy plans the form for an untracked website");
  console.log(`\n${passed} playbook and economics checks passed.`);
})().catch((e) => { console.error(e); process.exit(1); });

