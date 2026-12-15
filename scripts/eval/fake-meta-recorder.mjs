// MAIRO evaluation: a local stand-in for Meta's Graph API that RECORDS every
// request MAIRO makes and answers like an empty, healthy ad account. Nothing
// here reaches Meta; nothing is created, published or spent.
//
// The app talks to it only when started with META_FAKE_GRAPH=http://localhost:<port>
// (honoured off Vercel and for loopback only — src/lib/meta/client.ts).
//
//   node scripts/eval/fake-meta-recorder.mjs 12118
//
// Control endpoints (not Meta's):
//   GET  /__log            every request so far, access tokens removed
//   POST /__reset          forget the log
//   POST /__perf           synthetic results: { leadActions?: string[], ads: { [adId]: { campaignId, days: { "YYYY-MM-DD": { spend, impressions, reach, clicks, leads } } } } }
//   POST /__geo            { key, name, region, country } answered for location searches

import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 12118);
let log = [];
let perf = { ads: {} };
let geo = { key: "2421836", name: "Miami", region: "Florida", country_code: "US", type: "city" };
let seq = 0;
const id = (p) => `${p}${Date.now().toString().slice(-6)}${String(++seq).padStart(3, "0")}`;

const send = (res, body, status = 200) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

function redact(params) {
  const out = {};
  for (const [k, v] of Object.entries(params)) out[k] = /access_token|appsecret_proof|client_secret/.test(k) ? "[redacted]" : v;
  return out;
}

function parseMaybeJson(v) {
  if (typeof v !== "string") return v;
  const t = v.trim();
  if (!(t.startsWith("{") || t.startsWith("["))) return v;
  try {
    return JSON.parse(t);
  } catch {
    return v;
  }
}

function sum(rows) {
  const t = { spend: 0, impressions: 0, reach: 0, clicks: 0, leads: 0 };
  for (const r of rows) for (const k of Object.keys(t)) t[k] += Number(r[k] ?? 0);
  return t;
}

function insightRow(t, extra) {
  const ctr = t.impressions ? (t.clicks / t.impressions) * 100 : 0;
  return {
    ...extra,
    spend: t.spend.toFixed(2),
    impressions: String(t.impressions),
    reach: String(Math.round(t.reach)),
    clicks: String(t.clicks),
    ctr: ctr.toFixed(4),
    cpc: t.clicks ? (t.spend / t.clicks).toFixed(4) : undefined,
    cpm: t.impressions ? ((t.spend / t.impressions) * 1000).toFixed(4) : undefined,
    // Which action types carry the leads is part of the scenario (perf.leadActions):
    // none for a MAIRO-hosted form with no pixel, Meta's pixel lead types otherwise.
    actions: t.leads ? (perf.leadActions ?? ["lead"]).map((action_type) => ({ action_type, value: String(t.leads) })) : [],
  };
}

function rowsFor(adId, range) {
  const days = perf.ads[adId]?.days ?? {};
  return Object.entries(days)
    .filter(([d]) => (!range || (d >= range.since && d <= range.until)))
    .map(([, r]) => r);
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  let raw = "";
  for await (const c of req) raw += c;

  if (url.pathname === "/__log") return send(res, log);
  if (url.pathname === "/__reset") { log = []; return send(res, { ok: true }); }
  if (url.pathname === "/__perf") { perf = JSON.parse(raw || "{}"); return send(res, { ok: true, ads: Object.keys(perf.ads ?? {}).length }); }
  if (url.pathname === "/__geo") { geo = { ...geo, ...JSON.parse(raw || "{}") }; return send(res, geo); }

  const path = url.pathname.replace(/^\/v\d+\.\d+/, "");
  const query = Object.fromEntries(url.searchParams.entries());
  let body = {};
  const type = req.headers["content-type"] ?? "";
  if (raw && type.includes("json")) { try { body = JSON.parse(raw); } catch { body = { raw }; } }
  else if (raw) body = Object.fromEntries(new URLSearchParams(raw).entries());
  const params = Object.fromEntries(Object.entries({ ...query, ...body }).map(([k, v]) => [k, parseMaybeJson(v)]));
  const entry = { at: new Date().toISOString(), method: req.method, path, params: redact(params) };
  log.push(entry);

  const fields = String(query.fields ?? "");
  const reply = (b, status = 200) => { entry.response = b; return send(res, b, status); };

  // --- writes: accepted with new ids (nothing exists anywhere) ---
  if (req.method === "POST" || req.method === "DELETE") {
    if (/\/act_[^/]+\/campaigns$/.test(path)) return reply({ id: id("sim_cmp_") });
    if (/\/act_[^/]+\/adsets$/.test(path)) return reply({ id: id("sim_set_") });
    if (/\/act_[^/]+\/adcreatives$/.test(path)) return reply({ id: id("sim_cre_") });
    if (/\/act_[^/]+\/ads$/.test(path)) return reply({ id: id("sim_ad_") });
    if (/\/act_[^/]+\/adimages$/.test(path)) return reply({ images: { "image.jpg": { hash: id("hash"), url: "https://sim.example/image.jpg" } } });
    if (/\/act_[^/]+\/advideos$/.test(path)) return reply({ id: id("sim_vid_") });
    if (/\/leadgen_forms$/.test(path)) return reply({ id: id("sim_form_") });
    if (/\/act_[^/]+\/customaudiences$/.test(path)) return reply({ id: id("sim_aud_") });
    if (/\/act_[^/]+\/adspixels$/.test(path)) return reply({ id: id("sim_px_") });
    return reply({ success: true });
  }

  // --- reads ---
  if (path === "/me/permissions") {
    // SIMULATED: the owner pressed "Allow instant forms" (pages_manage_ads,
    // leads_retrieval, pages_manage_metadata) and "Allow access to my Instagram posts".
    return reply({ data: ["ads_management", "pages_show_list", "pages_read_engagement", "business_management", "instagram_basic", "pages_manage_ads", "leads_retrieval", "pages_manage_metadata"].map((permission) => ({ permission, status: "granted" })) });
  }
  if (path === "/me/adaccounts") return reply({ data: [{ id: "act_eval", name: "Eval ad account", account_status: 1 }] });
  if (path === "/me/accounts") return reply({ data: [{ id: "eval-page", name: "Eval Page" }] });
  if (path === "/search" || /\/act_[^/]+\/targetingsearch$/.test(path)) {
    return reply({ data: [{ key: geo.key, name: geo.name, type: geo.type ?? "city", country_code: geo.country_code, region: geo.region, supports_city: true, supports_region: true }] });
  }
  if (/\/(delivery_estimate|reachestimate)$/.test(path)) {
    return reply({ data: [{ estimate_ready: true, estimate_dau: 410000, estimate_mau_lower_bound: 900000, estimate_mau_upper_bound: 1100000, users_lower_bound: 900000, users_upper_bound: 1100000 }] });
  }
  if (/\/insights$/.test(path)) {
    const range = query.time_range ? JSON.parse(query.time_range) : null;
    const level = query.level ?? "campaign";
    const owner = path.split("/")[1];
    const ads = Object.entries(perf.ads ?? {});
    if (level === "ad") {
      const mine = ads.filter(([, a]) => a.campaignId === owner);
      return reply({ data: mine.map(([adId]) => insightRow(sum(rowsFor(adId, range)), { ad_id: adId })).filter((r) => Number(r.impressions) > 0) });
    }
    let wanted = null;
    if (query.filtering) {
      try { wanted = JSON.parse(query.filtering).find((f) => f.field === "campaign.id")?.value ?? null; } catch { wanted = null; }
    }
    const byCampaign = new Map();
    for (const [adId, a] of ads) {
      if (wanted && !wanted.includes(a.campaignId)) continue;
      byCampaign.set(a.campaignId, [...(byCampaign.get(a.campaignId) ?? []), ...rowsFor(adId, range)]);
    }
    return reply({ data: [...byCampaign.entries()].map(([cid, rows]) => insightRow(sum(rows), { campaign_id: cid })).filter((r) => Number(r.impressions) > 0) });
  }
  if (/^\/act_[^/]+$/.test(path)) {
    return reply({ id: path.slice(1), account_id: path.slice(5), name: "Eval ad account", currency: "USD", account_status: 1, disable_reason: 0, timezone_name: "America/New_York", amount_spent: "0", spend_cap: "0", balance: "0", funding_source: "sim-fs", funding_source_details: { id: "sim-fs", type: 1, display_string: "Visa ****4242" }, is_prepay_account: false, business: { id: "sim-biz", name: "Eval business" } });
  }
  // Batched review read (GET /?ids=a,b&fields=effective_status,…): every ad approved and delivering.
  if ((path === "/" || path === "") && query.ids && /effective_status/.test(fields)) {
    return reply(Object.fromEntries(String(query.ids).split(",").map((id) => [id, { id, effective_status: "ACTIVE" }])));
  }
  if (/^\/[^/]+$/.test(path) && fields.includes("access_token")) return reply({ id: path.slice(1), access_token: "sim-page-token" });
  if (/^\/[^/]+$/.test(path) && /effective_status|review_feedback|ad_review/.test(fields)) return reply({ id: path.slice(1), effective_status: "ACTIVE", status: "ACTIVE", review_feedback: {} });
  if (/\/generatepreviews$/.test(path) || /\/previews$/.test(path)) return reply({ data: [{ body: "<iframe src=\"about:blank\"></iframe>" }] });
  if (/^\/[^/]+$/.test(path)) return reply({ id: path.slice(1), name: "Eval Page", is_published: true, verification_status: "not_verified" });
  return reply({ data: [] });
}).listen(port, () => console.log(`MAIRO eval: recording fake Meta on ${port}`));
