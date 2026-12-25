import { MODEL_BY_ID, type Tier } from "./catalog";

// Which models may do each of MAIRO's AI jobs, in order of preference.
//
// The default order for every task starts with the model production uses
// today, so switching the router on changes nothing about quality until an
// operator re-orders a task — and that should follow a scripts/ai-eval run
// that shows a measurable improvement, not a hunch. Re-ordering is an
// environment variable (MAIRO_AI_ROUTE_<TASK>), so it rolls back without a
// deploy.
//
// minTier is a floor: a fallback never drops a planning or safety task to a
// model class below it. Better to fail and use MAIRO's rule-based fallback
// than to quietly hand a budget decision to the cheapest model available.

export type TaskId =
  | "campaign-strategy"
  | "campaign-diagnosis"
  | "ad-copy"
  | "creative-safety-review"
  | "audience-reading"
  | "business-analysis"
  | "background-summary";

export type TaskPolicy = {
  id: TaskId;
  label: string;
  minTier: Tier;
  /** Preferred first, fallbacks after. */
  candidates: string[];
  timeoutMs: number;
  maxOutputTokens: number;
  /** Where production calls this from today. */
  usedBy: string[];
};

const RANK: Record<Tier, number> = { efficient: 0, standard: 1, frontier: 2 };

export const TASKS: Record<TaskId, TaskPolicy> = {
  "campaign-strategy": { id: "campaign-strategy", label: "Campaign plans and strategy", minTier: "standard", candidates: ["claude-sonnet-5", "claude-opus-5-5", "muse-spark-1.3", "muse-wonder-1.0"], timeoutMs: 60_000, maxOutputTokens: 6_000, usedBy: ["lib/ai/strategy.ts", "lib/ai/plan.ts", "lib/ai/plan-refine.ts", "lib/mission/planner.ts"] },
  "campaign-diagnosis": { id: "campaign-diagnosis", label: "Explaining results and diagnosing campaigns", minTier: "standard", candidates: ["claude-sonnet-5", "muse-spark-1.3", "claude-opus-5-5"], timeoutMs: 40_000, maxOutputTokens: 3_000, usedBy: ["lib/meta-intelligence/interpretation/analyze.ts"] },
  "ad-copy": { id: "ad-copy", label: "Writing and improving ad words", minTier: "standard", candidates: ["claude-sonnet-5", "muse-spark-1.3"], timeoutMs: 30_000, maxOutputTokens: 2_000, usedBy: ["lib/ai/ad-copy.ts", "lib/ai/rewrite-words.ts", "lib/ai/ad-score.ts"] },
  // Safety never falls to a cheaper class: a missed policy problem costs an ad account.
  "creative-safety-review": { id: "creative-safety-review", label: "Checking ads against Meta policy", minTier: "standard", candidates: ["claude-sonnet-5", "claude-opus-5-5"], timeoutMs: 30_000, maxOutputTokens: 2_000, usedBy: ["lib/ai/review.ts"] },
  "audience-reading": { id: "audience-reading", label: "Reading the owner's description of their customer", minTier: "efficient", candidates: ["claude-sonnet-5", "claude-haiku-5-5", "muse-spark-1.3", "muse-ember-1.1"], timeoutMs: 25_000, maxOutputTokens: 1_500, usedBy: ["lib/ai/audience-reading.ts"] },
  "business-analysis": { id: "business-analysis", label: "Reading a business's website", minTier: "standard", candidates: ["claude-sonnet-5", "muse-spark-1.3"], timeoutMs: 45_000, maxOutputTokens: 4_000, usedBy: ["lib/ai/business-analyzer.ts"] },
  "background-summary": { id: "background-summary", label: "Weekly summaries and short background notes", minTier: "efficient", candidates: ["claude-sonnet-5", "claude-haiku-5-5", "muse-ember-1.1"], timeoutMs: 20_000, maxOutputTokens: 1_200, usedBy: ["lib/ai/weekly-summary.ts", "lib/tracking/measurement-store.ts"] },
};

/**
 * The task's candidates as configured: MAIRO_AI_ROUTE_<TASK> (comma-separated
 * model ids) overrides the default order. Unknown models and models below the
 * task's floor are dropped, so a typo can't route a safety check to nowhere.
 */
export function candidatesFor(task: TaskId, env: Record<string, string | undefined> = process.env): string[] {
  const policy = TASKS[task];
  const key = `MAIRO_AI_ROUTE_${task.toUpperCase().replace(/-/g, "_")}`;
  const raw = env[key]?.split(",").map((s) => s.trim()).filter(Boolean);
  const list = raw?.length ? raw : policy.candidates;
  return [...new Set(list)].filter((id) => MODEL_BY_ID[id] && RANK[MODEL_BY_ID[id].tier] >= RANK[policy.minTier]);
}
