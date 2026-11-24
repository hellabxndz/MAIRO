// A local stand-in for Anthropic's Messages API, for browser tests of flows
// that ask MAIRO's AI something on the way (attaching a creative writes a
// concept and runs the safety reviews). The app talks to it only when started
// with ANTHROPIC_BASE_URL=http://localhost:<port>/v1 and a dummy key. Nothing
// here reaches Anthropic, and nothing it says is real.
//
// Structured requests are answered from their own JSON schema (first enum
// value, so safety verdicts read APPROVE); plain ones with a fixed concept in
// the "**Headline:**" shape parseAdCopy reads. Every request body is kept so a
// test can check what MAIRO sent: GET /requests.
//
//   node scripts/e2e/fake-ai.mjs 12114

import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 12114);
const seen = [];

function fake(schema) {
  if (!schema || typeof schema !== "object") return "Example";
  if (schema.anyOf || schema.oneOf) return fake((schema.anyOf ?? schema.oneOf).find((s) => s.type !== "null") ?? {});
  if (schema.enum) return schema.enum[0];
  const type = Array.isArray(schema.type) ? schema.type.find((t) => t !== "null") : schema.type;
  if (type === "object" || schema.properties) {
    return Object.fromEntries(Object.entries(schema.properties ?? {}).map(([k, v]) => [k, fake(v)]));
  }
  if (type === "array") return Array.from({ length: Math.max(schema.minItems ?? 1, 1) }, () => fake(schema.items));
  if (type === "number" || type === "integer") return schema.minimum ?? 80;
  if (type === "boolean") return true;
  return "Example";
}

const CONCEPT = "**Headline:** Fake headline from the test AI\n\n**Primary text:** Fake primary text from the test AI.\n\n**Call to action:** Learn more";

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  if (req.method === "GET" && url.pathname === "/requests") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify(seen));
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  let body = {};
  try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch {}
  seen.push(body);
  let content;
  let stop = "end_turn";
  const tool = body.tools?.find((t) => t.name === body.tool_choice?.name) ?? body.tools?.[0];
  if (body.output_format?.schema) content = [{ type: "text", text: JSON.stringify(fake(body.output_format.schema)) }];
  else if (tool?.input_schema) {
    content = [{ type: "tool_use", id: `toolu_${seen.length}`, name: tool.name, input: fake(tool.input_schema) }];
    stop = "tool_use";
  } else content = [{ type: "text", text: CONCEPT }];
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ id: `msg_${seen.length}`, type: "message", role: "assistant", model: body.model ?? "test", content, stop_reason: stop, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } }));
}).listen(port, () => console.log(`fake AI on ${port}`));
