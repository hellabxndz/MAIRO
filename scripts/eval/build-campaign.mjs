// MAIRO evaluation: builds one simulated business's campaign through the real
// app — signed in, its saved draft, the review, "Launch campaign" — against
// the recording stand-in for Meta, then saves every request MAIRO sent "to
// Meta" (tokens removed). Nothing reaches Meta; nothing is published or spent.
//
//   NPM_ROOT=$(npm root -g) node scripts/eval/build-campaign.mjs <fixture.json> <outDir>

import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const { chromium } = createRequire(process.env.NPM_ROOT + "/")("playwright");

const [fixturePath, outDir] = process.argv.slice(2);
const fx = JSON.parse(readFileSync(fixturePath, "utf8"));
const BASE = process.env.EVAL_BASE_URL ?? "http://localhost:3200";
const META = process.env.EVAL_META_URL ?? "http://localhost:12118";
const AI = process.env.EVAL_AI_URL ?? "http://localhost:12117";
mkdirSync(outDir, { recursive: true });

await fetch(`${META}/__reset`, { method: "POST" });
await fetch(`${AI}/__reset`, { method: "POST" });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.route(/\/api\/events|site-pixel|monitoring|connect\.facebook\.net|facebook\.com\/tr/, (r) => r.abort());
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => { if (r.status() >= 500) errors.push(`HTTP ${r.status()} ${new URL(r.url()).pathname}`); });
const steps = [];
const step = (s) => { steps.push(s); console.log(`  ${s}`); };

await p.goto(`${BASE}/sign-in`, { waitUntil: "networkidle" });
await p.getByLabel("Email").fill(fx.email);
await p.getByLabel("Password").fill(fx.password);
await p.locator("form button[type=submit]").first().click();
await p.waitForURL((u) => !u.pathname.startsWith("/sign-in"), { timeout: 60000 });
step("signed in");

await p.goto(`${BASE}/dashboard/create/meta?draft=${fx.draftId}`, { waitUntil: "networkidle" });
// The review runs MAIRO's checks (and the AI score) on arrival.
await p.getByRole("button", { name: /Continue to launch/ }).waitFor({ timeout: 120000 });
await p.waitForTimeout(4000);
const reviewText = (await p.locator("main").innerText()).replace(/\n{3,}/g, "\n\n");
await p.screenshot({ path: join(outDir, "review.png"), fullPage: true });
step("review shown");

let built = false;
let launchText = "";
const next = p.getByRole("button", { name: /Continue to launch/ });
if (await next.isEnabled()) {
  await next.click();
  await p.waitForTimeout(1500);
  for (const box of await p.locator("main input[type=checkbox]").all()) await box.check({ force: true }).catch(() => {});
  launchText = (await p.locator("main").innerText()).replace(/\n{3,}/g, "\n\n");
  await p.screenshot({ path: join(outDir, "launch-step.png"), fullPage: true });
  const launch = p.getByRole("button", { name: /Launch campaign|Build it for my final review/ });
  if (await launch.isEnabled()) {
    await launch.click();
    await p.waitForURL((u) => !u.pathname.startsWith("/dashboard/create"), { timeout: 180000 }).catch(() => {});
    await p.waitForLoadState("networkidle").catch(() => {});
    built = !new URL(p.url()).pathname.startsWith("/dashboard/create");
    step(built ? `built → ${new URL(p.url()).pathname}` : "launch pressed, still on the builder");
  } else step(`launch button disabled: ${await p.locator("main").innerText().then((t) => t.slice(-400))}`);
} else step("Continue to launch was disabled by the review");

const after = (await p.locator("main").innerText().catch(() => "")).replace(/\n{3,}/g, "\n\n");
await p.screenshot({ path: join(outDir, "after-build.png"), fullPage: true });
const metaLog = await (await fetch(`${META}/__log`)).json();
const aiLog = await (await fetch(`${AI}/__log`)).json();
writeFileSync(join(outDir, "06-build.json"), JSON.stringify({
  label: "Built through the real app (signed in → draft → review → Launch campaign) against a RECORDING stand-in for Meta. Every request below is what MAIRO sent; tokens removed. Nothing reached Meta.",
  built, finalUrl: new URL(p.url()).pathname, steps, errors,
  screens: { review: reviewText.slice(0, 6000), launch: launchText.slice(0, 4000), after: after.slice(0, 4000) },
  metaRequests: metaLog,
  metaWrites: metaLog.filter((r) => r.method !== "GET"),
  aiCalls: aiLog,
}, null, 2));
console.log(`  ${metaLog.filter((r) => r.method !== "GET").length} writes, ${metaLog.length} Meta requests, ${aiLog.length} AI calls, ${errors.length} errors`);
await b.close();
