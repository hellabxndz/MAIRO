import { generateObject } from "ai";
import { z } from "zod";
import type { AdGoal } from "@/generated/prisma/enums";
import { agentModel } from "@/lib/ai/model";
import { aiAvailable } from "@/lib/ai/strategy";
import { routerEnabled, runTask } from "@/lib/ai/router/router";
import { interpretAudience, settleReading, type AudienceReading } from "@/lib/campaigns/audience-interpreter";

// The owner's description of their ideal customer, read by the model for what
// the rules can't see — what these people want, and the line an ad should
// lead with — and then put through the same rules (settleReading), so ages,
// genders and places only ever come from the owner's own words and nothing
// Meta won't target gets through. Without an API key, or if the model fails,
// the rules' reading stands on its own.

const schema = z.object({
  summary: z.string().describe("One or two plain sentences saying back who this is for, using only what the owner said. No jargon, no invented ages or places."),
  traits: z.array(z.string()).max(4).describe("What these customers want or care about, as short phrases starting with a verb ('want fast repairs'). Never health, religion, ethnicity, sexuality, politics, money trouble or age."),
  angle: z.string().describe("One line an ad could lead with, about the offer and the benefit. Never claims to know a personal attribute ('Are you in debt?')."),
  followUps: z.array(z.object({ id: z.string(), question: z.string(), why: z.string() })).max(2).describe("Only for things genuinely missing that would change the campaign; empty when the description is enough."),
});

const SYSTEM = `You help a small business owner with no advertising experience describe their ideal customer for a Meta ad.
Read only what they wrote and what the business profile says. Never invent ages, genders, incomes or places.
Follow Meta's advertising policies: never target or reference health conditions, religion, race or ethnicity, sexual orientation, political views, financial hardship or anyone under 18, and never word an ad as if it knows a personal attribute.
Write for the owner: plain words, no marketing jargon.`;

export async function readAudience(input: {
  text: string;
  goal?: AdGoal | null;
  local?: boolean;
  specialAdCategory?: string | null;
  answers?: Record<string, string>;
  /** The Business Brain, for context only. */
  brain?: string;
  /** For the router's cost records only. */
  organizationId?: string | null;
}): Promise<AudienceReading> {
  const rules = interpretAudience(input);
  if (input.text.trim().length < 3) return rules;
  const prompt = [
        input.brain ? `Business profile:\n${input.brain.slice(0, 4000)}` : "",
        `Campaign goal: ${input.goal ?? "not chosen yet"}.`,
        `The owner's description of their ideal customer:\n"""${input.text.slice(0, 1500)}"""`,
        Object.keys(input.answers ?? {}).length ? `Their answers to follow-up questions:\n${Object.entries(input.answers ?? {}).map(([k, v]) => `- ${k}: ${v.slice(0, 300)}`).join("\n")}` : "",
        `What simple rules already read from it (keep consistent with this): ${rules.summary}`,
  ].filter(Boolean).join("\n\n");

  // The intelligence router (lib/ai/router), when switched on: it picks the
  // model, falls back on failure and records the call. Same checks after.
  if (routerEnabled()) {
    const routed = await runTask({ task: "audience-reading", schema, schemaName: "audience_reading", system: SYSTEM, prompt, organizationId: input.organizationId ?? null });
    return routed.ok ? settleReading(routed.value, rules) : rules;
  }

  if (!aiAvailable()) return rules;
  try {
    const { object } = await generateObject({
      model: agentModel,
      schema,
      system: SYSTEM,
      prompt,
      maxOutputTokens: 1500,
      abortSignal: AbortSignal.timeout(25_000),
    });
    return settleReading(object, rules);
  } catch (error) {
    console.error("Reading the audience description failed; using the rules' reading:", error);
    return rules;
  }
}
