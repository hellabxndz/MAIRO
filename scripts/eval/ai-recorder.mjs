// MAIRO evaluation: records every request MAIRO's AI code sends to Anthropic.
//
// Start the app (or the eval scripts) with ANTHROPIC_BASE_URL=http://localhost:<port>/v1.
//
// - With a real ANTHROPIC_API_KEY, each request is passed on to
//   api.anthropic.com unchanged and the real answer is recorded beside it.
// - With ANTHROPIC_API_KEY=eval-record-only (no key available), nothing is
//   sent anywhere: the request is recorded and answered with an
//   authentication error, so MAIRO's own production fallback runs and the
//   evaluation shows exactly that — never an invented AI answer.
//
//   node scripts/eval/ai-recorder.mjs 12117
//
//   GET /__log    every request (and real response, when there was one); keys removed
//   POST /__reset

import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 12117);
const RECORD_ONLY = "eval-record-only";
let log = [];

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  let raw = "";
  for await (const c of req) raw += c;
  if (url.pathname === "/__log") { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify(log)); }
  if (url.pathname === "/__reset") { log = []; res.writeHead(200); return res.end("{}"); }

  let request;
  try { request = JSON.parse(raw); } catch { request = { raw }; }
  const key = String(req.headers["x-api-key"] ?? "");
  const entry = { at: new Date().toISOString(), path: url.pathname, model: request.model ?? null, request, mode: key && key !== RECORD_ONLY ? "live" : "record-only" };
  log.push(entry);

  if (entry.mode === "record-only") {
    const body = { type: "error", error: { type: "authentication_error", message: "MAIRO evaluation: no Anthropic API key in this environment, so this request was recorded and not sent." } };
    entry.response = body;
    res.writeHead(401, { "content-type": "application/json" });
    return res.end(JSON.stringify(body));
  }

  const started = Date.now();
  try {
    const upstream = await fetch(`https://api.anthropic.com${url.pathname}`, {
      method: req.method,
      headers: Object.fromEntries(
        Object.entries(req.headers).filter(([k]) => ["x-api-key", "anthropic-version", "anthropic-beta", "content-type"].includes(k)),
      ),
      body: raw || undefined,
    });
    const text = await upstream.text();
    entry.status = upstream.status;
    entry.ms = Date.now() - started;
    try { entry.response = JSON.parse(text); } catch { entry.response = { raw: text.slice(0, 20000) }; }
    res.writeHead(upstream.status, { "content-type": upstream.headers.get("content-type") ?? "application/json" });
    res.end(text);
  } catch (error) {
    entry.status = 502;
    entry.response = { error: String(error).slice(0, 300) };
    res.writeHead(502, { "content-type": "application/json" });
    res.end(JSON.stringify({ type: "error", error: { type: "api_error", message: "Recorder could not reach Anthropic." } }));
  }
}).listen(port, () => console.log(`MAIRO eval: AI recorder on ${port}`));
