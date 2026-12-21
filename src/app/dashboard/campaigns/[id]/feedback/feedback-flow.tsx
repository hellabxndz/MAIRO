"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { investigateCampaignAction, saveFeedbackAction } from "@/lib/actions/results-feedback-actions";
import { COMPLAINTS, type Check, type Complaint, type Investigation } from "@/lib/coach/feedback";

const STATUS: Record<Check["status"], { mark: string; label: string; color: string }> = {
  problem: { mark: "●", label: "Found a problem", color: "#ffb347" },
  possible: { mark: "◐", label: "Worth a look", color: "#ffe08a" },
  fine: { mark: "✓", label: "Looks fine", color: "#7be3a9" },
  unknown: { mark: "?", label: "Not enough data yet", color: "rgba(255,255,255,0.5)" },
};

const AREA: Record<Check["area"], string> = {
  creative: "Your ad",
  audience: "Who sees it",
  budget: "Budget",
  duration: "Time running",
  competition: "Competition",
  offer: "Your offer",
  landing: "Your page",
  tracking: "Tracking",
  information: "Business details",
};

export function FeedbackFlow({ campaignId }: { campaignId: string }) {
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [result, setResult] = useState<Investigation | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function look(c: Complaint) {
    setComplaint(c);
    start(async () => {
      setError(null);
      const r = await investigateCampaignAction(campaignId, c).catch(() => ({ ok: false as const, error: "MAIRO couldn't finish looking into it." }));
      if (r.ok) setResult(r.investigation);
      else setError(r.error);
    });
  }

  function save() {
    if (!result) return;
    start(async () => {
      setError(null);
      const r = await saveFeedbackAction({
        campaignId,
        complaint,
        answers: result.questions.map((q) => ({ saveTo: q.saveTo, answer: answers[q.id] ?? "" })),
      }).catch(() => ({ ok: false as const, error: "Your answers couldn't be saved just now." }));
      if (r.ok) setSaved(r.saved);
      else setError(r.error);
    });
  }

  return (
    <div className="mt-8 space-y-8">
      <section>
        <p className="text-[14px] text-white">What&rsquo;s disappointing you most?</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {COMPLAINTS.map((c) => (
            <button key={c.value} type="button" onClick={() => look(c.value)} disabled={pending} aria-pressed={complaint === c.value}
              className="rounded-xl border px-4 py-3 text-left text-[13px] transition disabled:opacity-50"
              style={{ borderColor: complaint === c.value ? "rgba(238,238,238,0.5)" : "var(--v3-line)", background: complaint === c.value ? "rgba(214,214,214,0.08)" : "transparent", color: complaint === c.value ? "white" : undefined }}>
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {pending && !result && <p className="text-[13px] text-muted" aria-live="polite">Looking at your campaign&rsquo;s numbers…</p>}
      {error && <p className="text-[13px] text-amber-200/90">{error}</p>}

      {result && (
        <>
          <section className="rounded-xl border p-5" style={{ borderColor: "rgba(238,238,238,0.35)", background: "rgba(214,214,214,0.05)" }} aria-live="polite">
            <p className="font-mono v3-label">What MAIRO found</p>
            <p className="mt-2 text-[14px] leading-relaxed text-white">{result.verdict}</p>
          </section>

          <section>
            <p className="text-[14px] text-white">What MAIRO checked</p>
            <ul className="mt-3 space-y-2.5">
              {result.checks.map((c) => (
                <li key={c.area} className="rounded-xl border p-4" style={{ borderColor: "var(--v3-line)" }}>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span aria-hidden style={{ color: STATUS[c.status].color }}>{STATUS[c.status].mark}</span>
                    <span className="text-[12px] text-faint">{AREA[c.area]} · {STATUS[c.status].label}</span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-white">{c.title}</p>
                  {c.evidence.map((e) => <p key={e} className="mt-1 text-[12.5px] text-white/80">{e}</p>)}
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{c.explanation}</p>
                </li>
              ))}
            </ul>
          </section>

          {result.questions.length > 0 && (
            <section className="rounded-xl border p-5" style={{ borderColor: "var(--v3-line)" }}>
              <p className="text-[14px] text-white">A few questions MAIRO can&rsquo;t answer from the numbers</p>
              <p className="mt-1 text-[12px] text-faint">Your answers are saved to your Business Brain, so every future campaign starts from them.</p>
              <div className="mt-4 space-y-4">
                {result.questions.map((q) => (
                  <label key={q.id} className="block">
                    <span className="text-[13px] text-white/90">{q.question}</span>
                    <span className="mt-0.5 block text-[11.5px] text-faint">{q.why}</span>
                    <textarea value={answers[q.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} rows={2} maxLength={300} aria-label={q.question}
                      className="mt-1.5 w-full rounded-lg border bg-transparent px-3 py-2 text-[13px] text-white outline-none" style={{ borderColor: "var(--v3-line)" }} />
                  </label>
                ))}
              </div>
              <button type="button" onClick={save} disabled={pending || Object.values(answers).every((v) => !v.trim())}
                className="mt-4 rounded-full px-4 py-2 text-[12.5px] font-medium text-white disabled:opacity-40" style={{ backgroundImage: "var(--mairo-ramp)" }}>
                {pending ? "Saving…" : "Save to my Business Brain"}
              </button>
              {saved && <p className="mt-2 text-[12.5px] text-live">{saved.length ? `Saved: ${saved.join(", ")}.` : "Nothing new to save — MAIRO already had that."}</p>}
            </section>
          )}

          <section>
            <p className="text-[14px] text-white">MAIRO&rsquo;s plan to improve it</p>
            <ol className="mt-3 space-y-2">
              {result.plan.map((s, i) => (
                <li key={s.text} className="flex gap-3 rounded-xl border p-4 text-[13px]" style={{ borderColor: "var(--v3-line)" }}>
                  <span className="text-faint">{i + 1}.</span>
                  <span className="min-w-0 flex-1 text-white/90">
                    {s.text}
                    {s.needsApproval && <span className="ml-2 text-[11.5px] text-faint">Needs your approval</span>}
                    {s.href && <> <Link href={s.href} className="ml-1 underline underline-offset-4">Go</Link></>}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
