// Website campaigns and tracking. A shop's purchase campaign built before its
// pixel saw a purchase can only be a traffic campaign on Meta; it is held
// from going live until purchases are verified, and at that moment — before
// it is ever switched on — it is rebuilt as a sales campaign and the paused
// traffic version is deleted. A live campaign is never replaced.
//
//   npm run check:website-tracking        (local database; Meta is stubbed)

import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { withGraphTransport } from "../src/lib/meta/client";
import { encryptSecret } from "../src/lib/crypto/secret-box";
import { createMairoCampaign } from "../src/lib/campaigns/launch";
import { builtWithoutTracking, upgradeToConversions } from "../src/lib/campaigns/upgrade";
import { maybeGoLive } from "../src/lib/campaigns/auto-launch";

const TAG = `webtrack-${Date.now()}`;
const ORG = `${TAG}-shop`;
const DAY = 86_400_000;

type Asked = { method: string; path: string; body: URLSearchParams | null; params: URLSearchParams };
const asked: Asked[] = [];
let seq = 0;
let failAdSets = false;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const fakeMeta: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  const path = url.pathname.replace(/^\/v\d+\.\d+/, "");
  const method = (init?.method ?? "GET").toUpperCase();
  const raw = init?.body && typeof init.body === "string" ? init.body : null;
  const body = raw === null ? null : raw.trim().startsWith("{")
    ? new URLSearchParams(Object.entries(JSON.parse(raw) as Record<string, unknown>).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))
    : new URLSearchParams(raw);
  asked.push({ method, path, body, params: url.searchParams });
  if (method === "POST" && path.endsWith("/campaigns")) return json({ id: `CAMP-${++seq}` });
  if (method === "POST" && path.endsWith("/adsets")) return failAdSets ? json({ error: { message: "Invalid parameter", code: 100 } }, 400) : json({ id: `ADSET-${seq}` });
  if (method === "POST" && path.endsWith("/adimages")) return json({ images: { "image.png": { hash: "HASH-1" } } });
  if (method === "POST" && path.endsWith("/adcreatives")) return json({ id: `CREATIVE-${seq}` });
  if (method === "POST" && path.endsWith("/ads")) return json({ id: `AD-${seq}` });
  if (method === "POST") return json({ success: true });
  if (path === "/" && url.searchParams.get("ids")) return json(Object.fromEntries(url.searchParams.get("ids")!.split(",").map((id) => [id, { effective_status: "ACTIVE" }])));
  if (path.startsWith("/act_")) return json({ id: "act_1", currency: "USD", account_status: 1, disable_reason: 0, amount_spent: "0", spend_cap: "0", balance: "0", funding_source: "fs", funding_source_details: { id: "fs", type: 1, display_string: "Visa ****4242" } });
  if (path === "/me/permissions") return json({ data: ["ads_management", "pages_show_list", "pages_read_engagement", "business_management"].map((permission) => ({ permission, status: "granted" })) });
  return json({ data: [] });
};
const viaMeta = <T,>(fn: () => Promise<T>) => withGraphTransport({ fetch: fakeMeta, record: false, retryBaseMs: 1 }, fn);
const posts = (suffix: string) => asked.filter((a) => a.method === "POST" && a.path.endsWith(suffix)).map((a) => a.body ?? a.params);

let passed = 0;
async function check(name: string, fn: () => Promise<void> | void) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");

  await check("built for clicks with a website purchase or lead goal is what gets rebuilt — nothing else", () => {
    assert.equal(builtWithoutTracking({ objective: "SALES", destinationType: "WEBSITE", metaFeatures: ["objective.outcome_traffic"] }), true);
    assert.equal(builtWithoutTracking({ objective: "SALES", destinationType: "WEBSITE", metaFeatures: ["objective.outcome_sales"] }), false);
    assert.equal(builtWithoutTracking({ objective: "TRAFFIC", destinationType: "WEBSITE", metaFeatures: ["objective.outcome_traffic"] }), false);
    assert.equal(builtWithoutTracking({ objective: "LEADS", destinationType: "LEAD_FORM", metaFeatures: ["objective.outcome_traffic"] }), false);
  });

  const now = new Date();
  try {
    await db.organization.create({ data: { id: ORG, name: "Lumen Threads", industry: "Clothing", website: "https://lumenthreads.example", subscriptionTier: "PRO", subscriptionStatus: "active", hasPaid: true, currentPeriodEnd: new Date(now.getTime() + 20 * DAY), autoLaunchHeld: false } });
    const owner = await db.user.create({ data: { email: `${TAG}@example.test`, name: "Owner", role: "CLIENT", organizationId: ORG } });
    await db.organizationMember.create({ data: { organizationId: ORG, userId: owner.id, role: "OWNER" } });
    await db.onboardingIntake.create({ data: { organizationId: ORG, primaryGoal: "SALES", monthlyBudgetCents: 150000, offering: "Sustainable linen shirts and dresses", targetAudience: "Women 25-45", customerLocation: "United States" } });
    await db.metaAdAccount.create({ data: { organizationId: ORG, metaAdAccountId: "act_1", pageId: "PAGE-1", pageName: "Lumen Threads", accessToken: encryptSecret("SHOP-TOKEN") } });
    await db.creativeRequest.create({
      data: { organizationId: ORG, month: now.toISOString().slice(0, 7), type: "IMAGE", brief: "Test", status: "APPROVED", aiConcept: "**Headline:** Linen that lasts\n\n**Primary text:** Shirts and dresses.\n\n**Call to action:** Shop now", images: { create: { version: 1, imageData: "data:image/png;base64,iVBORw0KGgo=", isFinal: true } } },
    });

    let campaignId = "";
    await check("without a working pixel the purchase campaign can only be built for clicks", async () => {
      const out = await viaMeta(() =>
        createMairoCampaign({
          organizationId: ORG,
          name: "Linen sale",
          objective: "SALES",
          totalDailyBudgetCents: 5000,
          allocations: [{ platform: "META", percent: 100, dailyBudgetCents: 5000 }],
          destination: { type: "WEBSITE", url: "https://lumenthreads.example" },
        }),
      );
      campaignId = out.mairoCampaignId;
      assert.equal(out.results[0].launched, true, out.results[0].error ?? "");
      assert.equal(posts("/campaigns").at(-1)?.get("objective"), "OUTCOME_TRAFFIC");
      assert.equal(posts("/adsets").at(-1)?.get("optimization_goal"), "LINK_CLICKS");
      const c = await db.mairoCampaign.findUniqueOrThrow({ where: { id: campaignId }, select: { metaFeatures: true, objective: true, destinationType: true } });
      assert.ok(builtWithoutTracking(c), c.metaFeatures.join(","));
      await db.mairoCampaign.update({ where: { id: campaignId }, data: { launchApprovedAt: new Date() } });
    });

    await check("nothing changes while the pixel can't optimize for purchases", async () => {
      const r = await viaMeta(() => upgradeToConversions(ORG, campaignId));
      assert.deepEqual(r, { ok: true, upgraded: false });
    });

    // The shop's pixel now reports purchases, with their value.
    await db.trackingPixel.create({ data: { organizationId: ORG, platform: "META", externalPixelId: "PIXEL-SHOP", name: "Lumen Threads", status: "ACTIVE", selectedAt: now, lastFiredAt: now, metaAdAccountId: "act_1" } });
    await db.trackingVerification.create({ data: { organizationId: ORG, pixelId: "PIXEL-SHOP", check: "event:Purchase", status: "VERIFIED", source: "meta_stats", count: 3 } });
    await db.trackingVerification.create({ data: { organizationId: ORG, pixelId: "PIXEL-SHOP", check: "params:Purchase", status: "VERIFIED", source: "meta_params" } });

    await check("if the rebuild fails part-way, the paused click version is kept and the launch waits — never live as clicks", async () => {
      failAdSets = true;
      const before = await db.platformCampaign.findFirstOrThrow({ where: { mairoCampaignId: campaignId } });
      const r = await viaMeta(() => upgradeToConversions(ORG, campaignId));
      failAdSets = false;
      assert.equal(r.ok, false);
      const after = await db.platformCampaign.findFirstOrThrow({ where: { mairoCampaignId: campaignId } });
      assert.equal(after.externalCampaignId, before.externalCampaignId, "the original is put back");
      assert.equal(after.externalAdId, before.externalAdId);
      assert.equal(after.status, "PENDING_REVIEW");
      assert.match(after.lastError ?? "", /tries again before it goes live/);
      const deleted = asked.filter((a) => a.method === "POST" && a.body?.get("status") === "DELETED").map((a) => a.path);
      assert.ok(!deleted.includes(`/${before.externalCampaignId}`), "the original isn't deleted");
    });

    await check("going live with tracking working: rebuilt as a sales campaign first, the click version deleted, then switched on", async () => {
      const before = await db.platformCampaign.findFirstOrThrow({ where: { mairoCampaignId: campaignId } });
      const mark = asked.length;
      const r = await viaMeta(() => maybeGoLive(ORG));
      const sent = asked.slice(mark).filter((a) => a.method === "POST");
      const campaign = sent.find((a) => a.path.endsWith("/campaigns"));
      assert.ok(campaign, `rebuilt (held: ${r.heldBecause ?? "—"})`);
      assert.equal((campaign!.body ?? campaign!.params).get("objective"), "OUTCOME_SALES");
      const adset = sent.find((a) => a.path.endsWith("/adsets"))!;
      const p = adset.body ?? adset.params;
      assert.equal(p.get("optimization_goal"), "OFFSITE_CONVERSIONS");
      assert.deepEqual(JSON.parse(p.get("promoted_object") ?? "{}"), { pixel_id: "PIXEL-SHOP", custom_event_type: "PURCHASE" });
      assert.ok(sent.some((a) => a.path === `/${before.externalCampaignId}` && a.body?.get("status") === "DELETED"), "the paused click campaign is deleted");
      const after = await db.platformCampaign.findFirstOrThrow({ where: { mairoCampaignId: campaignId } });
      assert.notEqual(after.externalCampaignId, before.externalCampaignId);
      // Switched on: the new campaign, never the old one.
      const switchedOn = sent.filter((a) => a.body?.get("status") === "ACTIVE").map((a) => a.path);
      assert.ok(switchedOn.includes(`/${after.externalCampaignId}`), switchedOn.join(","));
      assert.ok(!switchedOn.includes(`/${before.externalCampaignId}`));
      assert.equal(r.launched, true);
      const c = await db.mairoCampaign.findUniqueOrThrow({ where: { id: campaignId }, select: { metaFeatures: true } });
      assert.ok(c.metaFeatures.includes("objective.outcome_sales") && !c.metaFeatures.includes("objective.outcome_traffic"), c.metaFeatures.join(","));
      const activity = await db.mairoActivity.findFirst({ where: { organizationId: ORG, mairoCampaignId: campaignId, action: "Rebuilt as a sales campaign" } });
      assert.ok(activity, "recorded in MAIRO Activity with the reason");
    });

    await check("a campaign that has been live is never replaced", async () => {
      await db.mairoCampaign.update({ where: { id: campaignId }, data: { metaFeatures: ["objective.outcome_traffic"] } });
      const r = await viaMeta(() => upgradeToConversions(ORG, campaignId));
      assert.deepEqual(r, { ok: true, upgraded: false });
    });
  } finally {
    await db.user.deleteMany({ where: { email: `${TAG}@example.test` } });
    await db.organization.deleteMany({ where: { id: ORG } });
  }
  console.log(`\nWebsite tracking: ${passed} checks passed. Simulated Meta only — nothing sent to Meta, built or spent.`);
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
