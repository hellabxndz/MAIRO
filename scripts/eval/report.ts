// MAIRO evaluation: turns one run's raw outputs into the founder's report
// (report.md and report.html). Everything quoted comes from the raw files;
// the grades and judgements come from evals/assessment.md, written by the
// evaluator against this evidence.
//
//   npx tsx scripts/eval/report.ts evals/runs/<runId>

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RUN = process.argv[2];
const read = (p: string) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null);
const run = read(join(RUN, "run.json")) ?? {};
const ids: string[] = run.scenarios ?? readdirSync(RUN).filter((d) => existsSync(join(RUN, d, "00-meta.json")));
const md: string[] = [];
const out = (...l: string[]) => md.push(...l);
const esc = (s: unknown) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const block = (v: unknown, lang = "json") => ["```" + lang, typeof v === "string" ? v : JSON.stringify(v, null, 2), "```"];
const cut = (s: unknown, n = 400) => { const t = String(s ?? ""); return t.length > n ? `${t.slice(0, n)}…` : t; };
const money = (n: number | null | undefined) => (n === null || n === undefined || Number.isNaN(n) ? "—" : `$${(Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
const scen = (id: string) => read(join("evals/scenarios", `${id}.json`));
const tag = { ai: "🟦 REAL AI OUTPUT", fallback: "🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)", sim: "🟧 SIMULATED DATA", projected: "🟪 PROJECTED by MAIRO's real payload functions (not sent)", recorded: "⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta)" };

// ---------------------------------------------------------------- header
out(`# MAIRO intelligence evaluation — founder's report`, "");
out(`Run \`${run.runId ?? RUN}\` · code \`${String(run.gitCommit ?? "").slice(0, 10)}\`${run.gitDirty ? " (+ uncommitted changes)" : ""} · Meta Graph API ${run.metaGraphApiVersion ?? "?"} · started ${run.startedAt ?? "?"}`, "");
out(`**AI models MAIRO is configured with:** ${(run.aiModelsConfigured ?? []).map((m: { use: string; model: string }) => `\`${m.model}\` (${m.use})`).join(", ") || "?"}.`, "");
out(run.liveAi
  ? "**AI mode: LIVE.** Every AI step called the real model; each request and answer is in the raw files."
  : "**AI mode: NOT EXECUTED.** No Anthropic API key was available to this evaluation. Every AI step ran MAIRO's real code; its exact request to the model was recorded and answered \"not available\", so the output shown is MAIRO's own production fallback (what a customer sees when the AI is down). No AI output in this report is invented. Re-run with `ANTHROPIC_API_KEY` set to grade the AI itself.", "");
out("Legend:", "", ...Object.values(tag).map((t) => `- ${t}`), "");
out("Nothing in this evaluation reached Meta, spent money, published an ad, or messaged a real person. Businesses and performance are simulated; the database is local.", "");

// A run can carry its own assessment (a re-test); otherwise the baseline grades.
const assessmentPath = existsSync(join(RUN, "assessment.md")) ? join(RUN, "assessment.md") : "evals/assessment.md";
if (existsSync(assessmentPath)) out(readFileSync(assessmentPath, "utf8").trim(), "");

// ---------------------------------------------------------------- per scenario
for (const id of ids) {
  const D = join(RUN, id);
  const s = scen(id);
  if (!s || !existsSync(join(D, "00-meta.json"))) continue;
  const free = read(join(D, "01-free-plan.json"));
  const strat = read(join(D, "02-strategy.json"));
  const plan = read(join(D, "03-campaign-plan.json"));
  const cr = read(join(D, "04-creatives.json"));
  const fin = read(join(D, "05-financial.json"));
  const build = read(join(D, "06-build.json"));
  const finish = read(join(D, "07-finish-build.json"));
  out(`---`, "", `## ${s.businessName} (${s.industry}) — scenario \`${id}\``, "");
  out(`${tag.sim}: ${s.location.label}, ${s.location.radiusMiles ?? "national"}${s.location.radiusMiles ? " mi" : ""}; $${s.monthlyBudgetUsd}/month; goal ${s.goal}; contact: ${s.contactMethods.join(", ")}; average sale $${s.averageTransactionUsd}; margin ${s.marginPercent}%.`, "");

  // 1. business intelligence
  out(`### 1. Business understanding`, "");
  const q = free?.questionsMairoAsks;
  out(`**Questions MAIRO asks this business** (${tag.fallback}): ${q && (q.quick.length + q.full.length) ? [...q.quick, ...q.full].map((x: { ask: string }) => `“${x.ask}”`).join("; ") : "none — every fact it asks for was already given. It never asks for average sale value, margin, close rate, or what makes a lead qualified."}`, "");
  const fp = free?.freePlanRoute?.body;
  out(`**Free AI ad plan** (/api/tools/ad-plan): source = \`${JSON.stringify(fp?.source ?? free?.freePlanRoute)}\`${fp?.plan ? " — " + tag.ai : " — the AI plan was unavailable, so the visitor gets MAIRO's template preview:"}`, "");
  if (fp?.plan) out(...block(fp.plan));
  const pv = free?.preview;
  if (pv) {
    out(`${tag.fallback} preview — plan:`, "", ...block({ plan: pv.plan, strategy: pv.strategy, firstCampaign: pv.firstCampaign, allocation: pv.allocation, tracking: pv.tracking, reasons: pv.reasons, assumed: pv.assumed }));
  }
  out(`**Strategy after sign-up** — ${strat?.output?.ai ? tag.ai : tag.fallback} (\`generateStrategy\` → ${strat?.output?.ai ? "model" : "plainStrategy"}):`, "", ...block(strat?.output?.plan));
  out(`**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): \`${JSON.stringify(strat?.inputsNotCollectedByOnboarding)}\``, "");
  const calls = [...(free?.aiCalls ?? []), ...(strat?.aiCalls ?? [])];
  for (const c of calls) {
    const r = c.request ?? {};
    const sys = typeof r.system === "string" ? r.system : Array.isArray(r.system) ? r.system.map((x: { text?: string }) => x.text).join("\n") : "";
    const user = (r.messages ?? []).map((m: { content: unknown }) => (typeof m.content === "string" ? m.content : (m.content as { text?: string }[]).map((x) => x.text).join("\n"))).join("\n---\n");
    out(`<details><summary>Exact request MAIRO sent to \`${c.model}\` (${c.mode}${c.status ? `, HTTP ${c.status}` : ""})</summary>`, "", ...block(`SYSTEM:\n${cut(sys, 3000)}\n\nUSER:\n${cut(user, 3000)}`, "text"), ...(c.mode === "live" ? block(c.response) : []), "</details>", "");
  }

  // 2. campaign
  out(`### 2. The campaign MAIRO configures`, "");
  out(`Review result (MAIRO's review rules): **${plan?.review?.status}** — ${(plan?.review?.findings ?? []).map((f: { severity: string; title: string }) => `${f.severity}: ${f.title}`).join("; ") || "no findings"}`, "");
  out(`Special ad category chosen: \`${plan?.specialAdCategory?.chosen ?? "none"}\` (expected for this industry: \`${plan?.specialAdCategory?.expectedForIndustry ?? "none"}\`). Niche MAIRO classifies it as: \`${plan?.niche?.id}\` (${plan?.niche?.label}).`, "");
  out(`<details><summary>Form posted to createCampaignAction (planFormEntries)</summary>`, "", ...block(Object.fromEntries((plan?.form ?? []).map(([k, v]: [string, string]) => [k, v]))), "</details>", "");
  out(`**Build through the real app:** ${build ? `${build.built ? "built" : "NOT built"} → \`${build.finalUrl}\`; steps: ${build.steps?.join(" → ")}; page errors: ${build.errors?.length ?? 0}` : "not run"}`, "");
  const writes = [...(build?.metaWrites ?? []), ...((finish?.metaRequests ?? []).filter((r: { method: string }) => r.method !== "GET"))];
  out(`${tag.recorded} — every write MAIRO sent:`, "");
  for (const w of writes) out(`- \`${w.method} ${w.path}\``, "", ...block(w.params));
  if (finish) {
    out(`After launch (MAIRO's lead form + finishHalfBuilt): ${finish.notes?.map((n: string) => `_${n}_`).join(" ")}`, "");
    out(`Campaign state afterwards:`, "", ...block(finish.campaignState));
    for (const p of finish.projected ?? []) out(`${tag.projected}:`, "", ...block({ adSet: p.adSet, adCreative: p.adCreative }));
    if (finish.form) out(`MAIRO's lead form (template):`, "", ...block(finish.form.mairoForm));
  }

  // 3. creatives
  out(`### 3. Creatives`, "");
  out(`${tag.fallback} — suggested-ad directions (MAIRO templates from confirmed facts; no AI):`, "");
  out("| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |", "|---|---|---|---|---|---|---|---|");
  (cr?.directions ?? []).forEach((d: Record<string, string>, i: number) => out(`| ${i + 1} | ${esc(d.title)} | ${esc(d.hook)} | ${esc(cut(d.body, 160))} | ${esc(d.headline)} | ${esc(d.cta)} (${esc(d.ctaType)}) | ${esc(d.format)} | ${esc(cut(d.why, 160))} |`));
  out("", `Facts MAIRO says would unlock more directions: ${(cr?.missingFactsForMore ?? []).map((m: { fact: string; gives: string }) => `${m.fact} → ${m.gives}`).join("; ") || "none"}`, "");
  out(`Image prompts MAIRO would send to the image model (image generation not available here — **no images generated**):`, "", ...(cr?.directions ?? []).map((d: Record<string, string>, i: number) => `${i + 1}. ${cut(d.imagePrompt, 500)}`), "");
  out(`AI ad copy (writeAdCopyOptions): ${cr?.aiAdCopy?.ok ? tag.ai : `NOT EXECUTED — ${esc(cr?.aiAdCopy?.error)}. The customer would see: “${cr?.aiAdCopy?.whatTheCustomerSees}”`}`, "");
  if (cr?.aiAdCopy?.ok) out(...block(cr.aiAdCopy.options));

  // 4. money
  out(`### 4. Money (MAIRO's own calculator, lib/calc/economics.serviceEconomics)`, "");
  out("| Lead → customer | Profit per job | Break-even cost per lead | Leads per job |", "|---|---|---|---|");
  for (const r of fin?.byCloseRate ?? []) {
    const e = r.mairoServiceEconomics?.value ?? r.mairoServiceEconomics;
    out(`| ${Math.round(r.leadToCustomer * 100)}% | ${money(e?.contributionPerJob)} | ${money(e?.breakEvenCpl)} | ${e?.leadsPerJob ? Math.round(e.leadsPerJob * 10) / 10 : "—"} |`);
  }
  out("", `These figures exist only on MAIRO's public calculator page; the strategy, review and optimizer never compute or use them (see assessment).`, "");

  // 5. simulation
  const simDir = join(D, "sim");
  if (existsSync(simDir)) {
    out(`### 5. Thirty simulated days through MAIRO's daily review`, "");
    for (const f of readdirSync(simDir).filter((x) => x.startsWith("08-")).sort()) {
      const sim = read(join(simDir, f));
      out(`#### ${sim.label}`, "");
      out("| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |", "|---|---|---|---|---|---|");
      const seen = new Set<string>();
      for (const c of sim.checkpoints) {
        const cum = Object.values(c.syntheticDataFed.cumulativeByAd) as { spend: number; clicks: number; leads: number }[];
        const fed = `$${cum.reduce((t, a) => t + a.spend, 0).toFixed(0)} spent, ${cum.reduce((t, a) => t + a.clicks, 0)} clicks, ${c.syntheticDataFed.leadsInMairoInbox} leads in MAIRO's inbox; Meta reports leads as ${JSON.stringify(c.syntheticDataFed.leadActionTypes ?? [])}`;
        const fresh = c.decisions.filter((d: { title: string; status: string }) => !seen.has(d.title + d.status));
        fresh.forEach((d: { title: string; status: string }) => seen.add(d.title + d.status));
        out(`| ${c.day} | ${esc(c.scenario)} | ${esc(fed)} | ${esc(fresh.map((d: { title: string; status: string }) => `${d.title} (${d.status})`).join("; ") || "none")} | ${esc(c.metaWrites.map((w: { method: string; path: string; params: unknown }) => `${w.method} ${w.path} ${JSON.stringify(w.params)}`).join("; ") || "none")} | ${esc(c.messagesSent.map((m: { channel: string; subject?: string; body: string }) => `${m.channel}: ${m.subject ?? cut(m.body, 80)}`).join("; ") || "none")} |`);
      }
      out("");
      const all = new Map<string, Record<string, unknown>>();
      for (const c of sim.checkpoints) for (const d of c.decisions) all.set(String(d.title), d);
      for (const d of all.values()) {
        out(`<details><summary>MAIRO's exact recommendation: ${esc(d.title)}</summary>`, "", ...block({ noticed: d.noticed, whyItMatters: d.whyItMatters, recommendation: d.recommendation, impact: d.impact, risk: d.risk, confidence: d.confidence, evidence: d.evidence, changes: d.changes, automationAction: d.automationAction, result: d.result }), "</details>", "");
      }
      const last = sim.checkpoints.at(-1);
      out(`Agents' own words on day 30:`, "", ...(last?.agentRuns ?? []).map((r: { agent: string; task: string; summary: string }) => `- ${r.agent} · ${r.task}: ${r.summary}`), "");
      const ins = last?.insights ?? [];
      if (ins.length) out(`Insights MAIRO Intelligence holds on day 30:`, "", ...ins.map((i: { severity: string; title: string; recommendation: string }) => `- [${i.severity}] ${i.title} — ${i.recommendation ?? ""}`), "");
      out(`Every message MAIRO composed for the owner (captured, not sent):`, "");
      for (const m of sim.allMessagesCaptured ?? []) out(`- **${m.channel.toUpperCase()}** ${m.subject ? `“${m.subject}”` : ""}`, "", ...block(m.body, "text"));
      if (!(sim.allMessagesCaptured ?? []).length) out("- none", "");
      const wk = sim.weeklyReport?.data;
      if (wk) out(`Weekly report (generateWeeklyReport) — at a glance:`, "", ...block({ period: wk.period, resultWord: wk.resultWord, glance: wk.glance?.current, summary: wk.summary ?? wk.plainSummary, attention: wk.attention, next: wk.next ?? wk.nextWeek }));
      if (sim.monthlyReport?.asText) out(`Monthly report (reportAsText):`, "", ...block(sim.monthlyReport.asText, "text"));
      else if (sim.monthlyReport) out(`Monthly report:`, "", ...block(sim.monthlyReport));
    }
  }
}

// ---------------------------------------------------------------- niche comparison
out(`---`, "", `## Does MAIRO adapt by industry?`, "");
out("| Business | Strategy source | Campaign type | Objective sent to Meta | Ad set optimises for (projected) | Destination | Special ad category | Lead-form questions | Ad angles | Review |", "|---|---|---|---|---|---|---|---|---|---|");
for (const id of ids) {
  const D = join(RUN, id); const s = scen(id); if (!s) continue;
  const strat = read(join(D, "02-strategy.json")); const plan = read(join(D, "03-campaign-plan.json")); const cr = read(join(D, "04-creatives.json"));
  const build = read(join(D, "06-build.json")); const finish = read(join(D, "07-finish-build.json"));
  const camp = (build?.metaWrites ?? []).find((w: { path: string }) => /\/campaigns$/.test(w.path));
  const adset = finish?.projected?.[0]?.adSet;
  const form = finish?.form?.mairoForm?.fields?.map((f: { label: string }) => f.label).join(", ");
  out(`| ${esc(s.businessName)} | ${strat?.output?.ai ? "AI" : "fallback"} | ${esc(strat?.output?.plan?.campaignType)} | ${esc(camp?.params?.objective ?? "not sent")} | ${esc(adset?.optimization_goal ?? "—")} | ${esc(plan?.finalPlan?.destinationType)} | ${esc(plan?.specialAdCategory?.chosen ?? "none")}${s.specialAdCategoryExpected ? ` (needs ${s.specialAdCategoryExpected})` : ""} | ${esc(form ?? "—")} | ${esc((cr?.directions ?? []).map((d: { title: string }) => d.title).join(", "))} | ${esc(plan?.review?.status)} |`);
}
out("");
out(`## Raw outputs`, "", `Everything above is quoted from the JSON files in \`${RUN}/\` (one folder per scenario: 01 free plan, 02 strategy, 03 campaign plan, 04 creatives, 05 money, 06 build, 07 after launch, sim/08 thirty days). Screenshots of each review and launch screen are beside them.`, "");

writeFileSync(join(RUN, "report.md"), md.join("\n"));

// ---------------------------------------------------------------- HTML
function inline(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|\s)_([^_<>]{3,})_(?=$|\s|[.,;:])/g, "$1<em>$2</em>");
}
function toHtml(lines: string[]): string {
  const h: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("```")) { const buf: string[] = []; i++; while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]); h.push(`<pre>${buf.join("\n").replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`); continue; }
    if (/^<\/?details|^<summary/.test(l)) { h.push(l.replace(/<summary>(.*)<\/summary>/, (_, t) => `<summary>${inline(t)}</summary>`)); continue; }
    const m = l.match(/^(#{1,4}) (.*)/); if (m) { h.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); continue; }
    if (l.startsWith("|")) { const rows: string[] = []; while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++]); i--; const cells = (r: string) => r.slice(1, -1).split(/(?<!\\)\|/).map((c) => inline(c.trim().replace(/\\\|/g, "|"))); h.push(`<div class="t"><table><thead><tr>${cells(rows[0]).map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(2).map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue; }
    if (/^\s*[-*] /.test(l)) { const items: string[] = []; while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*] /, "")); i--; h.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`); continue; }
    if (/^\d+\. /.test(l)) { const items: string[] = []; while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, "")); i--; h.push(`<ol>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`); continue; }
    if (l.trim() === "---") { h.push("<hr>"); continue; }
    if (l.trim()) h.push(`<p>${inline(l)}</p>`);
  }
  return h.join("\n");
}
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MAIRO evaluation</title>
<style>
:root{--bg:#fbfbfa;--fg:#1c1c1a;--muted:#62625e;--line:#e2e1dc;--code:#f1f0ec;--accent:#2f5d50}
@media (prefers-color-scheme:dark){:root{--bg:#141413;--fg:#ecebe6;--muted:#a3a29c;--line:#34332f;--code:#1f1e1c;--accent:#8fc4b3}}
body{background:var(--bg);color:var(--fg);font:15px/1.6 system-ui,-apple-system,Segoe UI,sans-serif;margin:0}
main{max-width:1100px;margin:0 auto;padding:24px 16px 80px;overflow-wrap:anywhere}
p,li,summary,h1,h2,h3,h4{overflow-wrap:anywhere}
td,th{overflow-wrap:break-word}td:first-child{min-width:110px}
code{word-break:break-word}
h1{font-size:28px;line-height:1.2}h2{margin-top:48px;border-bottom:1px solid var(--line);padding-bottom:6px}h3{margin-top:32px}h4{color:var(--accent)}
pre{background:var(--code);padding:12px;border-radius:8px;overflow:auto;font-size:12.5px;line-height:1.45;white-space:pre-wrap;word-break:break-word}
code{background:var(--code);padding:1px 4px;border-radius:4px;font-size:.92em}
.t{overflow-x:auto}table{border-collapse:collapse;font-size:13px;min-width:100%}th,td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}th{background:var(--code)}
details{border:1px solid var(--line);border-radius:8px;padding:6px 10px;margin:8px 0}summary{cursor:pointer;color:var(--muted)}hr{border:0;border-top:1px solid var(--line);margin:40px 0}
</style></head><body><main>
${toHtml(md.join("\n").split("\n"))}
</main></body></html>`;
writeFileSync(join(RUN, "report.html"), html);
console.log(`report: ${join(RUN, "report.md")} (${md.length} lines), ${join(RUN, "report.html")}`);
