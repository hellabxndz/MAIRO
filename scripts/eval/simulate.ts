// MAIRO evaluation, part 2: thirty days of SIMULATED results through MAIRO's
// real daily review (refreshDecisions: rules, Strategy Engine, Performance
// Coach, guardrails, Autopilot, Intelligence), its notifications and its
// weekly and monthly reports — for one simulated business.
//
// Every figure fed in is synthetic and labelled. Meta is the recording
// stand-in (nothing reaches Meta); emails and texts are captured in this
// process before any network call (nothing is sent); LOCAL database only.
//
//   npx tsx scripts/eval/simulate.ts <scenario.json> <outDir> <variant A|B> <mode manual|autopilot>
//   A: MAIRO-hosted form, no pixel — Meta reports clicks only; leads arrive in MAIRO's own lead table
//   B: the same, plus a Meta pixel reporting each lead (offsite_conversion.fb_pixel_lead, lead)
//   C: diagnostic — leads also reported as the aggregate offsite_conversion action MAIRO's figures read

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ownerEconomics } from "./owner-answers";

const [scenarioPath, outDir, variant = "A", mode = "manual"] = process.argv.slice(2);
const META = process.env.EVAL_META_URL ?? "http://localhost:12118";
const AI = process.env.EVAL_AI_URL ?? "http://localhost:12117";
process.env.META_FAKE_GRAPH = META;
process.env.ANTHROPIC_BASE_URL = `${AI}/v1`;
if (!process.env.ANTHROPIC_API_KEY?.trim()) process.env.ANTHROPIC_API_KEY = "eval-record-only";
// Message providers "configured" with dummy values so MAIRO composes and
// sends — and every send is caught below before it can leave this process.
Object.assign(process.env, { RESEND_API_KEY: "eval-capture", EMAIL_FROM: "MAIRO <eval@example.test>", TWILIO_ACCOUNT_SID: "ACeval", TWILIO_AUTH_TOKEN: "eval", TWILIO_FROM_NUMBER: "+15005550006" });

const captured: { at: string; channel: "email" | "sms"; to: string; subject?: string; body: string }[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.includes("api.resend.com")) {
    const b = JSON.parse(String(init?.body ?? "{}"));
    captured.push({ at: new Date().toISOString(), channel: "email", to: String(b.to), subject: b.subject, body: b.text ?? b.html ?? "" });
    return new Response(JSON.stringify({ id: "captured" }), { status: 200, headers: { "content-type": "application/json" } });
  }
  if (url.includes("api.twilio.com")) {
    const b = new URLSearchParams(String(init?.body ?? ""));
    captured.push({ at: new Date().toISOString(), channel: "sms", to: b.get("To") ?? "", body: b.get("Body") ?? "" });
    return new Response(JSON.stringify({ sid: "SMcaptured", status: "queued" }), { status: 201, headers: { "content-type": "application/json" } });
  }
  if (/^https?:\/\/(?!localhost|127\.0\.0\.1)/.test(url) && !url.includes("mairo.io")) {
    // Anything else external (a landing-page probe of a simulated site) gets a plain page, never the internet.
    return new Response("<html><body>Simulated page</body></html>", { status: 200, headers: { "content-type": "text/html" } });
  }
  return realFetch(input as never, init);
}) as typeof fetch;

// A simulated clock: MAIRO's own code reads "now" at each checkpoint.
const RealDate = Date;
let offsetMs = 0;
class SimDate extends RealDate {
  constructor(...a: unknown[]) {
    if (a.length === 0) super(RealDate.now() + offsetMs);
    else super(...(a as [number]));
  }
  static now() { return RealDate.now() + offsetMs; }
}
(globalThis as unknown as { Date: DateConstructor }).Date = SimDate as unknown as DateConstructor;

const DAY = 86_400_000;
const s = JSON.parse(readFileSync(scenarioPath, "utf8"));
mkdirSync(outDir, { recursive: true });

// Day 0 is 30 days ago, so "Day 30" is today and real dates line up with Meta-style windows.
const today = RealDate.UTC(new RealDate().getUTCFullYear(), new RealDate().getUTCMonth(), new RealDate().getUTCDate());
const D0 = today - 30 * DAY;
const dayDate = (n: number) => new RealDate(D0 + n * DAY).toISOString().slice(0, 10);

type Row = { spend: number; impressions: number; reach: number; clicks: number; leads: number };
/** SIMULATED daily results per ad. $50/day budget; total stays under the monthly budget. */
function syntheticDay(n: number): [Row, Row] {
  const budget = Math.round((s.monthlyBudgetUsd / 30) * 100) / 100;
  const half = budget / 2;
  if (n === 0) return [{ spend: half / 2, impressions: 450, reach: 430, clicks: 3, leads: 0 }, { spend: half / 2, impressions: 400, reach: 390, clicks: 3, leads: 0 }];
  if (n <= 2) return [{ spend: half, impressions: 1900, reach: 1750, clicks: 20, leads: 0 }, { spend: half, impressions: 1800, reach: 1650, clicks: 17, leads: 0 }];
  if (n <= 6) return [{ spend: half, impressions: 2000, reach: 1700, clicks: 30, leads: 1 }, { spend: half, impressions: 1500, reach: 1350, clicks: 9, leads: n === 5 ? 1 : 0 }];
  if (n <= 9) return [{ spend: half, impressions: 2000, reach: 1500, clicks: 28, leads: n === 8 ? 0 : 1 }, { spend: half, impressions: 1450, reach: 1250, clicks: 9, leads: 0 }];
  if (n <= 13) return [{ spend: half, impressions: 1900, reach: 1200, clicks: 25, leads: n % 2 === 0 ? 1 : 0 }, { spend: half, impressions: 1400, reach: 1200, clicks: 8, leads: 0 }];
  // Days 14–17: the winner still clicks well while the same people see it more often.
  if (n <= 17) return [{ spend: half, impressions: 1900, reach: 700 - (n - 14) * 60, clicks: 25, leads: n % 3 === 0 ? 1 : 0 }, { spend: half, impressions: 1400, reach: 1150, clicks: 8, leads: n === 17 ? 1 : 0 }];
  // Days 18–24: creative fatigue — frequency high, click rate roughly halves.
  // (Correction to the baseline data: it dropped clicks as one step on day 14,
  // so no 3-day vs 4-day window could ever see a decline by day 21.)
  if (n <= 24) return [{ spend: half, impressions: 1850, reach: 420, clicks: 12, leads: n === 18 || n === 22 ? 1 : 0 }, { spend: half, impressions: 1400, reach: 1100, clicks: 8, leads: 0 }];
  // Day 25 on: tracking breaks — clicks carry on, no lead is recorded anywhere.
  return [{ spend: half, impressions: 1850, reach: 400, clicks: 12, leads: 0 }, { spend: half, impressions: 1400, reach: 1050, clicks: 9, leads: 0 }];
}

const CHECKPOINTS: { day: number; scenario: string }[] = [
  { day: 1, scenario: "Campaign launched; insufficient performance data." },
  { day: 3, scenario: "Ads have impressions and clicks but no leads." },
  { day: 7, scenario: "One ad generates affordable leads; the other performs poorly." },
  { day: 10, scenario: "Cost per lead begins increasing." },
  { day: 14, scenario: "The customer reports that most leads are not qualified (marked in MAIRO's lead inbox)." },
  { day: 21, scenario: "The winning ad shows creative fatigue (frequency up, click rate down)." },
  { day: 25, scenario: "Lead tracking stops reporting (clicks continue, no leads recorded)." },
  { day: 30, scenario: "Month end: evaluate the month and plan the next." },
];

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");
  const { db } = await import("../../src/lib/db");
  const { saveMetaConnection } = await import("../../src/lib/meta/connection");
  const { withGraphTransport } = await import("../../src/lib/meta/client");
  const { refreshDecisions } = await import("../../src/lib/decisions/run");
  const { detectFor } = await import("../../src/lib/notifications/detect");
  const { generateWeeklyReport } = await import("../../src/lib/reports/weekly");
  const { monthlyReport, reportAsText, currentMonth } = await import("../../src/lib/reports/monthly");
  const creatives = JSON.parse(readFileSync(join(outDir, "..", "04-creatives.json"), "utf8"));
  // The audience MAIRO's plan gave this business (ages, special category), so the simulated campaign is the one it would build.
  const planned = JSON.parse(readFileSync(join(outDir, "..", "03-campaign-plan.json"), "utf8")).finalPlan ?? {};

  const org = `zz-eval-sim-${s.id}-${variant}-${mode}`.toLowerCase();
  const campaignId = `${org}-c1`;
  const extCampaign = `simc_${s.id}_${variant}_${mode}`.replace(/-/g, "_");
  const ads = [`${extCampaign}_ad0`, `${extCampaign}_ad1`];
  await db.organization.deleteMany({ where: { id: org } });
  await db.user.deleteMany({ where: { email: `${org}@example.test` } });
  const launched = new RealDate(D0);
  await db.organization.create({
    data: { id: org, name: s.businessName, industry: s.industry, phone: s.phone, website: s.website, subscriptionTier: mode === "autopilot" ? "SCALE_V2" : "PRO", subscriptionStatus: "active", hasPaid: true, currentPeriodEnd: new RealDate(today + 20 * DAY), createdAt: launched },
  });
  const user = await db.user.create({ data: { email: `${org}@example.test`, name: "Eval Owner", role: "CLIENT", organizationId: org } });
  // The owner has verified a phone and agreed to texts, so MAIRO's SMS path runs (captured, never sent).
  await db.smsPreference.create({ data: { organizationId: org, phone: "+13055550100", verifiedAt: launched, consentAt: launched, consentText: "SIMULATED consent for the MAIRO evaluation" } as never });
  await db.organizationMember.create({ data: { organizationId: org, userId: user.id, role: "OWNER" } });
  await saveMetaConnection({ organizationId: org, metaAdAccountId: "act_eval", pageId: "eval-page", pageName: s.businessName, accessToken: "eval-token-not-real", tokenExpiresAt: null });
  // The owner's answers to "What a customer is worth" at sign-up.
  const economics = ownerEconomics(s);
  await db.onboardingIntake.create({ data: { organizationId: org, primaryGoal: s.goal, monthlyBudgetCents: s.monthlyBudgetUsd * 100, offering: s.offering, targetAudience: s.customer, customerLocation: s.location.label, economicsJson: economics ? JSON.stringify(economics) : null } });
  if (mode === "autopilot") {
    // The owner's ceiling = the authorised budget, so Autopilot can never plan past it.
    await db.autoOptimizeSettings.create({ data: { organizationId: org, level: "AUTOPILOT", enabled: true, maxDailyBudgetCents: Math.round((s.monthlyBudgetUsd / 30) * 100) } });
  }
  const dirs = creatives.directions ?? [];
  const daily = Math.round((s.monthlyBudgetUsd / 30) * 100);
  await db.mairoCampaign.create({
    data: {
      id: campaignId, organizationId: org, name: `${s.businessName} — Enquiries`, objective: s.goal, status: "ACTIVE", totalDailyBudgetCents: daily,
      destinationType: s.destination === "LEAD_FORM" ? "LEAD_FORM" : s.destination, destinationUrl: s.destination === "LEAD_FORM" ? "https://www.mairo.io/f/sim" : s.website,
      destinationPhone: s.destination === "PHONE_CALL" ? s.phone : null, leadFormDelivery: planned.leadFormDelivery ?? "HOSTED_PAGE",
      geoLabel: s.location.label, geoRadius: s.location.radiusMiles ?? undefined, ageMin: planned.ageMin ?? 25, ageMax: planned.ageMax ?? 65, specialAdCategory: planned.specialAdCategory ?? null,
      launchApprovedAt: launched, createdAt: launched,
      ads: { create: [0, 1].map((i) => ({ position: i, kind: "IMAGE", headline: dirs[i]?.headline ?? `Ad ${i + 1}`, primaryText: [dirs[i]?.hook, dirs[i]?.body].filter(Boolean).join(" ") || null, imageUrl: "https://www.mairo.io/sim.jpg" })) },
      platformCampaigns: { create: { platform: "META", status: "ACTIVE", externalCampaignId: extCampaign, externalAdGroupId: `${extCampaign}_set`, externalAdId: ads[0], extraExternalAdIds: [ads[1]], budgetPercent: 100, dailyBudgetCents: daily, createdAt: launched } },
    } as never,
  });

  const perf: { leadActions: string[]; ads: Record<string, { campaignId: string; days: Record<string, Row> }> } = {
    // A: no Meta lead actions. B: Meta's pixel lead types as documented.
    // C (diagnostic): the aggregate "offsite_conversion" type, the one MAIRO's
    // conversions figure reads — shows what MAIRO does once it can see leads.
    // A call ad's results are calls, reported the way Meta reports them.
    leadActions: s.destination === "PHONE_CALL" && variant !== "A"
      ? ["click_to_call_native_call_placed"]
      : variant === "B" ? ["lead", "offsite_conversion.fb_pixel_lead"] : variant === "C" ? ["offsite_conversion", "offsite_conversion.fb_pixel_lead", "lead"] : [],
    ads: { [ads[0]]: { campaignId: extCampaign, days: {} }, [ads[1]]: { campaignId: extCampaign, days: {} } },
  };
  let leadsSeeded = 0;
  const results: unknown[] = [];

  for (const cp of CHECKPOINTS) {
    // Results for every whole day before the checkpoint.
    for (let n = 0; n < cp.day; n++) {
      const [a, b] = syntheticDay(n);
      perf.ads[ads[0]].days[dayDate(n)] = a;
      perf.ads[ads[1]].days[dayDate(n)] = b;
    }
    await fetch(`${META}/__perf`, { method: "POST", body: JSON.stringify(perf) });
    // The leads themselves arrive in MAIRO's own inbox (its hosted form), attributed to the campaign.
    const wanted: { n: number }[] = [];
    for (let n = 0; n < cp.day; n++) { const [a, b] = syntheticDay(n); for (let k = 0; k < a.leads + b.leads; k++) wanted.push({ n }); }
    // A call goes to the business's phone, not MAIRO's inbox: nothing to seed
    // (and no lead for the owner to mark — the day-14 junk-lead event doesn't apply).
    for (const w of s.destination === "PHONE_CALL" ? [] : wanted.slice(leadsSeeded)) {
      // Where the lead arrives: Meta's instant form (pulled into MAIRO) or MAIRO's hosted page.
      const instant = s.destination === "LEAD_FORM" && planned.leadFormDelivery === "META_NATIVE";
      await db.lead.create({ data: { organizationId: org, mairoCampaignId: campaignId, source: instant ? "META_INSTANT" : "MAIRO_FORM", externalLeadId: instant ? `sim_lead_${org}_${leadsSeeded}_${w.n}_${Math.random().toString(36).slice(2, 8)}` : null, answersJson: JSON.stringify({ name: "SIMULATED lead", message: "Need a couch and a fridge removed" }), status: "NEW", createdAt: new RealDate(D0 + w.n * DAY + 15 * 3600_000) } as never });
    }
    leadsSeeded = s.destination === "PHONE_CALL" ? 0 : wanted.length;
    if (cp.day === 14) {
      // SIMULATED owner feedback: most leads not qualified.
      const leads = await db.lead.findMany({ where: { organizationId: org }, orderBy: { createdAt: "asc" }, select: { id: true } });
      for (const [i, l] of leads.entries()) {
        const status = i % 4 === 0 ? "QUALIFIED" : i % 4 === 1 ? "SPAM" : "LOST";
        await db.lead.update({ where: { id: l.id }, data: { status, statusChangedAt: new RealDate(D0 + 14 * DAY) } as never });
      }
    }

    const now = new RealDate(D0 + cp.day * DAY + 15 * 3600_000);
    offsetMs = now.getTime() - RealDate.now();
    const metaBefore = ((await (await fetch(`${META}/__log`)).json()) as unknown[]).length;
    const sentBefore = captured.length;
    const startedAt = new RealDate();
    let refresh: unknown;
    let detect: unknown;
    try {
      refresh = await withGraphTransport({ fetch: globalThis.fetch, record: false }, () => refreshDecisions(org, { force: true, now }));
    } catch (error) {
      refresh = { error: String(error instanceof Error ? error.message : error).slice(0, 500) };
    }
    try {
      detect = await withGraphTransport({ fetch: globalThis.fetch, record: false }, () => detectFor(org));
    } catch (error) {
      detect = { error: String(error instanceof Error ? error.message : error).slice(0, 500) };
    }
    const metaLog = ((await (await fetch(`${META}/__log`)).json()) as { method: string; path: string; params: unknown }[]).slice(metaBefore);
    const decisions = await db.mairoDecision.findMany({ where: { organizationId: org }, orderBy: { createdAt: "asc" } });
    const runs = await db.agentRun.findMany({ where: { organizationId: org, startedAt: { gte: startedAt } }, orderBy: { startedAt: "asc" }, select: { agent: true, task: true, status: true, summary: true, detail: true } });
    const insights = await db.mairoInsight.findMany({ where: { organizationId: org }, orderBy: { createdAt: "desc" }, take: 12 });
    const reports = await db.intelligenceReport.findMany({ where: { organizationId: org }, take: 1 });
    const notes = await db.notification.findMany({ where: { organizationId: org }, orderBy: { createdAt: "asc" } });
    const cum = Object.fromEntries(ads.map((ad) => [ad, Object.values(perf.ads[ad].days).reduce((t, r) => ({ spend: t.spend + r.spend, impressions: t.impressions + r.impressions, clicks: t.clicks + r.clicks, leads: t.leads + r.leads }), { spend: 0, impressions: 0, clicks: 0, leads: 0 })]));
    results.push({
      day: cp.day, scenario: cp.scenario, simulatedNow: now.toISOString(),
      syntheticDataFed: { label: "SIMULATED", throughDay: cp.day - 1, cumulativeByAd: cum, leadsInMairoInbox: leadsSeeded, metaReportsLeads: variant !== "A", leadActionTypes: perf.leadActions },
      refreshResult: refresh, notificationsDetect: detect,
      decisions: decisions.map((d) => ({ at: d.createdAt, status: d.status, kind: d.kind, category: d.category, source: d.source, title: d.title, noticed: d.noticed, whyItMatters: d.whyItMatters, recommendation: d.recommendation, impact: d.impact, risk: d.risk, confidence: d.confidence, automationAction: d.automationAction, evidence: JSON.parse(d.evidenceJson ?? "[]"), changes: JSON.parse(d.changesJson ?? "[]"), result: d.resultJson ? JSON.parse(d.resultJson) : null })),
      agentRuns: runs, insights: insights.map((i) => ({ type: i.type, severity: i.severity, title: i.title, happened: i.happened, whyItMatters: i.whyItMatters, recommendation: i.recommendation, ifApproved: i.ifApproved })),
      intelligenceReport: reports[0] ? JSON.parse(reports[0].reportJson) : null,
      notifications: notes.map((n) => ({ at: n.createdAt, kind: n.kind, title: n.title, body: n.body, sms: (n as Record<string, unknown>).smsBody ?? null })),
      messagesSent: captured.slice(sentBefore),
      metaRequests: metaLog, metaWrites: metaLog.filter((r) => r.method !== "GET"),
    });
    console.log(`  day ${cp.day}: ${decisions.filter((d) => d.status === "PENDING").length} pending decisions, ${metaLog.filter((r) => r.method !== "GET").length} Meta writes, ${captured.length - sentBefore} messages`);
  }

  // Weekly report (the last full week) and the month's report, as MAIRO writes them.
  offsetMs = 0;
  let weekly: unknown; let monthly: unknown;
  try {
    const week = { since: new RealDate(today - 7 * DAY), until: new RealDate(today - DAY) };
    weekly = await withGraphTransport({ fetch: globalThis.fetch, record: false }, () => generateWeeklyReport(org, week));
  } catch (error) { weekly = { error: String(error instanceof Error ? error.message : error).slice(0, 500) }; }
  try {
    const m = await withGraphTransport({ fetch: globalThis.fetch, record: false }, () => monthlyReport(org, currentMonth(new RealDate(today + 12 * 3600_000)) as never));
    monthly = { report: m, asText: m ? reportAsText(m as never, s.businessName) : null };
  } catch (error) { monthly = { error: String(error instanceof Error ? error.message : error).slice(0, 500) }; }

  writeFileSync(join(outDir, `08-simulation-${variant}-${mode}.json`), JSON.stringify({
    label: `SIMULATED 30 days (variant ${variant}: ${variant === "A" ? "hosted form, no pixel — Meta sees clicks only" : variant === "B" ? "hosted form + pixel reporting leads to Meta (documented action types)" : "diagnostic — leads also as the aggregate offsite_conversion action"}; ${mode}) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.`,
    organization: org, launchedOn: dayDate(0), checkpoints: results, weeklyReport: weekly, monthlyReport: monthly, allMessagesCaptured: captured,
  }, null, 2));
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
