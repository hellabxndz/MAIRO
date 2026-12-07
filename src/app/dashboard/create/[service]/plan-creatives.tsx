"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  autoPlanPictureAction,
  planCreativesAction,
  choosePlanCreativeAction,
  type PlanCreative,
  type UsedCreative,
} from "@/lib/actions/plan-creatives-actions";
import { createAdImageAction, creditQuoteAction } from "@/lib/actions/suggested-ads-actions";

type Used = Extract<UsedCreative, { ok: true }>;

/**
 * "Made for your plan": the ads MAIRO suggests for this business, shown first
 * in the ad step. The first picture is made automatically (free); each other
 * one shows its credit cost before it's made. Shows nothing at all when the
 * business isn't ready for suggestions, so the step works exactly as before.
 */
export function PlanCreatives({ onUse }: { onUse: (used: Used) => void }) {
  const [creatives, setCreatives] = useState<PlanCreative[] | null>(null);
  const [picturesAvailable, setPicturesAvailable] = useState(false);
  const [autoMaking, setAutoMaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [quote, setQuote] = useState<{ id: string; cost: number; remaining: number } | null>(null);
  const [, start] = useTransition();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let live = true;
    (async () => {
      const r = await planCreativesAction();
      if (!live || !r.ok || !r.ready) return;
      setCreatives(r.creatives);
      setPicturesAvailable(r.picturesAvailable);
      if (r.autoPicture !== "due") return;
      setAutoMaking(true);
      const made = await autoPlanPictureAction();
      if (!live) return;
      setAutoMaking(false);
      if (made.ok) setCreatives(made.creatives);
      else setError(made.error);
    })().catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  if (!creatives || creatives.length === 0) return null;
  // One suggestion gets a wide card (picture beside the words), not a third of the row.
  const single = creatives.length === 1;

  function pick(id: string) {
    setError(null);
    setBusy(id);
    start(async () => {
      const r = await choosePlanCreativeAction(id);
      setBusy(null);
      if (r.ok) onUse(r);
      else setError(r.error);
    });
  }

  function askCost(id: string) {
    setError(null);
    setBusy(id);
    start(async () => {
      const q = await creditQuoteAction("standard", "GENERATE");
      setBusy(null);
      if (!q.ok) return setError(q.error);
      if (!q.available) return setError("Making pictures isn't switched on yet.");
      if (q.blocked) return setError(q.blocked);
      setQuote({ id, cost: q.cost, remaining: q.remaining });
    });
  }

  function makePicture(id: string, cost: number) {
    setQuote(null);
    setBusy(id);
    start(async () => {
      const r = await createAdImageAction(id, "standard", cost);
      if (!r.ok) {
        setBusy(null);
        return setError(r.error);
      }
      const fresh = await planCreativesAction();
      setBusy(null);
      if (fresh.ok && fresh.ready) setCreatives(fresh.creatives);
    });
  }

  return (
    <section className="mb-8" data-plan-creatives>
      <h2 className="text-[16px] font-medium text-white">Made for your plan</h2>
      <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-muted">
        MAIRO wrote these from what you told it about your business. Pick one to use, or use your own below.
      </p>
      <div className={`mt-4 grid gap-3 ${single ? "" : creatives.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
        {creatives.map((c) => (
          <article key={c.id} className={`flex flex-col overflow-hidden rounded-xl border ${single ? "sm:flex-row" : ""}`} style={{ borderColor: c.recommended ? "rgba(198,245,111,0.55)" : "var(--v3-line)", background: "rgba(214,214,214,0.04)" }}>
            <div className={`relative aspect-[4/5] w-full ${single ? "sm:w-[220px] sm:shrink-0" : ""}`} style={{ background: "rgba(255,255,255,0.03)" }}>
              {c.picture ? (
                // eslint-disable-next-line @next/next/no-img-element -- remote blob URL, see studio-workspace.tsx
                <img src={c.picture.url} alt={c.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                  {(c.making || (autoMaking && c.recommended)) ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" aria-hidden />
                      <span className="text-[12px] text-muted">Making the picture…</span>
                    </>
                  ) : (
                    <span className="text-[12px] text-faint">No picture yet</span>
                  )}
                </div>
              )}
              {c.recommended && (
                <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10.5px] font-medium text-white">Recommended</span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-3.5">
              <p className="text-[11px] uppercase tracking-[0.08em] text-faint">{c.title}</p>
              <p className="mt-1.5 text-[13.5px] font-medium leading-snug text-white">{c.hook}</p>
              {c.body && <p className="mt-1 line-clamp-3 text-[12px] leading-relaxed text-muted">{c.body}</p>}
              {c.cta && <p className="mt-2 text-[11.5px] text-faint">Button: {c.cta}</p>}
              <div className="mt-auto pt-3">
                {c.picture ? (
                  <button type="button" onClick={() => pick(c.id)} disabled={busy !== null}
                    className="w-full whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium text-black disabled:opacity-50" style={{ backgroundImage: "var(--mairo-ramp)" }}>
                    {busy === c.id ? "Adding…" : "Use this ad"}
                  </button>
                ) : quote?.id === c.id ? (
                  <div className="space-y-2">
                    <p className="text-[11.5px] text-muted">
                      Uses {quote.cost} credit{quote.cost === 1 ? "" : "s"} ({quote.remaining} left).
                    </p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => makePicture(c.id, quote.cost)} disabled={busy !== null}
                        className="flex-1 rounded-full border px-3 py-1.5 text-[12.5px] text-white" style={{ borderColor: "var(--v3-line)" }}>
                        Make it
                      </button>
                      <button type="button" onClick={() => setQuote(null)} className="text-[12px] text-muted underline underline-offset-4">Cancel</button>
                    </div>
                  </div>
                ) : picturesAvailable && !c.making && !(autoMaking && c.recommended) ? (
                  <button type="button" onClick={() => askCost(c.id)} disabled={busy !== null}
                    className="w-full whitespace-nowrap rounded-full border px-4 py-2 text-[12.5px] text-white disabled:opacity-50" style={{ borderColor: "var(--v3-line)" }}>
                    {busy === c.id ? "Making the picture…" : "Make its picture"}
                  </button>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
      {error && <p className="mt-3 text-[12.5px] text-red-300">{error}</p>}
      <h2 className="mt-9 text-[16px] font-medium text-white">Or use your own</h2>
    </section>
  );
}
