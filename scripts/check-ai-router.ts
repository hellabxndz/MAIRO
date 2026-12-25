// MAIRO's intelligence router: model choice, one call at a time, fallback,
// schema validation, reliability routing, cost records, the MAIRO identity,
// and the Meta Model API request shape.
//
//   npm run check:ai-router        (local database; AI providers are stubbed)
//
// MOCKED, NOT LIVE. No AI provider is called: providers are replaced inside
// this script, and the Meta request is caught before it leaves the process.

import assert from "node:assert/strict";
import { z } from "zod";
import { db } from "../src/lib/db";
import { candidatesFor } from "../src/lib/ai/router/tasks";
import { costMicros, MODELS } from "../src/lib/ai/router/catalog";
import { IDENTITY, resetReliability, routeOrder, routerEnabled, runTask, aiCostByOrganization } from "../src/lib/ai/router/router";
import { ProviderError, providerFor, withProviders, type Provider } from "../src/lib/ai/router/providers";
import { readAudience } from "../src/lib/ai/audience-reading";

const ORG = `airouter-${Date.now()}`;
const schema = z.object({ answer: z.string() });
let passed = 0;
async function check(name: string, fn: () => Promise<void> | void) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}

type Call = { provider: string; model: string; system: string };
function fake(id: "anthropic" | "meta", behave: (model: string) => unknown, calls: Call[], available = true): Provider {
  return {
    id,
    available: () => available,
    async generate(req) {
      calls.push({ provider: id, model: req.model, system: req.system });
      const out = behave(req.model);
      if (out instanceof Error) throw out;
      return { raw: out, inputTokens: 1000, outputTokens: 500 };
    },
  };
}

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");
  console.log("MOCKED tests — AI providers are stubbed; no model is called.\n");
  const saved = { ...process.env };
  process.env.MAIRO_AI_ROUTE_AUDIENCE_READING = "";
  try {
    await check("off by default: production keeps its current AI path", () => {
      assert.equal(routerEnabled({}), false);
      assert.equal(routerEnabled({ MAIRO_AI_ROUTER: "1" }), true);
    });

    await check("today's production model is every task's first choice until an eval says otherwise", () => {
      for (const t of ["campaign-strategy", "campaign-diagnosis", "ad-copy", "creative-safety-review", "audience-reading", "business-analysis", "background-summary"] as const) {
        assert.equal(candidatesFor(t, {})[0], "claude-sonnet-5", t);
      }
    });

    await check("an override re-orders a task, but never below its floor or to an unknown model", () => {
      assert.deepEqual(candidatesFor("audience-reading", { MAIRO_AI_ROUTE_AUDIENCE_READING: "muse-ember-1.1, claude-haiku-5-5" }), ["muse-ember-1.1", "claude-haiku-5-5"]);
      assert.deepEqual(candidatesFor("creative-safety-review", { MAIRO_AI_ROUTE_CREATIVE_SAFETY_REVIEW: "claude-haiku-5-5,muse-ember-1.1,gpt-typo,claude-sonnet-5" }), ["claude-sonnet-5"], "safety checks never drop to the efficient class");
    });

    await check("costs follow the published prices", () => {
      assert.equal(costMicros("claude-sonnet-5", 1_000_000, 0), 2_000_000);
      assert.equal(costMicros("muse-spark-1.3", 1000, 1000), 1250 + 4250);
      assert.equal(costMicros("claude-haiku-5-5", 200_000, 0), 100_000, "Haiku's long-prompt rate");
      assert.ok(MODELS.filter((m) => m.provider === "meta").every((m) => m.status === "preview"));
    });

    await check("no provider key: no model, a clear reason, nothing called", async () => {
      resetReliability();
      const calls: Call[] = [];
      const r = await withProviders({ anthropic: fake("anthropic", () => ({ answer: "x" }), calls, false), meta: fake("meta", () => ({ answer: "x" }), calls, false) }, () =>
        runTask({ task: "audience-reading", schema, schemaName: "t", system: "s", prompt: "p" }),
      );
      assert.equal(r.ok, false);
      assert.match((r as { reason: string }).reason, /no provider key/);
      assert.equal(calls.length, 0);
    });

    await check("one model per request when it works — never several at once", async () => {
      resetReliability();
      const calls: Call[] = [];
      const r = await withProviders({ anthropic: fake("anthropic", () => ({ answer: "yes" }), calls), meta: fake("meta", () => ({ answer: "no" }), calls) }, () =>
        runTask({ task: "audience-reading", schema, schemaName: "t", system: "Read this.", prompt: "p", organizationId: ORG }),
      );
      assert.ok(r.ok && r.value.answer === "yes" && r.model === "claude-sonnet-5");
      assert.equal(calls.length, 1);
      assert.ok(calls[0].system.startsWith(IDENTITY), "speaks as MAIRO");
      assert.match(IDENTITY, /Never say which AI model, provider or company/);
    });

    await check("a timeout or a schema-breaking answer falls back to the next model", async () => {
      resetReliability();
      const calls: Call[] = [];
      const r = await withProviders(
        {
          anthropic: fake("anthropic", (m) => (m === "claude-sonnet-5" ? new ProviderError("timeout", "slow") : m === "claude-haiku-5-5" ? { wrong: 1 } : { answer: "z" }), calls),
          meta: fake("meta", () => ({ answer: "from meta" }), calls),
        },
        () => runTask({ task: "audience-reading", schema, schemaName: "t", system: "s", prompt: "p", organizationId: ORG }),
      );
      assert.ok(r.ok);
      assert.deepEqual(r.attempts.map((a) => [a.model, a.errorKind]), [["claude-sonnet-5", "timeout"], ["claude-haiku-5-5", "invalid_output"], ["muse-spark-1.3", null]]);
      assert.equal(r.value.answer, "from meta");
      const logged = await db.aiCallLog.findMany({ where: { organizationId: ORG }, orderBy: { createdAt: "asc" } });
      assert.ok(logged.some((l) => l.model === "muse-spark-1.3" && l.ok && l.attempt === 3 && l.costMicros === costMicros("muse-spark-1.3", 1000, 500)));
      assert.ok(logged.every((l) => !("prompt" in l)), "no prompts stored");
    });

    await check("at most three models per request, then a clean failure for the caller's own fallback", async () => {
      resetReliability();
      const calls: Call[] = [];
      const r = await withProviders({ anthropic: fake("anthropic", () => new ProviderError("server", "down"), calls), meta: fake("meta", () => new ProviderError("server", "down"), calls) }, () =>
        runTask({ task: "audience-reading", schema, schemaName: "t", system: "s", prompt: "p" }),
      );
      assert.equal(r.ok, false);
      assert.equal(calls.length, 3);
    });

    await check("three failures in a row bench a model for ten minutes", async () => {
      resetReliability();
      const calls: Call[] = [];
      const providers = { anthropic: fake("anthropic", (m) => (m === "claude-sonnet-5" ? new ProviderError("server", "down") : { answer: "ok" }), calls), meta: fake("meta", () => ({ answer: "ok" }), calls) };
      for (let i = 0; i < 3; i++) await withProviders(providers, () => runTask({ task: "audience-reading", schema, schemaName: "t", system: "s", prompt: "p" }));
      const order = await withProviders(providers, () => routeOrder("audience-reading"));
      assert.equal(order[0], "claude-haiku-5-5", "sonnet is skipped while benched");
    });

    await check("a model under 80% success over 20+ calls in a day moves to the back", async () => {
      resetReliability();
      await db.aiCallLog.createMany({ data: Array.from({ length: 25 }, (_, i) => ({ organizationId: ORG, task: "background-summary", provider: "anthropic", model: "claude-sonnet-5", ok: i < 10, latencyMs: 100 })) });
      const providers = { anthropic: fake("anthropic", () => ({ answer: "ok" }), []), meta: fake("meta", () => ({ answer: "ok" }), []) };
      const order = await withProviders(providers, () => routeOrder("background-summary"));
      assert.equal(order.at(-1), "claude-sonnet-5");
      assert.equal(order[0], "claude-haiku-5-5");
    });

    await check("AI cost per business adds up from the records", async () => {
      const rows = await aiCostByOrganization(new Date(Date.now() - 3_600_000));
      const mine = rows.find((r) => r.organizationId === ORG)!;
      assert.ok(mine.calls >= 3 && mine.usd > 0);
    });

    await check("Meta Model API: Chat Completions with json_schema, bearer key, off unless enabled", async () => {
      process.env.META_MODEL_API_KEY = "LLM_test_not_real";
      delete process.env.MAIRO_AI_META;
      assert.equal(providerFor("meta").available(), false, "a key alone doesn't switch on a preview provider");
      process.env.MAIRO_AI_META = "1";
      assert.equal(providerFor("meta").available(), true);
      const realFetch = globalThis.fetch;
      let seen: { url: string; headers: Record<string, string>; body: Record<string, unknown> } | null = null;
      globalThis.fetch = (async (url: string, init: RequestInit) => {
        seen = { url: String(url), headers: init.headers as Record<string, string>, body: JSON.parse(String(init.body)) };
        return new Response(JSON.stringify({ choices: [{ message: { content: '{"answer":"hi"}' } }], usage: { prompt_tokens: 12, completion_tokens: 3 } }), { status: 200 });
      }) as typeof fetch;
      try {
        const out = await providerFor("meta").generate({ model: "muse-ember-1.1", system: "s", prompt: "p", schema, schemaName: "answer", maxOutputTokens: 100, signal: AbortSignal.timeout(1000) });
        assert.deepEqual(out, { raw: { answer: "hi" }, inputTokens: 12, outputTokens: 3 });
        assert.equal(seen!.url, "https://api.meta.ai/v1/chat/completions");
        assert.equal(seen!.headers.authorization, "Bearer LLM_test_not_real");
        const rf = seen!.body.response_format as { type: string; json_schema: { name: string; schema: { properties: object } } };
        assert.equal(rf.type, "json_schema");
        assert.ok("answer" in rf.json_schema.schema.properties);
        globalThis.fetch = (async () => new Response(JSON.stringify({ error: { message: "Rate limit" } }), { status: 429 })) as typeof fetch;
        await assert.rejects(providerFor("meta").generate({ model: "muse-ember-1.1", system: "s", prompt: "p", schema, schemaName: "a", maxOutputTokens: 10, signal: AbortSignal.timeout(1000) }), (e: ProviderError) => e.kind === "rate_limited");
      } finally {
        globalThis.fetch = realFetch;
      }
    });

    await check("the pilot: audience reading uses the router when switched on, and MAIRO's rules when every model fails", async () => {
      resetReliability();
      process.env.MAIRO_AI_ROUTER = "1";
      const calls: Call[] = [];
      const good = await withProviders({ anthropic: fake("anthropic", () => ({ summary: "For homeowners in Tampa.", traits: ["want fast repairs"], angle: "AC fixed today", followUps: [] }), calls), meta: fake("meta", () => new Error("x"), calls, false) }, () =>
        readAudience({ text: "homeowners in Tampa who need AC repair", local: true, organizationId: ORG }),
      );
      assert.equal(good.source, "ai");
      assert.ok(good.traits.includes("want fast repairs"));
      const down = await withProviders({ anthropic: fake("anthropic", () => new ProviderError("server", "down"), []), meta: fake("meta", () => new Error("x"), [], false) }, () =>
        readAudience({ text: "homeowners in Tampa who need AC repair", local: true }),
      );
      assert.equal(down.source, "rules", "the owner still gets an answer");
    });
  } finally {
    for (const k of ["MAIRO_AI_ROUTER", "MAIRO_AI_META", "META_MODEL_API_KEY", "MAIRO_AI_ROUTE_AUDIENCE_READING"]) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
    await db.aiCallLog.deleteMany({ where: { OR: [{ organizationId: ORG }, { organizationId: null, task: "audience-reading" }] } });
  }
  console.log(`\nAI router: ${passed} checks passed. MOCKED — providers stubbed; no AI model was called.`);
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
