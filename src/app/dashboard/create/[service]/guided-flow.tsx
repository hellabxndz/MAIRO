"use client";

import { useState } from "react";
import { inputClass } from "@/components/ui";
import { locationProblems } from "@/lib/campaigns/locations";
import { applyDuration, defaultDestinationFor, GUIDE_CREATIVE, GUIDE_DURATIONS, GUIDE_GOALS, GUIDE_QUESTIONS, knownAnswer } from "@/lib/campaigns/guide";
import { destinationsFor, PROMOTES_OPTIONS } from "@/lib/campaigns/objectives";
import { dollars, plannedSpend, type CampaignPlan } from "@/lib/campaigns/plan";
import { AudienceDescriber } from "./audience-describer";
import { BudgetAdvisor } from "./budget-advisor";
import { isLocal, LocationPicker } from "./step-audience";
import { Choice, Note, Question } from "./wizard-parts";

/**
 * The guided way in: one question per screen, in plain words, with what the
 * Business Brain already knows offered back to confirm. Every answer edits the
 * same plan the full builder edits, and it finishes on the same Ad, Review
 * and Launch screens — so the checks and the spend approval are identical.
 */
export function GuidedFlow({
  plan,
  update,
  businessPhone,
  instantForms,
  onFinish,
  onExit,
}: {
  plan: CampaignPlan;
  update: (patch: Partial<CampaignPlan>) => void;
  businessPhone: string | null;
  instantForms: boolean;
  onFinish: () => void;
  onExit: () => void;
}) {
  const [i, setI] = useState(0);
  const q = GUIDE_QUESTIONS[i];
  const [editingWhat, setEditingWhat] = useState(!knownAnswer(plan, "what"));
  const local = isLocal(plan);

  const ready: Record<string, boolean> = {
    what: Boolean(plan.promotes && plan.offering.trim() && plan.businessName.trim()),
    goal: Boolean(
      plan.goal &&
        plan.destinationType &&
        !((plan.destinationType === "WEBSITE" || plan.destinationType === "PHONE_CALL") && !plan.destinationValue.trim()),
    ),
    who: true,
    where: locationProblems(plan).length === 0,
    budget: plan.dailyAmount >= 1,
    creative: plan.adChoice !== "none",
    duration: true,
  };

  function next() {
    if (i < GUIDE_QUESTIONS.length - 1) {
      setI(i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else onFinish();
  }

  const spend = plannedSpend(plan);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-muted" aria-live="polite">Question {i + 1} of {GUIDE_QUESTIONS.length}</p>
        <button type="button" onClick={onExit} className="text-[12px] text-muted underline underline-offset-4 hover:text-white">
          Switch to the full builder
        </button>
      </div>
      <div className="mb-8 grid grid-cols-7 gap-1.5" aria-hidden>
        {GUIDE_QUESTIONS.map((g, j) => (
          <span key={g.id} className="h-1 rounded-full" style={{ background: j < i ? "rgba(255,255,255,0.7)" : j === i ? "var(--v3-signal)" : "var(--v3-line)" }} />
        ))}
      </div>

      <div key={q.id} className="mairo-page-in">
        <Question title={q.title} sub={q.sub}>
          {q.id === "what" && (
            <div className="space-y-4">
              {!editingWhat ? (
                <div className="rounded-xl border p-4" style={{ borderColor: "var(--v3-line)" }}>
                  <p className="text-[11.5px] text-faint">From your Business Brain</p>
                  <p className="mt-1 text-[13.5px] text-white/90">{plan.offering}</p>
                  <button type="button" onClick={() => setEditingWhat(true)} className="mt-2 text-[12px] text-muted underline underline-offset-4 hover:text-white">
                    Something else this time
                  </button>
                </div>
              ) : (
                <textarea value={plan.offering} onChange={(e) => update({ offering: e.target.value })} rows={3} maxLength={1000}
                  placeholder="e.g. Same-day air conditioning repair for homes in Tampa"
                  aria-label="What you're advertising"
                  className="w-full rounded-xl border bg-transparent px-3.5 py-3 text-[13.5px] text-white outline-none placeholder:text-faint" style={{ borderColor: "var(--v3-line)" }} />
              )}
              <div className="grid gap-2.5 sm:grid-cols-2">
                {PROMOTES_OPTIONS.filter((o) => o.value !== "APP" && o.value !== "POST").map((o) => (
                  <Choice key={o.value} selected={plan.promotes === o.value} onClick={() => update({ promotes: o.value })} label={o.label} />
                ))}
              </div>
              {(plan.promotes === "PRODUCT" || plan.promotes === "SERVICE" || plan.promotes === "OFFER") && (
                <input value={plan.promotesDetail} onChange={(e) => update({ promotesDetail: e.target.value })} maxLength={200}
                  placeholder={plan.promotes === "OFFER" ? "The offer, e.g. 20% off your first clean" : "Which one?"} aria-label="Which one" className={`${inputClass} max-w-md`} />
              )}
            </div>
          )}

          {q.id === "goal" && (
            <div className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {GUIDE_GOALS.map((g) => (
                  <Choice key={g.goal} selected={plan.goal === g.goal} label={g.label} sub={g.sub}
                    onClick={() => update({ goal: g.goal, ...defaultDestinationFor(g.goal, { website: plan.website, businessPhone, local, instantForms }) })} />
                ))}
              </div>
              {plan.goal && (
                <div className="rounded-xl border p-4" style={{ borderColor: "var(--v3-line)" }}>
                  <p className="text-[13px] text-white">Where should people go from the ad?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {destinationsFor(plan.goal).filter((d) => d.type !== "APP").map((d) => (
                      <button key={d.type} type="button" aria-pressed={plan.destinationType === d.type}
                        onClick={() => update({ destinationType: d.type, destinationValue: d.type === "WEBSITE" ? plan.website : d.type === "PHONE_CALL" ? businessPhone ?? "" : "" })}
                        className="rounded-full border px-3.5 py-1.5 text-[12.5px] transition"
                        style={{ borderColor: plan.destinationType === d.type ? "rgba(238,238,238,0.5)" : "var(--v3-line)", color: plan.destinationType === d.type ? "var(--color-white)" : undefined }}>
                        {d.label}
                      </button>
                    ))}
                  </div>
                  {plan.destinationType === "WEBSITE" && (
                    <input value={plan.destinationValue} onChange={(e) => update({ destinationValue: e.target.value })} placeholder="https://yourbusiness.com" aria-label="Website address" className={`${inputClass} mt-3 max-w-md`} />
                  )}
                  {plan.destinationType === "PHONE_CALL" && (
                    <input value={plan.destinationValue} onChange={(e) => update({ destinationValue: e.target.value })} placeholder="Business phone number" aria-label="Phone number" className={`${inputClass} mt-3 max-w-xs`} />
                  )}
                  {plan.destinationType === "LEAD_FORM" && (
                    <p className="mt-2 text-[12px] text-muted">People leave their details without leaving Facebook or Instagram, and MAIRO sends each one to you straight away.</p>
                  )}
                </div>
              )}
            </div>
          )}

          {q.id === "who" && (
            <div className="space-y-3">
              {knownAnswer(plan, "who") && <p className="text-[11.5px] text-faint">Filled in from your Business Brain — change it if this campaign is for someone else.</p>}
              <AudienceDescriber plan={plan} update={update} local={local} />
              <p className="text-[11.5px] text-faint">Not sure? Skip it. Meta finds the people who respond, and MAIRO writes the ad from your business.</p>
            </div>
          )}

          {q.id === "where" && <LocationPicker plan={plan} update={update} />}

          {q.id === "budget" && (
            <div className="space-y-4">
              <BudgetAdvisor plan={plan} update={update} startOpen />
              <label className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
                <span>Or choose your own amount:</span>
                <span className="text-faint">$</span>
                <input type="number" min={1} step={1} value={plan.dailyAmount} aria-label="Daily budget in dollars"
                  onChange={(e) => update({ budgetType: "DAILY", dailyAmount: Math.max(0, Number(e.target.value) || 0), budgetChoice: null })} className={`${inputClass} w-24`} />
                <span>a day</span>
              </label>
            </div>
          )}

          {q.id === "creative" && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {GUIDE_CREATIVE.map((c) => (
                <Choice key={c.choice} selected={plan.adChoice === c.choice} label={c.label} sub={c.sub} onClick={() => update({ adChoice: c.choice })} />
              ))}
            </div>
          )}

          {q.id === "duration" && (
            <div className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {GUIDE_DURATIONS.map((d) => {
                  const selected = d.days === null ? !plan.endOnDate : plan.endOnDate && spend.days !== null && Math.abs(spend.days - d.days) <= 1;
                  return <Choice key={d.label} selected={selected} label={d.label} onClick={() => update(applyDuration(plan, d.days))} />;
                })}
              </div>
              <Note>
                {spend.maxCents !== null
                  ? `At ${dollars(spend.perDayCents)} a day this can spend at most ${dollars(spend.maxCents)} in total, then it stops.`
                  : `At ${dollars(spend.perDayCents)} a day it keeps running — about ${dollars(spend.per30DaysCents)} every 30 days — until you pause or stop it.`}
              </Note>
            </div>
          )}
        </Question>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6" style={{ borderColor: "var(--v3-line)" }}>
        <button type="button" onClick={() => (i === 0 ? onExit() : setI(i - 1))} className="text-[13px] text-muted transition-colors hover:text-white">
          ← Back
        </button>
        <button type="button" onClick={next} disabled={!ready[q.id]}
          className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-[13px] font-medium text-white transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-40"
          style={{ backgroundImage: "var(--mairo-ramp)" }}>
          {i === GUIDE_QUESTIONS.length - 1 ? "Next: your ad" : q.id === "who" && !plan.targetAudience.trim() ? "Skip" : "Continue"}
          <span aria-hidden>→</span>
        </button>
      </div>
    </div>
  );
}
