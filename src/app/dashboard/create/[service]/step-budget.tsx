"use client";

import { inputClass } from "@/components/ui";
import { DAILY_PRESETS, dollars, plannedSpend, type CampaignPlan } from "@/lib/campaigns/plan";
import { Choice, DateChoice, Note, Question, SubQuestion } from "./wizard-parts";
import { BudgetAdvisor } from "./budget-advisor";

/** Step 4 — how much, and for how long. */
export function StepBudget({
  plan,
  update,
}: {
  plan: CampaignPlan;
  update: (patch: Partial<CampaignPlan>) => void;
}) {
  const spend = plannedSpend(plan);
  const preset = (DAILY_PRESETS as readonly number[]).includes(plan.dailyAmount);
  const networks = "Meta";

  return (
    <Question title="How much would you like to spend on advertising?">
      <div className="mb-5">
        <BudgetAdvisor plan={plan} update={update} />
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Choice selected={plan.budgetType === "DAILY"} onClick={() => update({ budgetType: "DAILY" })}
          label="Daily budget" sub="The same amount each day, until it stops" />
        <Choice selected={plan.budgetType === "LIFETIME"} onClick={() => update({ budgetType: "LIFETIME", endOnDate: true })}
          label="Total campaign budget" sub="One amount for the whole run, spent by an end date" />
      </div>

      {plan.budgetType === "DAILY" ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {DAILY_PRESETS.map((a) => (
            <button key={a} type="button" aria-pressed={plan.dailyAmount === a} onClick={() => update({ dailyAmount: a, budgetChoice: null })}
              className="rounded-full border px-4 py-2 text-[13px] transition"
              style={{
                borderColor: plan.dailyAmount === a ? "rgba(238,238,238,0.5)" : "var(--v3-line)",
                background: plan.dailyAmount === a ? "rgba(214,214,214,0.1)" : "transparent",
                color: plan.dailyAmount === a ? "var(--color-white)" : undefined,
              }}>
              ${a} per day
            </button>
          ))}
          <label className="flex items-center gap-2 text-[13px] text-muted">
            <span className={preset ? "" : "text-white"}>Custom</span>
            <span className="text-faint">$</span>
            <input type="number" min={1} step={1} value={plan.dailyAmount} aria-label="Daily budget in dollars"
              onChange={(e) => update({ dailyAmount: Math.max(0, Number(e.target.value) || 0), budgetChoice: null })} className={`${inputClass} w-24`} />
            <span>/ day</span>
          </label>
        </div>
      ) : (
        <label className="mt-5 flex items-center gap-2 text-[13px] text-muted">
          <span className="text-faint">$</span>
          <input type="number" min={1} step={10} value={plan.lifetimeAmount} aria-label="Total budget in dollars"
            onChange={(e) => update({ lifetimeAmount: Math.max(0, Number(e.target.value) || 0), budgetChoice: null })} className={`${inputClass} w-32`} />
          <span>in total</span>
        </label>
      )}

      <SubQuestion title="When would you like it to run?">
        <div className="grid gap-6 sm:grid-cols-2">
          <DateChoice label="When should it start?" defaultLabel="As soon as approved" pickLabel="Schedule a date"
            picking={plan.startOnDate} onPicking={(startOnDate) => update({ startOnDate })}
            value={plan.startLocal} onChange={(startLocal) => update({ startLocal })} />
          {plan.budgetType === "LIFETIME" ? (
            <div>
              <p className="text-[13px] text-white">When should it end?</p>
              <p className="mt-1 text-[11.5px] text-faint">A total budget is spent by this date, then the campaign stops.</p>
              <input type="datetime-local" value={plan.endLocal} aria-label="When should it end?"
                onChange={(e) => update({ endLocal: e.target.value, endOnDate: true })} className={`${inputClass} mt-2`} />
            </div>
          ) : (
            <DateChoice label="When should it end?" defaultLabel="Run continuously" pickLabel="End on a date"
              picking={plan.endOnDate} onPicking={(endOnDate) => update({ endOnDate })}
              value={plan.endLocal} onChange={(endLocal) => update({ endLocal })} />
          )}
        </div>
        <p className="mt-3 text-[11.5px] text-faint">Times are in your time zone ({plan.timeZone}).</p>
      </SubQuestion>

      <div className="mt-8 grid gap-3">
        <div className="rounded-xl border p-4" style={{ borderColor: "rgba(238,238,238,0.35)", background: "rgba(214,214,214,0.05)" }}>
          <p className="font-mono v3-label">Planned spend</p>
          <p className="mt-1.5 text-[15px] text-white">
            {spend.maxCents !== null
              ? `Up to ${dollars(spend.maxCents)} in total${spend.days ? ` over ${spend.days} day${spend.days === 1 ? "" : "s"}` : ""} — about ${dollars(spend.perDayCents)} a day.`
              : `${dollars(spend.perDayCents)} a day — about ${dollars(spend.per30DaysCents)} every 30 days, until you stop it.`}
          </p>
          <p className="mt-1 text-[12px] text-muted">Networks can spend a little over the daily amount on a busy day, but not more than this over the run.</p>
        </div>
        <Note>
          Your MAIRO subscription pays for the platform. Your advertising budget is paid to {networks} for delivering
          your advertisements, straight from your own ad account — MAIRO never holds it.
        </Note>
      </div>
    </Question>
  );
}
