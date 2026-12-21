"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { inputClass } from "@/components/ui";
import { budgetAdviceAction } from "@/lib/actions/campaign-wizard-actions";
import type { BudgetAdvice, BudgetOption } from "@/lib/campaigns/budget-advisor";
import { applyBudgetOption } from "@/lib/campaigns/guide";
import { dollars, type CampaignPlan } from "@/lib/campaigns/plan";

/**
 * "I'm not sure how much to spend": explains first, then three options from
 * the business's own numbers. Choosing one only changes the plan here; the
 * launch screen still asks the owner to agree to the total.
 */
export function BudgetAdvisor({ plan, update, startOpen = false }: { plan: CampaignPlan; update: (patch: Partial<CampaignPlan>) => void; startOpen?: boolean }) {
  const [advice, setAdvice] = useState<BudgetAdvice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [comfort, setComfort] = useState(plan.comfortDaily ? String(plan.comfortDaily) : "");
  const [open, setOpen] = useState(startOpen);
  const [pending, start] = useTransition();

  function ask(nextComfort: string = comfort) {
    const c = Number(nextComfort);
    const comfortDaily = Number.isFinite(c) && c > 0 ? c : null;
    update({ comfortDaily });
    setOpen(true);
    start(async () => {
      setError(null);
      const r = await budgetAdviceAction({ ...plan, comfortDaily }).catch(() => ({ ok: false as const, error: "MAIRO couldn't work out budget options just now." }));
      if (r.ok) setAdvice(r.advice);
      else setError(r.error);
    });
  }

  // Opened as the question itself (the guided flow): the options load at once.
  const asked = useRef(false);
  useEffect(() => {
    if (!startOpen || asked.current) return;
    asked.current = true;
    ask();
    // Once, on arrival; later asks come from the owner's presses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startOpen]);

  if (!open) {
    return (
      <button type="button" onClick={() => ask()}
        className="rounded-full border px-4 py-2 text-[12.5px] text-white/90 transition hover:text-white" style={{ borderColor: "rgba(238,238,238,0.4)" }}>
        I&rsquo;m not sure — help me choose
      </button>
    );
  }

  return (
    <div className="rounded-xl border p-4 sm:p-5" style={{ borderColor: "var(--v3-line)", background: "rgba(var(--mairo-bg-rgb),0.5)" }} aria-live="polite">
      <p className="font-mono v3-label">Budget Advisor</p>
      <label className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-muted">
        <span className="text-white">The most you&rsquo;d be comfortable spending a day</span>
        <span className="text-faint">$</span>
        <input type="number" min={1} step={1} value={comfort} onChange={(e) => setComfort(e.target.value)} placeholder="optional"
          aria-label="Most you'd spend a day, in dollars" className={`${inputClass} w-24`} />
        <button type="button" onClick={() => ask()} disabled={pending}
          className="rounded-lg border px-3 py-1.5 text-[12.5px] text-white/85 transition hover:text-white disabled:opacity-40" style={{ borderColor: "var(--v3-line)" }}>
          {pending ? "Working it out…" : advice ? "Update" : "Show options"}
        </button>
      </label>

      {error && <p className="mt-3 text-[12.5px] text-amber-200/90">{error}</p>}
      {pending && !advice && <p className="mt-3 text-[12.5px] text-muted">Looking at your numbers and past results…</p>}

      {advice && (
        <>
          <ul className="mt-4 space-y-1.5 text-[12.5px] leading-relaxed text-muted">
            {advice.explainer.map((e) => <li key={e}>• {e}</li>)}
          </ul>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {advice.options.map((o) => (
              <OptionCard key={o.id} option={o} suggested={advice.suggested === o.id} chosen={plan.budgetChoice?.id === o.id && plan.dailyAmount * 100 === o.dailyCents}
                onChoose={() => update(applyBudgetOption(plan, o))} />
            ))}
          </div>
          <div className="mt-4 space-y-1 text-[11.5px] leading-relaxed text-faint">
            <p><span className="text-muted">Based on:</span> {advice.basis.join(" ")}</p>
            {advice.missing.map((m) => <p key={m}>{m}</p>)}
            <p className="text-muted">{advice.uncertainty}</p>
          </div>
        </>
      )}
    </div>
  );
}

function OptionCard({ option: o, suggested, chosen, onChoose }: { option: BudgetOption; suggested: boolean; chosen: boolean; onChoose: () => void }) {
  return (
    <div className="flex flex-col rounded-xl border p-4" style={{ borderColor: chosen ? "rgba(238,238,238,0.6)" : suggested ? "rgba(238,238,238,0.35)" : "var(--v3-line)", background: chosen ? "rgba(214,214,214,0.08)" : "transparent" }}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[14px] font-medium text-white">{o.label}</p>
        {suggested && <span className="rounded-full border px-2 py-0.5 text-[10.5px] text-white/80" style={{ borderColor: "var(--v3-line)" }}>MAIRO suggests</span>}
      </div>
      <p className="mt-2 text-[20px] font-semibold text-white">{dollars(o.dailyCents)}<span className="text-[12px] font-normal text-muted"> a day</span></p>
      <p className="text-[12px] text-muted">{o.days} days · up to {dollars(o.totalCents)} in total</p>
      {o.reach && <p className="mt-2 text-[12px] text-white/80">{o.reach.text}</p>}
      {o.results && <p className="mt-2 text-[12px] text-white/80">{o.results.text}</p>}
      <p className="mt-2 text-[12px] leading-relaxed text-muted">{o.why}</p>
      {o.caution && <p className="mt-2 text-[11.5px] leading-relaxed text-amber-200/85">{o.caution}</p>}
      <button type="button" onClick={onChoose} aria-pressed={chosen}
        className="mt-auto pt-3 text-left text-[12.5px] font-medium text-white underline underline-offset-4">
        {chosen ? "✓ Chosen" : `Choose ${o.label.toLowerCase()}`}
      </button>
    </div>
  );
}
