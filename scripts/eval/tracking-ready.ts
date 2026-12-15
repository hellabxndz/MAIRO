// MAIRO evaluation, after the build, for a business selling on its own
// website: what happens on the day its tracking starts working.
//
// SIMULATED: the owner installs the Meta pixel, Meta sees purchases (with
// their value), and the owner has approved the launch. Then MAIRO's real
// go-live runs (maybeGoLive) against the recording Meta stand-in, and every
// request it makes is written down — LOCAL database only, nothing reaches Meta.
//
//   npx tsx scripts/eval/tracking-ready.ts <scenario.json> <outDir>

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const META = process.env.EVAL_META_URL ?? "http://localhost:12118";
process.env.META_FAKE_GRAPH ??= META;

async function main() {
  const [scenarioPath, outDir] = process.argv.slice(2);
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");
  const s = JSON.parse(readFileSync(scenarioPath, "utf8"));
  const { db } = await import("../../src/lib/db");
  const { maybeGoLive } = await import("../../src/lib/campaigns/auto-launch");
  const organizationId = `zz-eval-${s.id}`;
  const account = await db.metaAdAccount.findUniqueOrThrow({ where: { organizationId }, select: { metaAdAccountId: true } });
  const campaigns = await db.mairoCampaign.findMany({ where: { organizationId }, include: { platformCampaigns: true } });
  const before = campaigns.map((c) => ({ name: c.name, objective: c.objective, metaFeatures: c.metaFeatures, externalCampaignId: c.platformCampaigns[0]?.externalCampaignId ?? null }));

  // SIMULATED: the pixel works and has seen purchases with their value.
  const now = new Date();
  const pixelId = "sim_px_shop";
  await db.trackingPixel.upsert({
    where: { organizationId_platform: { organizationId, platform: "META" } },
    create: { organizationId, platform: "META", externalPixelId: pixelId, name: `${s.businessName} pixel (SIMULATED)`, status: "ACTIVE", selectedAt: now, lastFiredAt: now, metaAdAccountId: account.metaAdAccountId },
    update: { status: "ACTIVE", selectedAt: now, lastFiredAt: now, metaAdAccountId: account.metaAdAccountId },
  });
  const pixel = await db.trackingPixel.findUniqueOrThrow({ where: { organizationId_platform: { organizationId, platform: "META" } }, select: { externalPixelId: true } });
  await db.trackingVerification.create({ data: { organizationId, pixelId: pixel.externalPixelId, check: "event:Purchase", status: "VERIFIED", source: "meta_stats", count: 5 } });
  await db.trackingVerification.create({ data: { organizationId, pixelId: pixel.externalPixelId, check: "params:Purchase", status: "VERIFIED", source: "meta_params" } });
  await db.mairoCampaign.updateMany({ where: { organizationId }, data: { launchApprovedAt: now } });

  const logBefore = ((await (await fetch(`${META}/__log`)).json()) as unknown[]).length;
  const outcome = await maybeGoLive(organizationId);
  const log = ((await (await fetch(`${META}/__log`)).json()) as { method: string }[]).slice(logBefore);
  const after = await db.mairoCampaign.findMany({ where: { organizationId }, include: { platformCampaigns: true } });
  const activity = await db.mairoActivity.findMany({ where: { organizationId }, orderBy: { createdAt: "asc" }, select: { action: true, summary: true, reason: true, before: true, after: true } });

  writeFileSync(join(outDir, "07b-tracking-ready.json"), JSON.stringify({
    label: "SIMULATED: the shop's pixel starts reporting purchases and the owner has approved the launch; then MAIRO's real go-live (maybeGoLive). Recording stand-in for Meta; nothing reached Meta.",
    before,
    outcome,
    after: after.map((c) => ({ name: c.name, status: c.status, metaFeatures: c.metaFeatures, platform: c.platformCampaigns.map((p) => ({ status: p.status, externalCampaignId: p.externalCampaignId, lastError: p.lastError })) })),
    activity,
    metaRequests: log,
  }, null, 2));
  console.log(`  tracking-ready: launched=${outcome.launched} writes=${log.filter((r) => r.method !== "GET").length}`);
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
