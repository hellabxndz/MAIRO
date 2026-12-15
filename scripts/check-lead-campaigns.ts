// Checks the two bugs the MAIRO evaluation found in lead campaigns
// (evals/runs/baseline-2026-12-15):
//
// 1. A campaign using MAIRO's hosted enquiry form got its campaign on Meta and
//    then never an ad set: the build passed the form's address as `url`, and
//    resolveDestination reads a hosted form only from `formUrl` — "This
//    campaign opens an enquiry form, but MAIRO hasn't written one for this
//    business yet." The build is run here end to end (finishHalfBuilt) against
//    a stubbed Meta.
// 2. The daily review couldn't see leads: results for LEADS were read from
//    `conversions` only, so leads Meta reports by its documented action types
//    ("lead", "onsite_conversion.lead_grouped", "offsite_conversion.fb_pixel_lead")
//    and leads arriving in MAIRO's own hosted form counted as none. Checked
//    through gatherDecisionInput + decide with the stubbed Meta.
//
//   npm run check:lead-campaigns   (local database; simulated Meta only)

import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { withGraphTransport } from "../src/lib/meta/client";
import { encryptSecret } from "../src/lib/crypto/secret-box";
import { finishHalfBuilt } from "../src/lib/campaigns/launch";
import { gatherDecisionInput } from "../src/lib/decisions/gather";
import { decide } from "../src/lib/decisions/rules";
import { metaReportedLeads, resultsFor } from "../src/lib/protection/rules";
import { EMPTY_METRICS } from "../src/lib/ad-platforms/types";
import { alertOwner } from "../src/lib/decisions/alerts";

const TAG = `leadcamp-${Date.now()}`;
const ORG = `${TAG}-org`;
const DAY = 86_400_000;
const TOKEN = "LEAD-TEST-TOKEN";
const asked: { method: string; path: string; params: URLSearchParams; body: URLSearchParams | null }[] = [];

// Per-day results per ad, scaled to whatever window MAIRO asks for.
let leadTypes: string[] = ["lead"];
const PER_DAY: Record<string, { campaign: string; spend: number; impressions: number; clicks: number; leads: number }> = {
  "AD-A": { campaign: "CAMP-1", spend: 25, impressions: 1750, clicks: 23, leads: 0.6 },
  "AD-B": { campaign: "CAMP-1", spend: 25, impressions: 1430, clicks: 10, leads: 0.15 },
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
function row(days: number, ids: string[], extra: Record<string, string>) {
  const t = ids.reduce((a, id) => ({ spend: a.spend + PER_DAY[id].spend * days, impressions: a.impressions + PER_DAY[id].impressions * days, clicks: a.clicks + PER_DAY[id].clicks * days, leads: a.leads + PER_DAY[id].leads * days }), { spend: 0, impressions: 0, clicks: 0, leads: 0 });
  const leads = Math.round(t.leads);
  return { ...extra, spend: t.spend.toFixed(2), impressions: String(Math.round(t.impressions)), reach: String(Math.round(t.impressions * 0.8)), clicks: String(Math.round(t.clicks)), ctr: ((t.clicks / t.impressions) * 100).toFixed(4), actions: leads ? leadTypes.map((action_type) => ({ action_type, value: String(leads) })) : [] };
}

const fakeMeta: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  const path = url.pathname.replace(/^\/v\d+\.\d+/, "");
  const method = (init?.method ?? "GET").toUpperCase();
  const raw = init?.body && typeof init.body === "string" ? init.body : null;
  // Graph writes go as a form or as JSON; read either into one shape.
  const body = raw === null ? null : raw.trim().startsWith("{")
    ? new URLSearchParams(Object.entries(JSON.parse(raw) as Record<string, unknown>).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))
    : new URLSearchParams(raw);
  asked.push({ method, path, params: url.searchParams, body });
  if (path.endsWith("/insights")) {
    const range = JSON.parse(url.searchParams.get("time_range") ?? "null");
    const days = range ? Math.round((Date.parse(range.until) - Date.parse(range.since)) / DAY) + 1 : 7;
    if (url.searchParams.get("level") === "ad") return json({ data: Object.keys(PER_DAY).map((ad) => row(days, [ad], { ad_id: ad })) });
    return json({ data: [row(days, Object.keys(PER_DAY), { campaign_id: "CAMP-1" })] });
  }
  if (method === "POST" && path.endsWith("/adsets")) return json({ id: "ADSET-1" });
  if (method === "POST" && path.endsWith("/adspixels")) return json({ id: "PIXEL-NEW" });
  if (method === "GET" && path === "/PIXEL-NEW") return json({ id: "PIXEL-NEW", name: "Lead test — MAIRO" });
  if (method === "POST" && path.endsWith("/adimages")) return json({ images: { "image.png": { hash: "HASH-1" } } });
  if (method === "POST" && path.endsWith("/adcreatives")) return json({ id: "CREATIVE-1" });
  if (method === "POST" && path.endsWith("/ads")) return json({ id: "AD-NEW" });
  if (method === "POST") return json({ success: true });
  if (path.startsWith("/act_")) return json({ id: "act_1", currency: "USD", account_status: 1, funding_source_details: { type: 1, display_string: "Visa" } });
  return json({ data: [] });
};
const viaMeta = <T,>(fn: () => Promise<T>) => withGraphTransport({ fetch: fakeMeta, record: false, retryBaseMs: 1 }, fn);

let passed = 0;
async function check(name: string, fn: () => Promise<void> | void) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}

const m = (over: Partial<typeof EMPTY_METRICS> & { leads?: number | null; formLeads?: number | null }) => ({ ...EMPTY_METRICS, spendCents: 1000, ...over });

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");
  const now = new Date();
  try {
    await check("results for a lead campaign: Meta's lead count first, then MAIRO's own form, then other conversions", () => {
      assert.equal(resultsFor("LEADS", m({ leads: 4, conversions: 9, formLeads: 2 })), 4);
      assert.equal(resultsFor("LEADS", m({ leads: null, conversions: null, formLeads: 3 })), 3);
      assert.equal(resultsFor("LEADS", m({ leads: null, conversions: 5 })), 5);
      assert.equal(resultsFor("LEADS", m({ leads: null, conversions: null })), null, "unknown stays unknown");
      assert.equal(metaReportedLeads(m({ leads: null, conversions: null, formLeads: 3 })), null, "what Meta counted never includes the form's own count");
      assert.equal(resultsFor("SALES", m({ purchases: 2, leads: 7 })), 2, "other goals unchanged");
    });

    await db.organization.create({ data: { id: ORG, name: "Lead test", subscriptionTier: "PRO", subscriptionStatus: "active", hasPaid: true, currentPeriodEnd: new Date(now.getTime() + 20 * DAY) } });
    const owner = await db.user.create({ data: { email: `${TAG}@example.test`, name: "Owner", role: "CLIENT", organizationId: ORG } });
    await db.organizationMember.create({ data: { organizationId: ORG, userId: owner.id, role: "OWNER" } });
    await db.metaAdAccount.create({ data: { organizationId: ORG, metaAdAccountId: "act_1", pageId: "PAGE-1", pageName: "Lead test", accessToken: encryptSecret(TOKEN) } });
    const form = await db.leadForm.create({
      data: { organizationId: ORG, slug: `${TAG}-form`, name: "Enquiries", headline: "Get a quote", description: "Tell us about the job.", thankYou: "Thanks.", fieldsJson: JSON.stringify([{ key: "name", type: "FULL_NAME", label: "Your name", required: true }]) },
    });
    await db.creativeRequest.create({
      data: { organizationId: ORG, month: now.toISOString().slice(0, 7), type: "IMAGE", brief: "Test", status: "APPROVED", aiConcept: "**Headline:** Junk gone today\n\n**Primary text:** Same-day pickup.\n\n**Call to action:** Get quote", images: { create: { version: 1, imageData: "data:image/png;base64,iVBORw0KGgo=", isFinal: true } } },
    });
    const live = new Date(now.getTime() - 8 * DAY);
    const campaign = await db.mairoCampaign.create({
      data: {
        organizationId: ORG, name: "Hosted form campaign", objective: "LEADS", status: "PENDING_REVIEW", totalDailyBudgetCents: 5000,
        destinationType: "LEAD_FORM", destinationUrl: `https://www.mairo.io/f/${form.slug}`, leadFormDelivery: "HOSTED_PAGE", createdAt: live,
        platformCampaigns: { create: { platform: "META", status: "PENDING_REVIEW", externalCampaignId: "CAMP-1", budgetPercent: 100, dailyBudgetCents: 5000, lastError: null } },
      },
    });

    await check("a hosted-form lead campaign gets its ad set and ad (it used to stop at the campaign)", async () => {
      const finished = await viaMeta(() => finishHalfBuilt(ORG));
      assert.equal(finished, 1);
      const child = await db.platformCampaign.findFirstOrThrow({ where: { mairoCampaignId: campaign.id } });
      assert.equal(child.lastError, null, child.lastError ?? "");
      assert.equal(child.externalAdGroupId, "ADSET-1");
      assert.equal(child.externalAdId, "AD-NEW");
      const creative = asked.find((a) => a.method === "POST" && a.path.endsWith("/adcreatives"))!;
      const story = JSON.parse((creative.body ?? creative.params).get("object_story_spec") ?? "{}");
      assert.equal(story.link_data?.link, `https://www.mairo.io/f/${form.slug}?c=${campaign.id}`, "the ad opens MAIRO's form, tagged with the campaign");
      // MAIRO sends each form lead to the pixel itself, so the ad set looks for leads, not clicks —
      // with a pixel set up at launch when the business had none.
      const adset = asked.find((a) => a.method === "POST" && a.path.endsWith("/adsets"))!;
      const p = adset.body ?? adset.params;
      assert.equal(p.get("optimization_goal"), "OFFSITE_CONVERSIONS", `optimises for leads (got ${p.get("optimization_goal")})`);
      assert.deepEqual(JSON.parse(p.get("promoted_object") ?? "{}"), { pixel_id: "PIXEL-NEW", custom_event_type: "LEAD" });
      assert.ok(asked.some((a) => a.method === "POST" && a.path.endsWith("/adspixels")), "a pixel was created for the form's leads");
    });

    // The campaign is live now, with two ads, for the daily review.
    await db.mairoCampaign.update({ where: { id: campaign.id }, data: { status: "ACTIVE", ads: { create: [{ position: 0, kind: "IMAGE", headline: "Junk gone today" }, { position: 1, kind: "IMAGE", headline: "Clear the garage" }] } } });
    await db.platformCampaign.updateMany({ where: { mairoCampaignId: campaign.id }, data: { status: "ACTIVE", externalAdId: "AD-A", extraExternalAdIds: ["AD-B"] } });

    await check("the daily review sees leads Meta reports by its documented types — and acts on the expensive ad", async () => {
      for (const types of [["lead"], ["onsite_conversion.lead_grouped"], ["offsite_conversion.fb_pixel_lead"]]) {
        leadTypes = types;
        const input = await viaMeta(() => gatherDecisionInput(ORG, now));
        const c = input.campaigns[0];
        assert.ok((resultsFor("LEADS", c.week) ?? 0) > 0, `${types[0]}: campaign leads seen`);
        assert.ok(c.ads.every((a) => resultsFor("LEADS", a.week) !== null), `${types[0]}: each ad's leads seen`);
        const run = decide(input);
        assert.ok(run.decisions.some((d) => d.kind === "pause-ad" && d.changes.some((ch) => ch.type === "pause-ad" && ch.externalAdId === "AD-B")), `${types[0]}: pausing the 4x more expensive ad is recommended (got ${run.decisions.map((d) => d.kind).join(", ") || "nothing"})`);
      }
    });

    await check("leads from MAIRO's own hosted form count when Meta counts none (no pixel on the form)", async () => {
      leadTypes = [];
      const at = (daysAgo: number) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - daysAgo * DAY + 15 * 3600_000);
      for (const d of [1, 2, 2, 5, 6]) await db.lead.create({ data: { organizationId: ORG, mairoCampaignId: campaign.id, leadFormId: form.id, source: "MAIRO_FORM", answersJson: "{}", createdAt: at(d) } });
      await db.lead.create({ data: { organizationId: ORG, mairoCampaignId: campaign.id, leadFormId: form.id, source: "MAIRO_FORM", answersJson: "{}", createdAt: at(12) } });
      const input = await viaMeta(() => gatherDecisionInput(ORG, now));
      const c = input.campaigns[0];
      assert.equal(metaReportedLeads(c.week), null, "Meta itself counted none");
      assert.equal(c.week?.formLeads, 5, "last 7 days");
      assert.equal(c.recent?.formLeads, 3, "last 3 days");
      assert.equal(c.prior?.formLeads, 2, "the 4 days before");
      assert.equal(resultsFor("LEADS", c.week), 5, "the campaign is judged on its real enquiries, not as having none");
    });

    await check("a campaign on Meta's own instant form isn't given the hosted form's count", async () => {
      await db.mairoCampaign.update({ where: { id: campaign.id }, data: { leadFormDelivery: "META_NATIVE" } });
      const input = await viaMeta(() => gatherDecisionInput(ORG, now));
      assert.equal(input.campaigns[0].week?.formLeads ?? null, null);
    });
    await check("an urgent problem alerts the owner once — and a decided one doesn't", async () => {
      const base = { organizationId: ORG, category: "NEEDS_ATTENTION" as const, urgent: true, mairoCampaignId: campaign.id, platform: "META" as const, noticed: "n", noticedAdvanced: "n", whyItMatters: "w", recommendation: "r", impact: "i", risk: "LOW" as const, confidence: "HIGH" as const, evidenceJson: "[]", changesJson: "[]", source: "daily" };
      const stopped = await db.mairoDecision.create({ data: { ...base, kind: "results-stopped", dedupeKey: `results-stopped:${TAG}`, title: "Leads from \"X\" have stopped arriving" } });
      const idea = await db.mairoDecision.create({ data: { ...base, kind: "test-variation", category: "CREATIVE", urgent: false, dedupeKey: `test-variation:${TAG}`, title: "Try a new headline" } });
      const done = await db.mairoDecision.create({ data: { ...base, kind: "over-break-even", dedupeKey: `over-break-even:${TAG}`, title: "Too expensive", status: "APPLIED" } });
      assert.equal(await alertOwner(ORG, [stopped.id, idea.id, done.id]), 1, "only the pending urgent one");
      const n = await db.notification.findFirst({ where: { organizationId: ORG, dedupeKey: { startsWith: `alert:results-stopped:${campaign.id}:` } } });
      assert.equal(n?.kind, "NEEDS_ATTENTION");
      assert.equal(n?.actionHref, "/dashboard/decisions");
      assert.equal(await alertOwner(ORG, [stopped.id]), 0, "not twice for the same situation");
    });
  } finally {
    await db.user.deleteMany({ where: { email: `${TAG}@example.test` } });
    await db.organization.deleteMany({ where: { id: ORG } });
  }
  console.log(`\nLead campaigns: ${passed} checks passed. Simulated Meta only — nothing sent to Meta, built or spent.`);
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
