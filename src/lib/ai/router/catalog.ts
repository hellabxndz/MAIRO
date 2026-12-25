// Every model MAIRO's intelligence layer may route to, with what it costs and
// what it is for. Customers never see these names: everything runs as MAIRO.
//
// Prices are per million tokens in USD, copied from each provider's official
// pricing page on 2026-12-24:
//   Anthropic  https://platform.claude.com/docs/en/about-claude/pricing
//   Meta       https://dev.meta.ai/docs/pricing-rate-limits
// Re-check them before relying on the cost figures; they move.
//
// "tier" is how capable a model is for planning-grade work, not a quality
// score: which model actually does better at MAIRO's tasks is measured by
// scripts/ai-eval (50 advertising scenarios), never assumed — including the
// assumption that Meta's models understand Meta advertising best.

export type ProviderId = "anthropic" | "meta";
export type Tier = "frontier" | "standard" | "efficient";

export type ModelSpec = {
  id: string;
  provider: ProviderId;
  tier: Tier;
  /** USD per million input tokens. */
  inputPerM: number;
  /** USD per million output tokens. */
  outputPerM: number;
  /** Provider's own status. Preview models are never a task's first choice by default. */
  status: "ga" | "preview";
  /** Returns schema-constrained JSON. */
  structured: boolean;
  note: string;
};

export const MODELS: ModelSpec[] = [
  { id: "claude-opus-5-5", provider: "anthropic", tier: "frontier", inputPerM: 4, outputPerM: 20, status: "ga", structured: true, note: "MAIRO's homepage ad plan today." },
  { id: "claude-sonnet-5", provider: "anthropic", tier: "standard", inputPerM: 2, outputPerM: 10, status: "ga", structured: true, note: "MAIRO's default for every other AI step today." },
  { id: "claude-haiku-5-5", provider: "anthropic", tier: "efficient", inputPerM: 0.1, outputPerM: 0.5, status: "ga", structured: true, note: "Prompts up to 100K tokens; $0.50/$2.50 above that." },
  { id: "muse-wonder-1.0", provider: "meta", tier: "frontier", inputPerM: 4, outputPerM: 20, status: "preview", structured: true, note: "Meta Model API, preview." },
  { id: "muse-spark-1.3", provider: "meta", tier: "standard", inputPerM: 1.25, outputPerM: 4.25, status: "preview", structured: true, note: "Meta Model API, public preview, US developers. Reasoning tokens bill as output." },
  { id: "muse-ember-1.1", provider: "meta", tier: "efficient", inputPerM: 0.07, outputPerM: 0.35, status: "preview", structured: true, note: "Meta Model API; status not stated by Meta." },
];

export const MODEL_BY_ID: Record<string, ModelSpec> = Object.fromEntries(MODELS.map((m) => [m.id, m]));

/** What a call cost, in millionths of a dollar (integers add up without float drift). */
export function costMicros(modelId: string, inputTokens: number, outputTokens: number): number {
  const m = MODEL_BY_ID[modelId];
  if (!m) return 0;
  let inP = m.inputPerM;
  let outP = m.outputPerM;
  // Haiku 5.5's long-prompt rate applies to the whole request.
  if (m.id === "claude-haiku-5-5" && inputTokens > 100_000) {
    inP = 0.5;
    outP = 2.5;
  }
  return Math.round(inputTokens * inP + outputTokens * outP);
}

/** Image generation, per image (Meta: muse-image-2.0 $0.01). OpenAI's gpt-image price isn't tracked here. */
export const IMAGE_MODELS = [{ id: "muse-image-2.0", provider: "meta" as const, perImageUsd: 0.01, status: "preview" as const }];
