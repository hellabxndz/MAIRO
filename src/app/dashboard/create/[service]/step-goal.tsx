"use client";

import Link from "next/link";
import type { AdDestination, AdGoal, MessageChannel } from "@/generated/prisma/enums";
import type { CampaignPlan } from "@/lib/campaigns/plan";
import { GOAL_OPTIONS, destinationsFor, goalOption } from "@/lib/campaigns/objectives";
import { Choice, Note, Question, SubQuestion, TextField } from "./wizard-parts";

const CHANNELS: { value: MessageChannel; label: string; sub: string }[] = [
  { value: "MESSENGER", label: "Messenger", sub: "Opens a chat with your Facebook Page" },
  { value: "INSTAGRAM", label: "Instagram Direct", sub: "Needs Instagram linked to your Page" },
  { value: "WHATSAPP", label: "WhatsApp", sub: "Needs WhatsApp connected to your Page" },
];

/** Whether MAIRO may create Meta instant forms (lib/leads/instant-access.ts), as the client sees it. */
export type InstantFormState = "ready" | "needs_permission" | "no_page" | "not_connected" | "unknown";

/**
 * Where an enquiry form opens. Meta's instant form is the recommendation: it
 * opens inside Facebook or Instagram with the person's details filled in, so
 * far more people finish it, and Meta optimizes for the lead itself. It needs
 * the business's OK for MAIRO to create the form on its Page and read the
 * leads — asked for here, only by those who want it.
 */
function LeadFormDelivery({
  plan,
  update,
  access,
  error,
  onAllow,
}: {
  plan: CampaignPlan;
  update: (patch: Partial<CampaignPlan>) => void;
  access: InstantFormState;
  error: string | null;
  onAllow: () => void;
}) {
  const instant = plan.leadFormDelivery === "META_NATIVE";
  // Offered whenever Meta might say yes; launch checks again either way.
  const canPick = access === "ready" || access === "unknown";
  return (
    <div className="grid gap-3">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Choice
          selected={instant}
          onClick={() => canPick && update({ leadFormDelivery: "META_NATIVE" })}
          disabled={!canPick}
          label="Meta's instant form"
          badge="Recommended"
          sub="Opens inside Facebook or Instagram with their name, email and phone filled in — most people finish it."
        />
        <Choice
          selected={!instant}
          onClick={() => update({ leadFormDelivery: "HOSTED_PAGE" })}
          label="A page MAIRO hosts"
          sub="Works for everyone today. MAIRO reports each enquiry to Meta so it can find more people like them."
        />
      </div>
      {access === "needs_permission" && (
        <Note>
          <p>
            To use the instant form, MAIRO needs your OK to create it on your Facebook Page and to read the enquiries people send. Nothing is
            published or spent until you launch.
          </p>
          <button type="button" onClick={onAllow} className="mt-3 rounded-lg border px-3 py-1.5 text-[12.5px] font-medium text-white transition hover:bg-white/[0.06]" style={{ borderColor: "var(--v3-line)" }}>
            Allow instant forms
          </button>
        </Note>
      )}
      {access === "no_page" && <Note tone="warn">An instant form lives on your Facebook Page. Choose a Page on the Meta connection screen to use it.</Note>}
      {error && <Note tone="warn">{error}</Note>}
      <Note>
        {instant
          ? "MAIRO writes the questions for your kind of business and creates the form on your Page when the campaign is built. Enquiries arrive under Leads, checked for new ones every hour."
          : "MAIRO writes a short enquiry form for your business. People leave their details and you see them under Leads."}
      </Note>
    </div>
  );
}

/** Step 2 — what the ad should do, and where people go. */
export function StepGoal({
  plan,
  update,
  recommended,
  pixelActive,
  purchaseGate,
  businessPhone,
  mode,
  instantForms = "unknown",
  instantFormError = null,
  onAllowInstantForms = () => undefined,
}: {
  plan: CampaignPlan;
  update: (patch: Partial<CampaignPlan>) => void;
  recommended: AdGoal;
  pixelActive: boolean;
  purchaseGate?: { title: string; reason: string } | null;
  businessPhone: string | null;
  mode: "simple" | "advanced";
  instantForms?: InstantFormState;
  instantFormError?: string | null;
  onAllowInstantForms?: () => void;
}) {
  function chooseGoal(goal: AdGoal) {
    // A destination the new goal can't use is cleared rather than kept.
    const allowed = destinationsFor(goal).map((d) => d.type);
    const keep = plan.destinationType && allowed.includes(plan.destinationType);
    update({ goal, ...(keep ? {} : { destinationType: allowed.length === 1 ? allowed[0] : null, destinationValue: allowed[0] === "WEBSITE" ? plan.creativeLink || plan.website : "" }) });
  }

  function chooseDestination(type: AdDestination) {
    const value =
      type === "WEBSITE" ? plan.destinationValue || plan.creativeLink || plan.website : type === "PHONE_CALL" ? businessPhone ?? "" : type === "APP" ? plan.destinationValue : "";
    update({ destinationType: type, destinationValue: plan.destinationType === type ? plan.destinationValue : value });
  }

  return (
    <Question
      title="What would you like this advertisement to accomplish?"
      sub="Pick the result you want. MAIRO turns it into the right Meta campaign settings for you."
    >
      <div className="grid gap-2.5 sm:grid-cols-2">
        {GOAL_OPTIONS.map((g) => (
          <Choice
            key={g.goal}
            selected={plan.goal === g.goal}
            onClick={() => chooseGoal(g.goal)}
            label={g.label}
            sub={g.description}
            badge={g.goal === recommended ? "AI Recommended" : null}
            note={mode === "advanced" ? `Meta objective: ${g.metaObjective}` : null}
          />
        ))}
      </div>

      {(plan.goal === "SALES" || plan.goal === "TRAFFIC") && (
        <div className="mt-4">
          <Note>
            If your main goal is purchases, we recommend optimizing for sales rather than simply paying for website
            visitors — Meta then looks for people likely to buy, not just click.
          </Note>
        </div>
      )}
      {plan.goal === "SALES" && purchaseGate && (!plan.destinationType || plan.destinationType === "WEBSITE") && (
        <div className="mt-3">
          <Note tone="warn">
            <strong className="font-medium">{purchaseGate.title}.</strong> {purchaseGate.reason} You can build it now; it
            won&rsquo;t launch until then.{" "}
            <Link href="/dashboard/pixel" className="underline underline-offset-4">
              Set up your Meta Pixel
            </Link>
          </Note>
        </div>
      )}
      {plan.goal === "SALES" && !pixelActive && !purchaseGate && (
        <div className="mt-3">
          <Note tone="warn">
            Your website may need additional tracking setup so we can measure purchases accurately. Until Meta sees
            purchases from your site, MAIRO optimizes this campaign for website visits instead.{" "}
            <Link href="/dashboard/pixel" className="underline underline-offset-4">
              Set up tracking
            </Link>
          </Note>
        </div>
      )}

      {plan.goal && (
        <SubQuestion
          title="Where would you like people to go when they interact with your advertisement?"
          sub={`Only destinations that work for "${goalOption(plan.goal).label}" are shown.`}
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            {destinationsFor(plan.goal).map((d) => (
              <Choice
                key={d.type}
                selected={plan.destinationType === d.type}
                onClick={() => chooseDestination(d.type)}
                label={d.label}
                sub={d.sub}
              />
            ))}
          </div>

          <div className="mt-5 max-w-lg">
            {plan.destinationType === "WEBSITE" && (
              <TextField
                label="What page should customers visit?"
                value={plan.destinationValue}
                onChange={(destinationValue) => update({ destinationValue })}
                type="url"
                placeholder="yourbusiness.com/the-product"
                hint="MAIRO checks the page loads and works on phones before you spend anything."
              />
            )}
            {plan.destinationType === "PHONE_CALL" && (
              <TextField
                label="What number should people call?"
                value={plan.destinationValue}
                onChange={(destinationValue) => update({ destinationValue })}
                type="tel"
                placeholder="(555) 123-4567"
              />
            )}
            {plan.destinationType === "DIRECT_MESSAGE" && (
              <div className="grid gap-2.5 sm:grid-cols-3">
                {CHANNELS.map((c) => (
                  <Choice
                    key={c.value}
                    selected={plan.messageChannel === c.value}
                    onClick={() => update({ messageChannel: c.value })}
                    label={c.label}
                    sub={c.sub}
                  />
                ))}
              </div>
            )}
            {plan.destinationType === "LEAD_FORM" && (
              <LeadFormDelivery plan={plan} update={update} access={instantForms} error={instantFormError} onAllow={onAllowInstantForms} />
            )}
            {plan.destinationType === "POST_ENGAGEMENT" && (
              <Note>The ad asks people to react to it — like, comment and share. Works best with a post people already liked.</Note>
            )}
            {plan.destinationType === "APP" && (
              <div className="grid gap-4">
                <TextField
                  label="Your app's store link"
                  value={plan.destinationValue}
                  onChange={(destinationValue) => update({ destinationValue })}
                  type="url"
                  placeholder="apps.apple.com/… or play.google.com/…"
                />
                <TextField
                  label="Your app's Meta app id"
                  value={plan.metaAppId}
                  onChange={(metaAppId) => update({ metaAppId })}
                  placeholder="e.g. 123456789012345"
                  hint="Meta only runs app ads for apps registered with it. Find the id on your app's page at developers.facebook.com."
                />
              </div>
            )}
          </div>
        </SubQuestion>
      )}
    </Question>
  );
}
