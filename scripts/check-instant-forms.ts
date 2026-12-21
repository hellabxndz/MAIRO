// Lead campaigns on Meta's own instant form: the permissions are asked for
// only by those who choose it, the builder sends the choice, the campaign is
// built as a lead ad on the form (not a link ad), Meta's lead-ads terms are
// explained, and the leads come into MAIRO tied to their campaign.
//
//   npm run check:instant-forms        (local database; Meta is stubbed)

import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { withGraphTransport } from "../src/lib/meta/client";
import { encryptSecret } from "../src/lib/crypto/secret-box";
import { buildMetaAuthUrl, LEAD_FORMS_SCOPES } from "../src/lib/meta/oauth";
import { accessFrom, instantFormAccess } from "../src/lib/leads/instant-access";
import { leadTermsProblem, pushFormToMeta, syncMetaLeads } from "../src/lib/leads/meta-form";
import { createMairoCampaign } from "../src/lib/campaigns/launch";
import { planFormEntries } from "../src/lib/campaigns/plan-form";
import { newPlan } from "../src/lib/campaigns/plan";
import { campaignPlanFromStrategy } from "../src/lib/strategy/campaign";
import { plainStrategy } from "../src/lib/ai/strategy";
import { resultsFor } from "../src/lib/protection/rules";
import { gatherDecisionInput } from "../src/lib/decisions/gather";
import { EMPTY_METRICS } from "../src/lib/ad-platforms/types";

const TAG = `instant-${Date.now()}`;
const ORG = `${TAG}-org`;
const DAY = 86_400_000;

type Asked = { method: string; path: string; params: URLSearchParams; body: URLSearchParams | null };
const asked: Asked[] = [];
let granted = ["ads_management", "pages_show_list", "pages_read_engagement", "business_management"];
let termsAccepted = true;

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
  if (path === "/me/permissions") return json({ data: granted.map((permission) => ({ permission, status: "granted" })) });
  if (method === "GET" && path === "/PAGE-1") return json({ id: "PAGE-1", access_token: "PAGE-TOKEN" });
  if (method === "POST" && path === "/PAGE-1/leadgen_forms") {
    if (!granted.includes("pages_manage_ads")) return json({ error: { message: "(#200) Requires pages_manage_ads permission to manage the object", type: "OAuthException", code: 200 } }, 403);
    if (!termsAccepted) return json({ error: { message: "User must accept the Lead Ads Terms of Service before creating lead forms.", type: "OAuthException", code: 100 } }, 400);
    return json({ id: "FORM-1" });
  }
  if (method === "GET" && path === "/FORM-1/leads") {
    return json({ data: [
      { id: "L-1", created_time: new Date().toISOString(), campaign_id: "CAMP-IF", field_data: [{ name: "full_name", values: ["Sam Rivera"] }, { name: "phone_number", values: ["+13055550199"] }] },
      { id: "L-2", created_time: new Date().toISOString(), campaign_id: "SOMEONE-ELSES", field_data: [{ name: "full_name", values: ["Alex Kim"] }] },
    ] });
  }
  if (path.endsWith("/insights")) {
    // A week of delivery: one ad brought leads, the other none — and, as Meta
    // does, the row with no leads carries no lead action at all.
    const base = { spend: "175.00", impressions: "9000", reach: "6000", clicks: "120", ctr: "1.33" };
    if (url.searchParams.get("level") === "ad") return json({ data: [{ ...base, ad_id: "AD-IF", actions: [{ action_type: "lead", value: "4" }] }, { ...base, ad_id: "AD-IF-2" }] });
    return json({ data: [{ ...base, campaign_id: "CAMP-IF" }] });
  }
  if (method === "POST" && path.endsWith("/campaigns")) return json({ id: "CAMP-IF" });
  if (method === "POST" && path.endsWith("/adsets")) return json({ id: "ADSET-IF" });
  if (method === "POST" && path.endsWith("/adimages")) return json({ images: { "image.png": { hash: "HASH-1" } } });
  if (method === "POST" && path.endsWith("/adcreatives")) return json({ id: "CREATIVE-IF" });
  if (method === "POST" && path.endsWith("/ads")) return json({ id: "AD-IF" });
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
  process.env.META_APP_ID ??= "123456";

  await check("the everyday login doesn't ask for instant-form permissions; choosing instant forms does", () => {
    const scopeOf = (u: string) => new URL(u).searchParams.get("scope")!.split(",");
    const everyday = scopeOf(buildMetaAuthUrl("s", { origin: "https://www.mairo.io" }));
    for (const s of LEAD_FORMS_SCOPES) assert.ok(!everyday.includes(s), `${s} not in the everyday login`);
    const forms = scopeOf(buildMetaAuthUrl("s", { origin: "https://www.mairo.io", extraScopes: LEAD_FORMS_SCOPES }));
    for (const s of [...LEAD_FORMS_SCOPES, "ads_management"]) assert.ok(forms.includes(s), `${s} asked for`);
    const junk = scopeOf(buildMetaAuthUrl("s", { origin: "https://www.mairo.io", extraScopes: ["publish_to_groups"] }));
    assert.ok(!junk.includes("publish_to_groups"), "only MAIRO's own extra scopes");
  });

  await check("instant forms are ready only with a Page and every permission", () => {
    assert.deepEqual(accessFrom(new Set(LEAD_FORMS_SCOPES), true), { state: "ready" });
    assert.deepEqual(accessFrom(new Set(["pages_manage_ads"]), true), { state: "needs_permission", missing: ["leads_retrieval", "pages_manage_metadata"] });
    assert.deepEqual(accessFrom(new Set(LEAD_FORMS_SCOPES), false), { state: "no_page" });
    assert.deepEqual(accessFrom(null, true), { state: "unknown" });
  });

  await check("the builder sends the form choice, and an approved plan's draft can start on the instant form", () => {
    const base = newPlan({ service: "meta", businessName: "X", website: null, offering: "Junk removal", targetAudience: null, differentiator: null, messageChannel: "MESSENGER", timeZone: "", metaPercent: 100 });
    assert.equal(base.leadFormDelivery, "HOSTED_PAGE", "the hosted page unless instant forms are allowed");
    const entries = (p: typeof base) => new Map(planFormEntries(p, { draftId: null }));
    assert.equal(entries({ ...base, goal: "LEADS", destinationType: "LEAD_FORM", leadFormDelivery: "META_NATIVE" }).get("leadFormDelivery"), "META_NATIVE");
    assert.equal(entries({ ...base, goal: "LEADS", destinationType: "PHONE_CALL", destinationValue: "+13055550100" }).get("leadFormDelivery"), undefined);
    const strategy = plainStrategy({ businessName: "X", industry: "Junk removal", goal: "LEADS", monthlyBudgetCents: 150000, destination: "LEAD_FORM", website: null, targetAudience: null, brandVoice: null, competitors: null, notes: null, offering: "Junk removal", offer: null, location: "Miami, FL", brainBrief: null, siteIssues: [], purchaseTracking: false });
    const draft = campaignPlanFromStrategy(strategy, { name: "X", website: null, phone: null, defaultMessageChannel: "MESSENGER" }, { differentiator: null, leadFormDelivery: "META_NATIVE" });
    assert.equal(draft.leadFormDelivery, "META_NATIVE");
  });

  await check("Meta's lead-ads terms are explained with the page to accept them on", () => {
    const err = Object.assign(new Error("Graph error"), { body: { error: { message: "User must accept the Lead Ads Terms of Service", code: 100 } } });
    assert.match(leadTermsProblem(err, "PAGE-1") ?? "", /leadgen\/tos\?page_id=PAGE-1/);
    assert.equal(leadTermsProblem(new Error("Invalid parameter"), "PAGE-1"), null);
  });

  const now = new Date();
  try {
    await db.organization.create({ data: { id: ORG, name: "Instant test", subscriptionTier: "PRO", subscriptionStatus: "active", hasPaid: true, currentPeriodEnd: new Date(now.getTime() + 20 * DAY) } });
    const owner = await db.user.create({ data: { email: `${TAG}@example.test`, name: "Owner", role: "CLIENT", organizationId: ORG } });
    await db.organizationMember.create({ data: { organizationId: ORG, userId: owner.id, role: "OWNER" } });
    await db.metaAdAccount.create({ data: { organizationId: ORG, metaAdAccountId: "act_1", pageId: "PAGE-1", pageName: "Instant test", accessToken: encryptSecret("INSTANT-TOKEN") } });
    const form = await db.leadForm.create({
      data: { organizationId: ORG, slug: `${TAG}-form`, name: "Enquiries", headline: "Get a quote", description: "Tell us about the job.", thankYou: "Thanks.", fieldsJson: JSON.stringify([{ key: "name", type: "FULL_NAME", label: "Your name", required: true }, { key: "phone", type: "PHONE", label: "Phone", required: true }]) },
    });
    await db.creativeRequest.create({
      data: { organizationId: ORG, month: now.toISOString().slice(0, 7), type: "IMAGE", brief: "Test", status: "APPROVED", aiConcept: "**Headline:** Junk gone today\n\n**Primary text:** Same-day pickup.\n\n**Call to action:** Get quote", images: { create: { version: 1, imageData: "data:image/png;base64,iVBORw0KGgo=", isFinal: true } } },
    });

    await check("without the permissions MAIRO says so — and how to fix it — instead of a Graph error", async () => {
      assert.equal((await viaMeta(() => instantFormAccess(ORG))).state, "needs_permission");
      const failed = await viaMeta(() => pushFormToMeta(form.id));
      assert.equal(failed.ok, false);
      assert.match(failed.ok ? "" : failed.error, /Allow instant forms/);
      assert.equal(failed.ok ? null : failed.needsReview, true);
      await db.leadForm.update({ where: { id: form.id }, data: { metaFormId: null, metaError: null } });
    });

    await check("a Page that hasn't accepted Meta's lead-ads terms is told exactly that", async () => {
      granted = [...granted, ...LEAD_FORMS_SCOPES];
      assert.equal((await viaMeta(() => instantFormAccess(ORG))).state, "ready");
      termsAccepted = false;
      const r = await viaMeta(() => pushFormToMeta(form.id));
      assert.equal(r.ok, false);
      assert.match(r.ok ? "" : r.error, /Lead Ads Terms/);
      termsAccepted = true;
    });

    let campaignId = "";
    await check("an instant-form campaign is built as a lead ad on the form, not a link ad", async () => {
      const pushed = await viaMeta(() => pushFormToMeta(form.id));
      assert.deepEqual(pushed, { ok: true, metaFormId: "FORM-1" });
      const out = await viaMeta(() =>
        createMairoCampaign({
          organizationId: ORG,
          name: "Instant form campaign",
          objective: "LEADS",
          totalDailyBudgetCents: 5000,
          allocations: [{ platform: "META", percent: 100, dailyBudgetCents: 5000 }],
          destination: { type: "LEAD_FORM", url: `https://www.mairo.io/f/${form.slug}`, delivery: "META_NATIVE" },
          audience: { geoKey: "2421836", geoLabel: "Miami", geoRadius: 25, ageMin: 28, ageMax: 65 },
        }),
      );
      campaignId = out.mairoCampaignId;
      const r = out.results[0];
      assert.equal(r.launched, true, r.error ?? "");
      assert.equal(r.blocker ?? null, null, r.blocker ?? "");
      assert.equal(posted("/campaigns")?.get("objective"), "OUTCOME_LEADS");
      const adset = posted("/adsets")!;
      assert.equal(adset.get("optimization_goal"), "LEAD_GENERATION");
      assert.equal(adset.get("destination_type"), "ON_AD");
      assert.equal(JSON.parse(adset.get("promoted_object") ?? "{}").page_id, "PAGE-1");
      assert.equal(adset.get("status"), "PAUSED");
      const story = JSON.parse(posted("/adcreatives")?.get("object_story_spec") ?? "{}");
      const cta = story.link_data?.call_to_action ?? story.video_data?.call_to_action;
      assert.equal(cta?.value?.lead_gen_form_id, "FORM-1", "the button opens the instant form");
      assert.ok(!asked.some((a) => a.method === "POST" && a.path.endsWith("/adspixels")), "no pixel needed: Meta counts the lead itself");
      const saved = await db.mairoCampaign.findUniqueOrThrow({ where: { id: campaignId }, select: { leadFormDelivery: true } });
      assert.equal(saved.leadFormDelivery, "META_NATIVE");
    });

    await check("its leads come into MAIRO tied to the campaign, once, and only this business's", async () => {
      const first = await viaMeta(() => syncMetaLeads(form.id));
      assert.deepEqual(first, { ok: true, added: 2 });
      const again = await viaMeta(() => syncMetaLeads(form.id));
      assert.ok(again.ok);
      const leads = await db.lead.findMany({ where: { organizationId: ORG }, orderBy: { externalLeadId: "asc" } });
      assert.equal(leads.length, 2, "never stored twice");
      assert.equal(leads[0].source, "META_INSTANT");
      assert.equal(leads[0].mairoCampaignId, campaignId, "tied to the campaign it came from");
      assert.equal(leads[1].mairoCampaignId, null, "a campaign that isn't this business's isn't attached");
      // Each one told to the owner as it comes in — once, however often the sync runs.
      const alerts = await db.notification.findMany({ where: { organizationId: ORG, OR: [{ dedupeKey: "first-result" }, { dedupeKey: { startsWith: "lead:" } }] } });
      assert.equal(alerts.length, 2, "an alert per new lead, not per sync");
      assert.ok(alerts.some((a) => a.title === "Your first enquiry from your ads"));
    });

    await check("a window Meta reports without a lead action is zero leads on an instant form, not unknown", async () => {
      await db.mairoCampaign.update({ where: { id: campaignId }, data: { status: "ACTIVE", createdAt: new Date(now.getTime() - 20 * DAY), ads: { create: [{ position: 0, kind: "IMAGE", headline: "A" }, { position: 1, kind: "IMAGE", headline: "B" }] } } });
      await db.platformCampaign.updateMany({ where: { mairoCampaignId: campaignId }, data: { status: "ACTIVE", externalAdId: "AD-IF", extraExternalAdIds: ["AD-IF-2"] } });
      const input = await viaMeta(() => gatherDecisionInput(ORG, now));
      const c = input.campaigns.find((x) => x.mairoCampaignId === campaignId)!;
      assert.equal(c.week?.leads, 0, "the campaign's quiet week counts as no leads");
      assert.equal(c.ads.find((a) => a.externalAdId === "AD-IF-2")?.week?.leads, 0, "the ad with no leads is judged as having none");
      assert.equal(c.ads.find((a) => a.externalAdId === "AD-IF")?.week?.leads, 4);
    });

    await check("the optimizer counts Meta's own instant-form leads", () => {
      assert.equal(resultsFor("LEADS", { ...EMPTY_METRICS, spendCents: 5000, leads: 3 }), 3);
    });
  } finally {
    await db.user.deleteMany({ where: { email: `${TAG}@example.test` } });
    await db.organization.deleteMany({ where: { id: ORG } });
  }
  console.log(`\nInstant forms: ${passed} checks passed. Simulated Meta only — nothing sent to Meta, built or spent.`);
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
