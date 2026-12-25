import { z } from "zod";
import { db } from "@/lib/db";
import { MODEL_BY_ID, costMicros } from "./catalog";
import { candidatesFor, TASKS, type TaskId } from "./tasks";
import { ProviderError, providerFor } from "./providers";

// MAIRO's intelligence router: one entry point for structured AI work.
//
//   - Picks the model for the task from its policy (lib/ai/router/tasks.ts),
//     skipping providers with no key and models that are failing right now.
//   - Calls ONE model. Only if it fails — error, timeout, or output that
//     doesn't match the schema — does it try the next. Never several at once.
//   - Validates every answer against the caller's schema before returning it.
//   - Records each attempt (model, outcome, latency, tokens, cost; never the
//     prompt or answer) in AiCallLog, so failing models are routed around and
//     AI cost per customer can be reported.
//   - Speaks as MAIRO: the provider is never named to the customer.
//
// Off unless MAIRO_AI_ROUTER=1. Callers keep their existing path when it's
// off, so switching it off is the rollback.

export function routerEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.MAIRO_AI_ROUTER === "1";
}

export const IDENTITY = "You are MAIRO, an AI advertising assistant for small businesses. Never say which AI model, provider or company powers you.";

export type Attempt = { model: string; ok: boolean; errorKind: string | null; latencyMs: number; costMicros: number };
export type RouteResult<T> =
  | { ok: true; value: T; model: string; attempts: Attempt[] }
  | { ok: false; reason: string; attempts: Attempt[] };

/** At most this many models per request: the first choice and two fallbacks. */
const MAX_ATTEMPTS = 3;

// ---- reliability ---------------------------------------------------------

/** Recent failures per model, in this server process: three in a row benches it for ten minutes. */
const streaks = new Map<string, { fails: number; until: number }>();
const BENCH_MS = 10 * 60_000;

function benched(model: string, now: number): boolean {
  const s = streaks.get(model);
  return Boolean(s && s.fails >= 3 && s.until > now);
}

function note(model: string, ok: boolean, now: number) {
  if (ok) {
    streaks.delete(model);
    return;
  }
  const s = streaks.get(model) ?? { fails: 0, until: 0 };
  s.fails += 1;
  if (s.fails >= 3) s.until = now + BENCH_MS;
  streaks.set(model, s);
}

/** Resets the in-process record (tests). */
export function resetReliability() {
  streaks.clear();
  statsCache.clear();
}

const statsCache = new Map<string, { at: number; rates: Map<string, { calls: number; ok: number }> }>();

/** Success rates per model for a task over the last day, from AiCallLog, cached a minute. */
async function recentRates(task: TaskId, now: number) {
  const hit = statsCache.get(task);
  if (hit && now - hit.at < 60_000) return hit.rates;
  const rows = await db.aiCallLog
    .groupBy({ by: ["model", "ok"], where: { task, createdAt: { gte: new Date(now - 86_400_000) } }, _count: { _all: true } })
    .catch(() => [] as { model: string; ok: boolean; _count: { _all: number } }[]);
  const rates = new Map<string, { calls: number; ok: number }>();
  for (const r of rows) {
    const x = rates.get(r.model) ?? { calls: 0, ok: 0 };
    x.calls += r._count._all;
    if (r.ok) x.ok += r._count._all;
    rates.set(r.model, x);
  }
  statsCache.set(task, { at: now, rates });
  return rates;
}

/**
 * The order models will be tried in: the task's configured order, minus
 * providers without a key and benched models, with any model under 80%
 * success over 20+ calls in the last day moved to the back. Performance
 * moves a model down; it never promotes an untested one up.
 */
export async function routeOrder(task: TaskId, now = Date.now()): Promise<string[]> {
  const rates = await recentRates(task, now);
  const usable = candidatesFor(task).filter((id) => providerFor(MODEL_BY_ID[id].provider).available() && !benched(id, now));
  const shaky = (id: string) => {
    const r = rates.get(id);
    return Boolean(r && r.calls >= 20 && r.ok / r.calls < 0.8);
  };
  return [...usable.filter((id) => !shaky(id)), ...usable.filter(shaky)];
}

// ---- the call ------------------------------------------------------------

export async function runTask<T>(input: {
  task: TaskId;
  schema: z.ZodType<T>;
  schemaName: string;
  system: string;
  prompt: string;
  /** The business it's for: recorded with the measurements, never sent to the model as an id. */
  organizationId?: string | null;
}): Promise<RouteResult<T>> {
  const policy = TASKS[input.task];
  const order = (await routeOrder(input.task)).slice(0, MAX_ATTEMPTS);
  const attempts: Attempt[] = [];
  if (order.length === 0) return { ok: false, reason: "No AI model is available for this task (no provider key set).", attempts };

  for (const [i, model] of order.entries()) {
    const spec = MODEL_BY_ID[model];
    const started = Date.now();
    let ok = false;
    let errorKind: string | null = null;
    let inputTokens = 0;
    let outputTokens = 0;
    let value: T | undefined;
    try {
      const out = await providerFor(spec.provider).generate({
        model,
        system: `${IDENTITY}\n\n${input.system}`,
        prompt: input.prompt,
        schema: input.schema,
        schemaName: input.schemaName,
        maxOutputTokens: policy.maxOutputTokens,
        signal: AbortSignal.timeout(policy.timeoutMs),
      });
      inputTokens = out.inputTokens;
      outputTokens = out.outputTokens;
      const parsed = input.schema.safeParse(out.raw);
      if (parsed.success) {
        ok = true;
        value = parsed.data;
      } else errorKind = "invalid_output";
    } catch (error) {
      errorKind = error instanceof ProviderError ? error.kind : "network";
    }
    const latencyMs = Date.now() - started;
    const cost = costMicros(model, inputTokens, outputTokens);
    attempts.push({ model, ok, errorKind, latencyMs, costMicros: cost });
    note(model, ok, Date.now());
    await db.aiCallLog
      .create({ data: { organizationId: input.organizationId ?? null, task: input.task, provider: spec.provider, model, ok, errorKind, latencyMs, inputTokens, outputTokens, costMicros: cost, attempt: i + 1 } })
      .catch((error) => console.error("Recording an AI call failed:", error));
    if (ok) return { ok: true, value: value as T, model, attempts };
  }
  return { ok: false, reason: `Every model tried failed (${attempts.map((a) => a.errorKind).join(", ")}).`, attempts };
}

/** AI spend per business over a period, from the router's records. */
export async function aiCostByOrganization(since: Date): Promise<{ organizationId: string; calls: number; usd: number }[]> {
  const rows = await db.aiCallLog.groupBy({ by: ["organizationId"], where: { createdAt: { gte: since }, organizationId: { not: null } }, _sum: { costMicros: true }, _count: { _all: true } });
  return rows.map((r) => ({ organizationId: r.organizationId!, calls: r._count._all, usd: (r._sum.costMicros ?? 0) / 1_000_000 }));
}
