// MAIRO evaluation: what happens after "Launch campaign" for one simulated
// business — MAIRO writes its enquiry form (its own industry template) and
// sends it to Meta, then finishes the half-built campaign. The ad needs an
// approved picture; image generation isn't available here, so a SIMULATED
// approval of one picture (a plain placeholder) carrying MAIRO's own
// suggested-ad words is recorded first, and labelled as such.
//
// All Meta traffic goes to the recording stand-in (META_FAKE_GRAPH). LOCAL database only.
//
//   npx tsx scripts/eval/finish-build.ts <scenario.json> <outDir>

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [scenarioPath, outDir] = process.argv.slice(2);
const META = process.env.EVAL_META_URL ?? "http://localhost:12118";
process.env.META_FAKE_GRAPH ??= META;

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");
  const { db } = await import("../../src/lib/db");
  const { ensureLeadForm } = await import("../../src/lib/leads/forms");
  const { pushFormToMeta } = await import("../../src/lib/leads/meta-form");
  const { finishHalfBuilt } = await import("../../src/lib/campaigns/launch");
  const s = JSON.parse(readFileSync(scenarioPath, "utf8"));
  const creatives = JSON.parse(readFileSync(join(outDir, "04-creatives.json"), "utf8"));
  const organizationId = `zz-eval-${s.id}`;
  const before = ((await (await fetch(`${META}/__log`)).json()) as unknown[]).length;
  const notes: string[] = [];

  let form: unknown = null;
  if (s.destination === "LEAD_FORM") {
    const f = await ensureLeadForm(organizationId);
    if (!f) throw new Error("MAIRO couldn't write the lead form.");
    const pushed = await pushFormToMeta(f.id);
    form = { mairoForm: { name: f.name, headline: f.headline, description: f.description, thankYou: f.thankYou, fields: JSON.parse(f.fieldsJson) }, pushedToMeta: pushed };
    notes.push("Lead form: written by MAIRO from its industry template (ensureLeadForm) and sent with pushFormToMeta.");
  }

  // SIMULATED: the owner approves one picture. Words = MAIRO's suggested direction 1.
  const d = creatives.directions?.[0];
  if (d) {
    const png = readFileSync(new URL("./placeholder.png", import.meta.url)).toString("base64");
    await db.creativeRequest.create({
      data: {
        organizationId, month: new Date().toISOString().slice(0, 7), type: "IMAGE", brief: `SIMULATED approval for the evaluation: ${d.title}`, status: "APPROVED",
        aiConcept: `**Headline:** ${d.headline}\n\n**Primary text:** ${[d.hook, d.body].filter(Boolean).join(" ")}\n\n**Call to action:** ${d.cta}`,
        images: { create: { version: 1, imageData: `data:image/png;base64,${png}`, isFinal: true } },
      },
    });
    notes.push(`SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("${d.title}"). Real pictures need the image model, unavailable here.`);
  }

  // finishHalfBuilt waits a minute after a failed attempt (a render-path
  // safeguard); the evaluation doesn't wait, it ages that one timestamp.
  await db.$executeRaw`UPDATE "PlatformCampaign" SET "updatedAt" = (now() at time zone 'utc') - interval '5 minutes' WHERE "mairoCampaignId" IN (SELECT id FROM "MairoCampaign" WHERE "organizationId" = ${organizationId})`;
  // Locally the hosted form's address is http://localhost (siteUrl()), which
  // MAIRO rightly refuses as an ad link; in production it is https://www.mairo.io.
  // The evaluation uses the production address so the build continues as it
  // would there (EVAL NOTE, not a change to MAIRO).
  process.env.NEXT_PUBLIC_APP_URL = "https://www.mairo.io";
  const local = await db.mairoCampaign.findMany({ where: { organizationId, destinationUrl: { startsWith: "http://localhost" } }, select: { id: true, destinationUrl: true } });
  for (const c of local) await db.mairoCampaign.update({ where: { id: c.id }, data: { destinationUrl: c.destinationUrl!.replace(/^http:\/\/localhost:\d+/, "https://www.mairo.io") } });
  if (local.length) notes.push("EVAL NOTE: the hosted form link was switched from the local http://localhost address to the production https://www.mairo.io address MAIRO uses live.");
  await db.$executeRaw`UPDATE "PlatformCampaign" SET "updatedAt" = (now() at time zone 'utc') - interval '5 minutes' WHERE "mairoCampaignId" IN (SELECT id FROM "MairoCampaign" WHERE "organizationId" = ${organizationId})`;
  const finished = await finishHalfBuilt(organizationId);
  // What MAIRO's own builders produce for the ad set and the ad, from its real
  // targeting (metaTargetingForCampaign) and payload functions — shown because
  // the build above stops before sending them (see lastError).
  const { metaTargetingForCampaign } = await import("../../src/lib/campaigns/launch");
  const { metaAdSetBody } = await import("../../src/lib/ad-platforms/meta/adapter");
  const { metaAdCreativeParams } = await import("../../src/lib/meta/creatives");
  const projected: unknown[] = [];
  for (const c of await db.mairoCampaign.findMany({ where: { organizationId }, include: { platformCampaigns: true } })) {
    const pc = c.platformCampaigns[0];
    if (!pc) continue;
    const t = await metaTargetingForCampaign(c.id, pc.id);
    const destination =
      c.destinationType === "PHONE_CALL" ? { type: "PHONE_CALL", phone: c.destinationPhone ?? "" }
      : c.destinationType === "LEAD_FORM" || c.destinationType === "WEBSITE" ? { type: "WEBSITE", url: c.destinationUrl ?? s.website ?? "" }
      : null;
    projected.push({
      label: "PROJECTED from MAIRO's real functions (metaTargetingForCampaign + metaAdSetBody + metaAdCreativeParams) — the build did not send these; see campaignState.lastError",
      adSet: metaAdSetBody({ organizationId, externalCampaignId: pc.externalCampaignId ?? "", name: c.name, dailyBudgetCents: pc.dailyBudgetCents, goal: c.objective, targeting: t.targeting, advantageAudience: t.advantageAudience, campaignOwnsBudget: true, destination: destination as never, pageId: "eval-page", conversion: null, startAt: c.startDate, endAt: c.endDate } as never),
      adCreative: d ? metaAdCreativeParams({ adAccountId: "act_eval", accessToken: "[redacted]", name: c.name, pageId: "eval-page", imageHash: "SIM_IMAGE_HASH", destination: destination as never, message: [d.hook, d.body].filter(Boolean).join("\n\n"), headline: d.headline, callToAction: d.ctaType } as never) : null,
    });
  }
  const all = (await (await fetch(`${META}/__log`)).json()) as { method: string }[];
  const campaigns = await db.mairoCampaign.findMany({ where: { organizationId }, include: { platformCampaigns: true } });
  writeFileSync(join(outDir, "07-finish-build.json"), JSON.stringify({
    label: "After launch: MAIRO's lead form, then finishHalfBuilt (ad set and ad). Recording stand-in for Meta; nothing reached Meta.",
    notes, form, finishedCount: finished,
    campaignState: campaigns.map((c) => ({ name: c.name, objective: c.objective, status: c.status, destinationType: c.destinationType, platform: c.platformCampaigns.map((p) => ({ status: p.status, externalCampaignId: p.externalCampaignId, externalAdGroupId: p.externalAdGroupId, externalAdId: p.externalAdId, lastError: p.lastError, dailyBudgetCents: p.dailyBudgetCents })) })),
    projected,
    metaRequests: all.slice(before),
  }, null, 2));
  console.log(`  finish: ${finished} finished, ${all.slice(before).filter((r) => r.method !== "GET").length} more writes`);
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
