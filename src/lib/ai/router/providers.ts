import { AsyncLocalStorage } from "node:async_hooks";
import { generateObject } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import type { ProviderId } from "./catalog";

// How MAIRO's router talks to each AI provider. One shape for all of them:
// a system prompt, a user prompt and a schema in; a validated object and
// token counts out. Keys come from the environment and never leave the server.
//
//   Anthropic  ANTHROPIC_API_KEY, through the AI SDK (as production does today).
//   Meta       META_MODEL_API_KEY, Meta Model API Chat Completions with
//              response_format json_schema (dev.meta.ai/docs/structured-output).
//              Off unless MAIRO_AI_META=1: the API is a public preview for
//              US developers, and Standard mode is the only pay-as-you-go mode
//              (Meta's terms §5.1: request content isn't used for training).

export type GenerateRequest<T> = {
  model: string;
  system: string;
  prompt: string;
  schema: z.ZodType<T>;
  schemaName: string;
  maxOutputTokens: number;
  signal: AbortSignal;
};

export type GenerateResult = { raw: unknown; inputTokens: number; outputTokens: number };

export type Provider = {
  id: ProviderId;
  available: () => boolean;
  generate: <T>(req: GenerateRequest<T>) => Promise<GenerateResult>;
};

export class ProviderError extends Error {
  constructor(public kind: "timeout" | "rate_limited" | "unauthorized" | "bad_request" | "server" | "network" | "invalid_output", message: string) {
    super(message);
  }
}

const anthropicProvider: Provider = {
  id: "anthropic",
  available: () => Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
  async generate(req) {
    const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    try {
      const { object, usage } = await generateObject({
        model: anthropic(req.model),
        schema: req.schema,
        system: req.system,
        prompt: req.prompt,
        maxOutputTokens: req.maxOutputTokens,
        abortSignal: req.signal,
        // The router does its own fallback; the SDK's retries would hide failures from it.
        maxRetries: 1,
      });
      return { raw: object, inputTokens: usage.inputTokens ?? 0, outputTokens: usage.outputTokens ?? 0 };
    } catch (error) {
      throw classify(error);
    }
  },
};

const META_BASE = () => process.env.META_MODEL_API_BASE?.trim() || "https://api.meta.ai/v1";

const metaProvider: Provider = {
  id: "meta",
  available: () => process.env.MAIRO_AI_META === "1" && Boolean(process.env.META_MODEL_API_KEY?.trim()),
  async generate(req) {
    let res: Response;
    try {
      res = await fetch(`${META_BASE()}/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${process.env.META_MODEL_API_KEY}` },
        body: JSON.stringify({
          model: req.model,
          messages: [
            { role: "system", content: req.system },
            { role: "user", content: req.prompt },
          ],
          max_tokens: req.maxOutputTokens,
          response_format: { type: "json_schema", json_schema: { name: req.schemaName, schema: z.toJSONSchema(req.schema) } },
        }),
        signal: req.signal,
      });
    } catch (error) {
      throw classify(error);
    }
    if (!res.ok) {
      const kind = res.status === 429 ? "rate_limited" : res.status === 401 || res.status === 403 ? "unauthorized" : res.status >= 500 ? "server" : "bad_request";
      // Meta's error envelope is OpenAI-style; only its message is kept, never the request.
      const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      throw new ProviderError(kind, `Meta Model API ${res.status}: ${body?.error?.message?.slice(0, 200) ?? "no message"}`);
    }
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
    const text = body.choices?.[0]?.message?.content ?? "";
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      throw new ProviderError("invalid_output", "Meta Model API returned text that isn't JSON.");
    }
    return { raw, inputTokens: body.usage?.prompt_tokens ?? 0, outputTokens: body.usage?.completion_tokens ?? 0 };
  },
};

function classify(error: unknown): ProviderError {
  if (error instanceof ProviderError) return error;
  const e = error as { name?: string; statusCode?: number; message?: string };
  const msg = String(e?.message ?? error).slice(0, 200);
  if (e?.name === "AbortError" || e?.name === "TimeoutError" || /aborted|timeout/i.test(msg)) return new ProviderError("timeout", msg);
  if (e?.statusCode === 429) return new ProviderError("rate_limited", msg);
  if (e?.statusCode === 401 || e?.statusCode === 403) return new ProviderError("unauthorized", msg);
  if (e?.statusCode && e.statusCode >= 500) return new ProviderError("server", msg);
  if (/No object generated|schema|parse/i.test(msg)) return new ProviderError("invalid_output", msg);
  if (e?.statusCode) return new ProviderError("bad_request", msg);
  return new ProviderError("network", msg);
}

const DEFAULT: Record<ProviderId, Provider> = { anthropic: anthropicProvider, meta: metaProvider };
const override = new AsyncLocalStorage<Partial<Record<ProviderId, Provider>>>();

export function providerFor(id: ProviderId): Provider {
  return override.getStore()?.[id] ?? DEFAULT[id];
}

/** Tests and the eval harness swap providers for a block of code. */
export function withProviders<T>(providers: Partial<Record<ProviderId, Provider>>, fn: () => Promise<T>): Promise<T> {
  return override.run(providers, fn);
}
