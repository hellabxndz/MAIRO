# MAIRO intelligence audit — December 2026

What MAIRO's AI is today, what Meta's Muse models offer, what was built, and what still has to be measured before anything changes in production.

**Bottom line:** MAIRO's campaign decisions are already mostly made by tested rules, with AI writing words and explanations on top. Muse is about half the price of MAIRO's current model on paper. Nobody has yet measured whether it is as good at MAIRO's tasks: the 51-scenario comparison is built, but the model runs need API keys this environment doesn't have. The new router lets you switch models per task with an environment variable. It is off in production until a measured run justifies a change.

---

## 1. What MAIRO uses today (verified in code)

| Area | Provider and model | How it's called |
|---|---|---|
| Every AI text step except one (19 call sites) | Anthropic **Claude Sonnet 5** (`lib/ai/model.ts` `agentModel`) | AI SDK `generateObject` (schema-validated) or `generateText` / `streamText` |
| Free homepage ad plan | Anthropic **Claude Opus 5.5** (`planModel`) | `generateObject`, 75 s timeout |
| Ad pictures | OpenAI **gpt-image-2** (`lib/ai/openai-image.ts`), Gemini for the older Creatives flow (`lib/ai/image.ts`) | Images API |
| Campaign objective, optimization event, destination, special category, placements, budget limits, approvals | **No AI: rules** (`meta-intelligence/capabilities`, `campaigns/*`, `decisions/*`) | Deterministic, tested by 120+ suites |

With no `ANTHROPIC_API_KEY`, every AI step falls back to MAIRO's rule-based version. That is what production runs today.

### Weaknesses found

1. **10 of 19 AI call sites have no timeout and no output limit.** These are ad score, creative, policy review, website reading, weekly summary, rewrite, plan, suggest, strategy and ad copy. A slow provider holds a request open until the platform kills it.
2. **No record of AI usage or cost.** Nothing stores tokens, latency or failures, so AI cost per customer is unknown and failing models go unnoticed.
3. **No fallback between models.** When Sonnet fails, the step drops straight to rules, even for tasks another model could do.
4. **Three copies of "is AI available?"** (`ai/strategy.ts`, `social/strategist.ts`, `mission/planner.ts`), and the key check hard-codes the model name.
5. **One model for every task.** Background summaries pay the same rate as planning.
6. **Found by the comparison, now fixed:** a **home builder** wasn't recognised as needing Meta's Housing special category, which Meta requires for new-home ads. The fix is in `tracking/niches.ts`, with a regression test.
7. **Found by the comparison, not fixed:** **24 of 51** rule-written headlines are longer than 40 characters, so Meta would cut them off on many placements. The fix belongs in the plan's hook writer (`ai/strategy.ts` `plainStrategy` and the playbooks).
8. **Found by the comparison:** from a free-text industry alone ("Beauty", "Pet supplies"), the rules can't tell an online shop from a local business. MAIRO depends on the onboarding "local, online or both" answer. Where that's missing, it should ask rather than guess.

## 2. Meta's Muse models (from Meta's official pages, read 24 Dec 2026)

Sources: [dev.meta.ai/docs/overview](https://dev.meta.ai/docs/overview), [pricing and rate limits](https://dev.meta.ai/docs/pricing-rate-limits), [structured output](https://dev.meta.ai/docs/structured-output), [terms](https://dev.meta.ai/legal/terms-of-service), [Muse Spark launch](https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/), [build with Muse Spark](https://dev.meta.ai/resources/blog/build-with-muse-spark).

| Model (API id) | For | Price per 1M tokens (in / out) | Status |
|---|---|---|---|
| Muse Spark (`muse-spark-1.3`) | Agentic work, planning | $1.25 / $4.25; reasoning tokens bill as output | Public preview, US developers |
| Muse Wonder (`muse-wonder-1.0`) | Hardest analysis | $4.00 / $20.00 | Preview |
| Muse Ember (`muse-ember-1.1`) | Cheap background work | $0.07 / $0.35 | Not stated |
| Muse Image (`muse-image-2.0`) | Ad image generation and editing | $0.01 per image | Not stated |
| *For comparison:* Claude Opus 5.5 / Sonnet 5 / Haiku 5.5 | | $4 / $20, $2 / $10, $0.10 / $0.50 | GA |

**API details:**
- **Endpoint:** `https://api.meta.ai/v1`, with a bearer key. OpenAI-style Chat Completions and Responses are supported, plus an Anthropic Messages-compatible endpoint.
- **Structured output:** JSON-schema output through `response_format`.
- **Rate limits:** 3,000 requests per minute per model per team.
- **Data use:** in Standard mode, the only pay-as-you-go mode, request content isn't used to train Meta's models (terms §5.1).

**Where Muse may beat the current setup:**
- On price: Spark costs about 40–60% less than Sonnet 5, and Ember about 30% less than Haiku 5.5.
- Muse Image is $0.01 per image.

**What isn't known:**
- How accurate, reliable or fast Muse is at *MAIRO's* tasks. Meta's benchmarks are for coding and agents, not advertising.
- Whether Muse's knowledge of Meta advertising is current. It may not be, just because Meta made it.
- The risk of building on a preview API.

## 3. What was built (isolated, off by default)

**The MAIRO intelligence router** (`src/lib/ai/router/`):
- **`catalog.ts`:** every model, its provider, class and published price.
- **`tasks.ts`:** each AI responsibility, with its allowed models in order, a minimum model class, a timeout and an output limit.
  - Safety review can never drop below the standard class.
  - Every task's first choice is today's production model.
  - Re-order a task with `MAIRO_AI_ROUTE_<TASK>=model1,model2`. That needs no deploy, and removing the variable rolls it back.
- **`providers.ts`:** Anthropic (as today) and the Meta Model API (Chat Completions with JSON schema).
  - Meta is off unless `MAIRO_AI_META=1` and `META_MODEL_API_KEY` are both set.
  - Keys stay in the environment.
- **`router.ts`:** `runTask()` calls one model.
  - Only on an error, timeout, or an answer that fails the schema does it try the next, with at most three per request.
  - Every answer is validated.
  - A model that fails three times in a row is skipped for 10 minutes.
  - A model under 80% success over 20 or more calls in a day moves to the back. Performance can demote a model but never promotes an untested one.
  - Every call speaks as MAIRO, and the provider is never named.
- **`AiCallLog` table** (migration `20261226120000_ai_call_log`): one row per attempt with task, model, outcome, latency, tokens and cost. Prompts and answers are never stored. `aiCostByOrganization()` reports AI spend per business.
- **Pilot:** reading the owner's customer description (`ai/audience-reading.ts`) uses the router when `MAIRO_AI_ROUTER=1`. When the router is off, the code path is exactly today's.

**Rollback:** remove `MAIRO_AI_ROUTER`. Nothing else depends on the router.

**Tests:** `npm run check:ai-router` (13 checks, providers stubbed, labelled MOCKED). It covers off by default, current model first, override floors, published prices, no key, one call per request, fallback on timeout and bad output, the three-model cap, benching, demotion by success rate, cost per business, the Meta request shape (`response_format` json_schema, bearer key, preview gate), and the pilot falling back to rules.

## 4. The comparison: 51 scenarios, identical inputs, deterministic grading

`npx tsx scripts/ai-eval/run.ts` (results in `evals/ai-runs/2026-12-25/`):
- **The scenarios:** 31 campaign plans, 10 with essential information missing, and 10 real-looking result sets to diagnose.
- **Industries:** junk removal, HVAC, landscaping, restaurants and cafes, e-commerce, real estate, dental, and other local services.
- **What every contender gets:** the same system prompt, facts and answer schema.

The grader is code, not another model, and it scores:
- **Strategy:** objective and destination.
- **API accuracy:** an optimization goal Meta accepts for that objective and destination, the Housing category and its limits, and no sales objective without a pixel.
- **Budget:** within the owner's monthly budget.
- **Targeting:** the right reach and the right place, with nothing invented.
- **Creative:** usable length, on topic, no unsupported claims or personal-attribute phrasing.
- **Questions:** asked when information is missing.
- **Diagnosis:** the main problem named correctly.
- **Also measured:** the hallucination rate, speed and cost per task.

| Contender | How produced | Overall | Strategy | API | Budget | Targeting | Creative | Questions | Diagnosis | Hallucination |
|---|---|---|---|---|---|---|---|---|---|---|
| MAIRO rules (today's fallback) | **Local: deterministic code run here** | 97.9% | 100% | 100% | 100% | 100% | 89.4% | 100% | 100% | 0% |
| Claude Sonnet 5 / Opus 5.5 / Haiku 5.5 | **Not run** — no `ANTHROPIC_API_KEY` here | — | | | | | | | | |
| Muse Spark 1.3 / Wonder 1.0 / Ember 1.1 | **Not run** — no Meta Model API key (you declined it for this session) | — | | | | | | | | |

**How to read the rules' score:**
- **Biased toward the rules.** I wrote both the scenarios' expected answers and much of the rules being graded, so a near-perfect score is expected. It does **not** show the rules beat any model.
- **What it does show:** the grader works and the harness is fair to run. It also found two real problems (the home builder category and long headlines).
- **Shared fact:** the rules were given the same onboarding "local or online" answer as every other contender.
- **Creative is measured on the plan's hooks**, not on `ai/ad-copy.ts`'s finished words.

**No model results are simulated or estimated.** When keys are present, the same command fills in the model rows with live API results and their measured cost and speed.

## 5. Recommended responsibilities (pending the measured run)

| Responsibility | Today | Recommendation | Change only if the run shows |
|---|---|---|---|
| Objective, optimization event, destination, special category, placements, budget limits, approvals | Rules | **Keep rules.** These are Meta API facts and policy, so they should be exact and tested, never generated. | Never |
| Campaign strategy text, plan revisions | Sonnet 5 | Sonnet 5, with Muse Spark as fallback | Spark matches Sonnet on strategy, questions and hallucination within 2 points |
| Diagnosis explanations | Sonnet 5 + coach rules | The coach's rules find the problem; AI explains it | — |
| Ad words | Sonnet 5 | Sonnet 5; try Spark | Spark matches on creative and claims |
| Policy review of ads | Sonnet 5 | **Sonnet 5 only**, never the efficient class | — |
| Background summaries, audience reading | Sonnet 5 | Haiku 5.5 or Ember 1.1 | Quality within 3 points |
| Ad images | OpenAI gpt-image-2 / Gemini | Trial Muse Image ($0.01 per image) | Side-by-side review of 20 images |

## 6. Estimated AI cost per customer

These figures are estimates: about 107 text AI calls a month per active customer, at assumed prompt sizes. Use `aiCostByOrganization()` for real numbers once the router is on.

| Setup | Text AI per customer per month |
|---|---|
| Today: Sonnet 5 for everything | **≈ $1.95** |
| Claude, tiered (Sonnet 5 + Haiku 5.5 for background) | ≈ $1.79 |
| Muse, tiered (Spark 1.3 + Ember 1.1) | ≈ $0.90, plus Spark's reasoning tokens, which bill as output and aren't in this estimate |

Images are extra: Muse Image costs $0.01 each, and gpt-image-2's price isn't tracked here. At these levels AI is a small share of a subscription. Reliability and correctness matter more than the price difference.

## 7. Remaining limitations

- **No model has been measured.** That needs `ANTHROPIC_API_KEY` and, for Muse, a Meta Model API key, in an environment where running the 51 scenarios is approved: about 300 calls in total.
- **Only one feature is routed:** audience reading. The other 18 call sites still use their direct path. Move them one at a time, each after an eval.
- **Timeouts are only in the router.** The 10 unbounded call sites get a timeout once they move into it.
- **The chat assistant streams, which the router doesn't support yet.**
- **Muse is a preview API for US developers,** so it shouldn't be the only provider for any task.
- **The scenario gold labels are one person's judgement.** Have a Meta ads specialist review `scripts/ai-eval/scenarios.ts`.
