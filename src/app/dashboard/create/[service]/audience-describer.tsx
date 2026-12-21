"use client";

import { useState, useTransition } from "react";
import { interpretAudienceAction } from "@/lib/actions/campaign-wizard-actions";
import type { AudienceReading } from "@/lib/campaigns/audience-interpreter";
import { applyReading } from "@/lib/campaigns/guide";
import type { CampaignPlan } from "@/lib/campaigns/plan";
import { goalOption } from "@/lib/campaigns/objectives";
import { Note } from "./wizard-parts";

/**
 * "Describe your ideal customer": MAIRO reads it, says back what it took
 * from it, notes anything Meta won't target, and asks about what's missing
 * rather than guessing. Nothing changes until the owner presses "Use this".
 */
export function AudienceDescriber({ plan, update, local, onUsed }: { plan: CampaignPlan; update: (patch: Partial<CampaignPlan>) => void; local: boolean; onUsed?: (r: AudienceReading) => void }) {
  const [text, setText] = useState(plan.targetAudience);
  const [reading, setReading] = useState<AudienceReading | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [used, setUsed] = useState(false);
  const [pending, start] = useTransition();

  function read(withAnswers = answers) {
    start(async () => {
      setError(null);
      setUsed(false);
      const r = await interpretAudienceAction({ text, answers: withAnswers, goal: plan.goal, local, specialAdCategory: plan.specialAdCategory }).catch(() => ({ ok: false as const, error: "MAIRO couldn't read that just now." }));
      if (r.ok) setReading(r.reading);
      else setError(r.error);
    });
  }

  function use() {
    if (!reading) return;
    const answered = Object.values(answers).filter(Boolean).join(". ");
    update(applyReading(plan, answered ? `${text.trim()}. ${answered}` : text, reading));
    setUsed(true);
    onUsed?.(reading);
  }

  return (
    <div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={1500}
        placeholder="e.g. Homeowners around Tampa whose AC has stopped working and want it fixed today"
        aria-label="Describe your ideal customer"
        className="w-full rounded-xl border bg-transparent px-3.5 py-3 text-[13.5px] leading-relaxed text-white outline-none placeholder:text-faint focus:border-white/40"
        style={{ borderColor: "var(--v3-line)" }} />
      <button type="button" onClick={() => read()} disabled={pending || text.trim().length < 2}
        className="mt-2 rounded-full border px-4 py-2 text-[12.5px] text-white/90 transition hover:text-white disabled:opacity-40" style={{ borderColor: "rgba(238,238,238,0.4)" }}>
        {pending ? "Reading…" : reading ? "Read it again" : "Let MAIRO read this"}
      </button>
      {error && <p className="mt-2 text-[12px] text-amber-200/90">{error}</p>}

      {reading && (
        <div className="mt-4 space-y-3" aria-live="polite">
          <Note>{reading.summary}</Note>
          {reading.angle && <p className="text-[12.5px] text-muted">The ad could lead with: <span className="text-white/90">&ldquo;{reading.angle}&rdquo;</span></p>}
          {reading.placeHint && <p className="text-[12.5px] text-muted">You mentioned <span className="text-white/90">{reading.placeHint}</span>{reading.radiusMiles ? ` and ${reading.radiusMiles} miles` : ""} — confirm it in &ldquo;Where do you want to advertise?&rdquo;.</p>}
          {reading.suggestedGoal && <p className="text-[12.5px] text-muted">Your description sounds like you want to <span className="text-white/90">{goalOption(reading.suggestedGoal).label.toLowerCase()}</span>. You can change the goal if so.</p>}
          {reading.policyNotes.map((n) => <Note key={n} tone="warn">{n}</Note>)}
          {reading.followUps.length > 0 && (
            <div className="space-y-3 rounded-xl border p-4" style={{ borderColor: "var(--v3-line)" }}>
              <p className="text-[12.5px] text-white">A couple of questions so MAIRO doesn&rsquo;t have to guess:</p>
              {reading.followUps.map((f) => (
                <label key={f.id} className="block">
                  <span className="text-[13px] text-white/90">{f.question}</span>
                  <span className="mt-0.5 block text-[11.5px] text-faint">{f.why}</span>
                  <input value={answers[f.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [f.id]: e.target.value })} aria-label={f.question}
                    className="mt-1.5 w-full rounded-lg border bg-transparent px-3 py-2 text-[13px] text-white outline-none" style={{ borderColor: "var(--v3-line)" }} />
                </label>
              ))}
              <button type="button" onClick={() => read(answers)} disabled={pending || Object.values(answers).every((v) => !v.trim())}
                className="rounded-lg border px-3 py-1.5 text-[12.5px] text-white/85 transition hover:text-white disabled:opacity-40" style={{ borderColor: "var(--v3-line)" }}>
                Answer and read again
              </button>
            </div>
          )}
          <button type="button" onClick={use} aria-pressed={used}
            className="rounded-full px-4 py-2 text-[12.5px] font-medium text-white" style={{ backgroundImage: "var(--mairo-ramp)" }}>
            {used ? "✓ Using this" : reading.followUps.length ? "Use this as it is" : "Use this"}
          </button>
        </div>
      )}
    </div>
  );
}
