// Call ads: a leads campaign whose button phones the business is built the way
// Meta documents it (OUTCOME_LEADS, ad set PHONE_CALL optimized for
// QUALITY_CALL, the Page as promoted object, CALL_NOW with a tel: link), its
// calls are its results, and Meta's limits are checked before launch.
//
//   npm run check:call-ads        (local database; Meta is stubbed)

import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { withGraphTransport } from "../src/lib/meta/client";
import { encryptSecret } from "../src/lib/crypto/secret-box";
import { metaCampaignBody } from "../src/lib/meta/campaigns";
import { metaAdSetBody } from "../src/lib/ad-platforms/meta/adapter";
import { featuresForCampaign } from "../src/lib/meta-intelligence/capabilities";
import { createMairoCampaign } from "../src/lib/campaigns/launch";
import { gatherDecisionInput } from "../src/lib/decisions/gather";
import { decide } from "../src/lib/decisions/rules";
import { resultWord, resultsFor } from "../src/lib/protection/rules";
import { aggregate } from "../src/lib/budget/optimizer";
import { EMPTY_METRICS } from "../src/lib/ad-platforms/types";
import { reviewFindings } from "../src/lib/campaigns/review-rules";
import { newPlan } from "../src/lib/campaigns/plan";

const TAG = `callads-${Date.now()}`;
const ORG = `${TAG}-org`;
const DAY = 86_400_000;

type Asked = { method: string; path: string; params: URLSearchParams; body: URLSearchParams | null };
const asked: Asked[] = [];
// Calls per ad per day; the second ad gets taps but no calls.
let callsPerDay: Record<string, number> = { "AD-CALL": 1, "AD-CALL-2": 0 };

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
  if (path.endsWith("/insights")) {
    const range = JSON.parse(url.searchParams.get("time_range") ?? "null");
    const days = range ? Math.round((Date.parse(range.until) - Date.parse(range.since)) / DAY) + 1 : 7;
    const row = (ad: string) => {
      const calls = Math.round(callsPerDay[ad] * days);
      // As Meta does: no call action at all when there were no calls.
      return { spend: (25 * days).toFixed(2), impressions: String(1500 * days), reach: String(1000 * days), clicks: String(20 * days), ctr: "1.33", ...(calls ? { actions: [{ action_type: "click_to_call_native_call_placed", value: String(calls) }] } : {}) };
    };
    if (url.searchParams.get("level") === "ad") return json({ data: Object.keys(callsPerDay).map((ad) => ({ ...row(ad), ad_id: ad })) });
    const total = Object.keys(callsPerDay).reduce((n, ad) => n + Math.round(callsPerDay[ad] * days), 0);
    return json({ data: [{ spend: (50 * days).toFixed(2), impressions: String(3000 * days), reach: String(2000 * days), clicks: String(40 * days), ctr: "1.33", campaign_id: "CAMP-CALL", ...(total ? { actions: [{ action_type: "click_to_call_native_call_placed", value: String(total) }] } : {}) }] });
  }
  if (method === "POST" && path.endsWith("/campaigns")) return json({ id: "CAMP-CALL" });
  if (method === "POST" && path.endsWith("/adsets")) return json({ id: "ADSET-CALL" });
  if (method === "POST" && path.endsWith("/adimages")) return json({ images: { "image.png": { hash: "HASH-1" } } });
  if (method === "POST" && path.endsWith("/adcreatives")) return json({ id: "CREATIVE-CALL" });
  if (method === "POST" && path.endsWith("/ads")) return json({ id: "AD-CALL" });
  if (method === "POST") return json({ success: true });
  if (path.startsWith("/act_")) return json({ id: "act_1", currency: "USD", account_status: 1, funding_source_details: { type: 1, display_string: "Visa" } });
  return json({ data: [] });
};
const viaMeta = <T,>(fn: () => Promise<T>) => withGraphTransport({ fetch: fakeMeta, record: false, retryBaseMs: 1 }, fn);
const posted = (suffix: string) => {
  const a = [...asked].reverse().find((x) => x.method === "POST" && x.path.endsWith(suffix));
  return a ? (a.body ?? a.params) : null;
};

let passed = 0;
async function check(name: string, fn: () => Promise<void> | void) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");

  await check("a call ad is a leads campaign, pixel or not — it used to be traffic", () => {
    for (const hasConversionTracking of [true, false]) {
      assert.equal(metaCampaignBody({ name: "x", goal: "LEADS", dailyBudgetCents: 1000, hasConversionTracking, usesCalls: true }).objective, "OUTCOME_LEADS");
    }
    assert.equal(metaCampaignBody({ name: "x", goal: "LEADS", dailyBudgetCents: 1000, hasConversionTracking: false }).objective, "OUTCOME_TRAFFIC", "a website lead ad without a pixel still degrades");
  });

  await check("its ad set optimizes for calls on PHONE_CALL and names the Page, never the pixel", () => {
    const body = metaAdSetBody({ name: "s", externalCampaignId: "c1", goal: "LEADS", dailyBudgetCents: 1000, campaignOwnsBudget: true, destination: { type: "PHONE_CALL", phone: "+13055550100" }, pageId: "pg1", conversion: { pixelId: "p1", event: "Lead" } } as never);
    assert.equal(body.optimization_goal, "QUALITY_CALL");
    assert.equal(body.destination_type, "PHONE_CALL");
    assert.equal(body.billing_event, "IMPRESSIONS");
    assert.deepEqual(JSON.parse(String(body.promoted_object)), { page_id: "pg1" });
  });

  await check("the campaign records the call features it's built with", () => {
    const f = featuresForCampaign({ goal: "LEADS", hasConversionTracking: false, instantForm: false, destination: "PHONE_CALL", placements: [], advantageAudience: false, specialAdCategory: false });
    assert.ok(f.includes("objective.outcome_leads") && f.includes("optimization.quality_call") && f.includes("destination.phone_call"), f.join(", "));
  });

  await check("a lead campaign's results include the calls Meta counted", () => {
    assert.equal(resultsFor("LEADS", { ...EMPTY_METRICS, spendCents: 5000, leads: null, conversions: null, calls: 4 }), 4);
    assert.equal(resultsFor("LEADS", { ...EMPTY_METRICS, spendCents: 5000, leads: 2, calls: 4 }), 2, "Meta's lead count still comes first elsewhere");
  });

  await check("reports add up calls, and call ads are worded as calls", () => {
    const total = aggregate([{ ...EMPTY_METRICS, spendCents: 2500, calls: 2 }, { ...EMPTY_METRICS, spendCents: 2500, calls: 3 }]);
    assert.equal(total.calls, 5, "the weekly and monthly totals carry the calls");
    assert.equal(resultsFor("LEADS", total), 5);
    assert.equal(resultWord("LEADS", "PHONE_CALL"), "call");
    assert.equal(resultWord("LEADS", "LEAD_FORM"), "lead");
  });

  await check("the review blocks a number from another country (Meta's call-ad rule)", () => {
    const base = newPlan({ service: "meta", businessName: "X", website: null, offering: "AC repair", targetAudience: null, differentiator: null, messageChannel: "MESSENGER", timeZone: "", metaPercent: 100 });
    const facts = { metaConnected: true, pageChosen: true, funding: "funded" as const, currency: "USD", metaPixelActive: false, hasApprovedCreative: true, landing: null };
    const ids = (phone: string) => reviewFindings({ ...base, goal: "LEADS", destinationType: "PHONE_CALL", destinationValue: phone }, facts).map((f) => f.id);
    assert.ok(ids("+44 20 7946 0958").includes("call-country"));
    assert.ok(!ids("(813) 555-0142").includes("call-country"));
  });

  const now = new Date();
  try {
    await db.organization.create({ data: { id: ORG, name: "Call test", phone: "+18135550142", subscriptionTier: "PRO", subscriptionStatus: "active", hasPaid: true, currentPeriodEnd: new Date(now.getTime() + 20 * DAY) } });
    const owner = await db.user.create({ data: { email: `${TAG}@example.test`, name: "Owner", role: "CLIENT", organizationId: ORG } });
    await db.organizationMember.create({ data: { organizationId: ORG, userId: owner.id, role: "OWNER" } });
    await db.metaAdAccount.create({ data: { organizationId: ORG, metaAdAccountId: "act_1", pageId: "PAGE-1", pageName: "Call test", accessToken: encryptSecret("CALL-TOKEN") } });
    await db.creativeRequest.create({
      data: { organizationId: ORG, month: now.toISOString().slice(0, 7), type: "IMAGE", brief: "Test", status: "APPROVED", aiConcept: "**Headline:** AC fixed today\n\n**Primary text:** Same-day AC repair.\n\n**Call to action:** Call now", images: { create: { version: 1, imageData: "data:image/png;base64,iVBORw0KGgo=", isFinal: true } } },
    });

    let campaignId = "";
    await check("built through MAIRO's launch, a call campaign goes to Meta as Meta documents it", async () => {
      const out = await viaMeta(() =>
        createMairoCampaign({
          organizationId: ORG,
          name: "Call campaign",
          objective: "LEADS",
          totalDailyBudgetCents: 5000,
          allocations: [{ platform: "META", percent: 100, dailyBudgetCents: 5000 }],
          destination: { type: "PHONE_CALL", phone: "+18135550142" },
          audience: { geoKey: "2421836", geoLabel: "Tampa", geoRadius: 30, ageMin: 28, ageMax: 65 },
        }),
      );
      campaignId = out.mairoCampaignId;
      const r = out.results[0];
      assert.equal(r.launched, true, r.error ?? "");
      assert.equal(r.blocker ?? null, null, r.blocker ?? "");
      assert.equal(posted("/campaigns")?.get("objective"), "OUTCOME_LEADS");
      const adset = posted("/adsets")!;
      assert.equal(adset.get("optimization_goal"), "QUALITY_CALL");
      assert.equal(adset.get("destination_type"), "PHONE_CALL");
      assert.equal(JSON.parse(adset.get("promoted_object") ?? "{}").page_id, "PAGE-1");
      assert.equal(adset.get("status"), "PAUSED");
      const targeting = JSON.parse(adset.get("targeting") ?? "{}");
      assert.ok(targeting.age_min >= 18, "Meta: call ads reach adults only");
      const story = JSON.parse(posted("/adcreatives")?.get("object_story_spec") ?? "{}");
      const cta = story.link_data?.call_to_action ?? story.video_data?.call_to_action;
      assert.equal(cta?.type, "CALL_NOW");
      assert.equal(cta?.value?.link, "tel:+18135550142");
    });

    await check("the daily review judges it on calls — an ad with taps and no calls has zero, not unknown", async () => {
      await db.mairoCampaign.update({ where: { id: campaignId }, data: { status: "ACTIVE", createdAt: new Date(now.getTime() - 20 * DAY), ads: { create: [{ position: 0, kind: "IMAGE", headline: "A" }, { position: 1, kind: "IMAGE", headline: "B" }] } } });
      await db.platformCampaign.updateMany({ where: { mairoCampaignId: campaignId }, data: { status: "ACTIVE", externalAdId: "AD-CALL", extraExternalAdIds: ["AD-CALL-2"] } });
      const input = await viaMeta(() => gatherDecisionInput(ORG, now));
      const c = input.campaigns.find((x) => x.mairoCampaignId === campaignId)!;
      assert.equal(c.week?.leads, 7, "a week of calls");
      assert.equal(c.ads.find((a) => a.externalAdId === "AD-CALL-2")?.week?.leads, 0);
      const pause = decide(input).decisions.find((d) => d.kind === "pause-ad");
      assert.ok(pause, "the ad that brings no calls is switched off");
      assert.match(pause!.title, /Creative #2/);
      assert.match(pause!.title, /without a call/, "worded as calls");
    });

    await check("when the calls stop, the alert is about the phone, not a form", async () => {
      callsPerDay = { "AD-CALL": 0, "AD-CALL-2": 0 };
      const input = await viaMeta(() => gatherDecisionInput(ORG, now));
      const c = input.campaigns.find((x) => x.mairoCampaignId === campaignId)!;
      // The three weeks before were calling; this week none.
      c.baseline = { ...EMPTY_METRICS, spendCents: 105000, clicks: 840, leads: 21, calls: 21 };
      const stopped = decide(input).decisions.find((d) => d.kind === "results-stopped");
      assert.ok(stopped?.urgent);
      assert.match(stopped!.recommendation, /Ring the number on your ad/);
      assert.doesNotMatch(stopped!.recommendation, /form/);
    });
  } finally {
    await db.user.deleteMany({ where: { email: `${TAG}@example.test` } });
    await db.organization.deleteMany({ where: { id: ORG } });
  }
  console.log(`\nCall ads: ${passed} checks passed. Simulated Meta only — nothing sent to Meta, built or spent.`);
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
