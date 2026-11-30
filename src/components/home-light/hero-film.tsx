"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { heroVariant, track } from "@/lib/analytics/track";
import type { DemoGoal, HomeCopy } from "@/lib/i18n/home";
import { FilmBackdrop } from "./backdrop";

// The homepage's signature moment: MAIRO turning a goal into a real-looking
// Facebook ad, in about seven seconds, then holding on the finished ad.
//
//   1. A warm stage; a small card comes into focus: the owner's goal.
//   2. The camera moves in as the card rises and the campaign preview opens.
//   3. The photo, the headline and the button lock into place in turn, while
//      the "MAIRO is building" list ticks off each step and the campaign
//      panel fills in (desktop).
//   4. The camera pulls back to the finished ad in its feed frame; a thin lime
//      line sweeps along its edge and the status reads "Ready for your approval".
//   5. It holds there, with a small replay control.
//
// The first paint is the finished frame (server-rendered), so the ad and its
// status are readable before any script and for everyone who prefers reduced
// motion; the film plays once, silently, when the stage is in view. The goal
// switch underneath changes the creative, headline, audience and objective at
// once. Everything is a sample for a fictional brand and says so. The demo
// never talks to the server: nothing is sent, saved or signed up.

// Real photographs, public domain (CC0); where each came from is recorded in
// components/home/showcase-photos.ts.
const IMAGES: Record<DemoGoal, { src: string; focus: string }> = {
  sales: { src: "/showcase/photo-serum.jpg", focus: "50% 50%" },
  leads: { src: "/showcase/photo-plumbing.jpg", focus: "50% 50%" },
};
const GOALS: DemoGoal[] = ["sales", "leads"];

// [phase, ms from the start]. 0 empty stage · 1 goal card · 2 preview opens ·
// 3 photo · 4 headline · 5 button · 6 pull back, checks · 7 ready · 8 hold.
const TIMELINE: [number, number][] = [
  [1, 250],
  [2, 1350],
  [3, 2050],
  [4, 2750],
  [5, 3350],
  [6, 4150],
  [7, 5150],
  [8, 6700],
];
const DONE = 8;

/** "See it in action" asks the film to play again (hero-actions.tsx). */
export const REPLAY_EVENT = "mairo:demo-replay";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function HeroFilm({ t }: { t: HomeCopy["demo"] }) {
  const [goal, setGoal] = useState<DemoGoal>("sales");
  const [phase, setPhase] = useState(DONE);
  const [hidden, setHidden] = useState(false);
  const [instant, setInstant] = useState(false);
  const [canReplay, setCanReplay] = useState(false);
  const [swapped, setSwapped] = useState(false);
  // The second photo loads just after the page has painted, so it never
  // competes with the headline for bandwidth, and is ready before anyone
  // can switch goals.
  const [both, setBoth] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const play = useCallback(() => {
    clear();
    if (reducedMotion()) {
      setPhase(DONE);
      return;
    }
    // Fade the finished frame out, reset to the empty stage without
    // animating backwards, then run the sequence.
    setHidden(true);
    timers.current.push(
      window.setTimeout(() => {
        setInstant(true);
        setPhase(0);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            setInstant(false);
            setHidden(false);
            const start = performance.now();
            for (const [p, ms] of TIMELINE) timers.current.push(window.setTimeout(() => setPhase(p), Math.max(0, ms - (performance.now() - start))));
          }),
        );
      }, 280),
    );
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setBoth(true), 1200);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (reducedMotion()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- replay only makes sense once the browser says motion is welcome
    setCanReplay(true);
    const el = stage.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.45 },
    );
    if (el) io.observe(el);
    const again = () => play();
    window.addEventListener(REPLAY_EVENT, again);
    return () => {
      io.disconnect();
      window.removeEventListener(REPLAY_EVENT, again);
      clear();
    };
  }, [play]);

  function choose(next: DemoGoal) {
    if (next === goal) return;
    setSwapped(true);
    setGoal(next);
    track({ name: "hero_example", props: { type: next === "sales" ? "shop" : "service", variant: heroVariant() } });
  }

  const g = t.goals[goal];
  const at = (p: number) => phase >= p;
  const piece = (p: number) => `lh-piece ${at(p) ? "is-in" : ""} ${phase === p ? "lh-lock" : ""}`;
  // The camera: close on the goal, in while the ad assembles, back to show it whole.
  const camera = phase <= 1 ? "scale(1.03)" : phase <= 5 ? "scale(1.05)" : "none";
  const swap = swapped ? "lh-swap" : "";
  // Each panel row appears with the phase that produces it.
  const rows: { k: string; v: string; p: number; keyed?: boolean }[] = [
    { k: t.fields.objective, v: g.objective, p: 2, keyed: true },
    { k: t.fields.budget, v: t.budgetValue, p: 2 },
    { k: t.fields.audience, v: g.audience, p: 3, keyed: true },
    { k: t.fields.placements, v: t.placementsValue, p: 5 },
    { k: t.fields.readiness, v: t.readinessValue, p: 6 },
  ];

  return (
    <div id="demo" className="relative scroll-mt-24">
      <FilmBackdrop />
      <figure ref={stage} aria-label={t.figure} className="lh-stage relative mx-auto w-full max-w-[1040px] overflow-hidden rounded-[32px] p-3.5 sm:p-6">
        {/* Light on the stage: brighter once the ad is together. */}
        <div
          aria-hidden
          className="lh-light pointer-events-none absolute inset-0"
          style={{
            opacity: at(3) ? 1 : 0.5,
            background:
              "radial-gradient(60% 55% at 50% 30%, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%), radial-gradient(50% 35% at 50% 104%, rgba(196,240,52,0.18), rgba(196,240,52,0) 70%)",
          }}
        />
        <figcaption className="relative z-10 flex min-h-9 items-center justify-between gap-3 px-1">
          <span className="lh-label lh-mark">{t.label}</span>
          <button
            type="button"
            onClick={play}
            aria-hidden={!canReplay || phase !== DONE}
            tabIndex={canReplay && phase === DONE ? 0 : -1}
            className={`lh-fade inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-[color:var(--lh-ink-2)] hover:text-[color:var(--lh-ink)] ${canReplay && phase === DONE ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M2.5 8a5.5 5.5 0 1 0 1.7-4M2.5 2.5v3h3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t.replay}
          </button>
        </figcaption>

        <div className={`lh-fade relative ${hidden ? "opacity-0" : "opacity-100"} ${instant ? "lh-instant" : ""}`}>
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_340px_minmax(0,1fr)]">
            {/* Left (desktop): what MAIRO is doing, ticking off as it goes. */}
            <div aria-hidden className="hidden lg:block">
              <div className="lh-glass rounded-[20px] p-4">
                <p className="lh-label !text-[10px]">{t.building_title}</p>
                <ol className="mt-3 space-y-2">
                  {t.steps.map((s, i) => {
                    const done = at(i + 1);
                    const now = phase === i + 1;
                    return (
                      <li key={s} className={`flex items-center gap-2.5 text-[13px] transition-colors duration-300 ${done ? "text-[color:var(--lh-ink)]" : "text-[color:var(--lh-ink-3)]"}`}>
                        <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${done ? "border-transparent bg-[color:var(--lh-lime)]" : "border-[color:var(--lh-line-2)]"} ${now ? "lh-pulse" : ""}`}>
                          {done && (
                            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="#1c1c1e" strokeWidth="2">
                              <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                        {s}
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* Centre: the goal, then the ad as it would look in the feed. */}
            <div className="lh-camera relative pb-3" style={{ transform: camera }}>
              <div
                className={`${piece(1)} relative z-10 mx-auto mt-2.5 flex w-fit max-w-full items-center gap-2.5 rounded-full border border-[color:var(--lh-line)] bg-white px-4 py-2 shadow-[0_12px_30px_-18px_rgba(40,34,20,0.45)]`}
                style={phase === 1 ? { transform: "translateY(150px) scale(1.18)" } : undefined}
              >
                <span className="lh-label !text-[10px]">{t.goal}</span>
                <span key={goal} className={`truncate text-[13.5px] font-medium text-[color:var(--lh-ink)] ${swap}`}>{g.ask}</span>
              </div>

              <div className={`${piece(2)} relative mx-auto mt-3 w-full max-w-[340px] overflow-hidden rounded-[16px] border border-[color:var(--lh-line)] bg-white text-[#1c1e21]`} style={{ boxShadow: at(6) ? "var(--lh-shadow-lift)" : "var(--lh-shadow)" }}>
                <div className="flex items-center gap-2.5 px-3.5 pb-2 pt-3">
                  <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--lh-ink)] text-[13px] font-semibold text-white">{g.brand[0]}</span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span key={goal} className={`block truncate text-[14px] font-semibold ${swap}`}>{g.brand}</span>
                    <span className="block text-[12px] text-[#65676b]">{t.sponsored} · <span aria-hidden>◎</span></span>
                  </span>
                  <span aria-hidden className="text-[18px] leading-none text-[#65676b]">···</span>
                </div>
                <p key={`text-${goal}`} className={`px-3.5 pb-2.5 text-[13.5px] leading-snug ${swap}`}>{g.text}</p>

                {/* The photo. Both are loaded, so switching goals is instant. */}
                <div className={`${piece(3)} relative aspect-square w-full overflow-hidden bg-[color:var(--lh-bg-2)]`}>
                  {GOALS.filter((k) => k === "sales" || both || goal === k).map((k) => (
                    <Image
                      key={k}
                      src={IMAGES[k].src}
                      alt={k === goal ? t.goals[k].alt : ""}
                      aria-hidden={k !== goal}
                      fill
                      priority={k === "sales"}
                      sizes="(max-width: 640px) 88vw, 340px"
                      className="lh-fade object-cover"
                      style={{ objectPosition: IMAGES[k].focus, opacity: k === goal ? 1 : 0 }}
                    />
                  ))}
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-[#1c1c1e]/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">{t.sample}</span>
                </div>

                {/* The headline and the button. */}
                <div className="relative flex items-center gap-3 bg-[#f0f2f5] px-3.5 py-3">
                  <div className={`${piece(4)} min-w-0 flex-1 rounded-md`}>
                    <p key={`site-${goal}`} className={`truncate text-[11px] uppercase tracking-wide text-[#65676b] ${swap}`}>{g.site}</p>
                    <p key={`h-${goal}`} className={`truncate text-[15px] font-semibold leading-snug ${swap}`}>{g.headline}</p>
                  </div>
                  <span key={`cta-${goal}`} className={`${piece(5)} shrink-0 rounded-md bg-[#e4e6eb] px-3.5 py-2 text-[13.5px] font-semibold ${swap}`}>{g.cta}</span>
                  {/* The lime line that sweeps along the finished ad's edge. */}
                  <span aria-hidden className={`lh-sweep ${at(7) ? "is-in" : ""} absolute inset-x-0 bottom-0 h-[3px] bg-[color:var(--lh-lime)]`} />
                  {phase === 7 && (
                    <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/3 overflow-hidden">
                      <span className="lh-glint absolute inset-y-0 w-full bg-gradient-to-r from-transparent via-white/80 to-transparent" />
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right (desktop): the campaign MAIRO set up around the ad. */}
            <div className="hidden lg:block">
              <div className="lh-glass rounded-[20px] p-4">
                <p className="lh-label !text-[10px]">{t.campaign}</p>
                <dl className="mt-3 space-y-2.5">
                  {rows.map((r) => (
                    <div key={r.k} className={`lh-piece ${at(r.p) ? "is-in" : ""}`}>
                      <dt className="text-[11.5px] text-[color:var(--lh-ink-3)]">{r.k}</dt>
                      <dd key={r.keyed ? `${r.k}-${goal}` : r.k} className={`text-[13.5px] font-medium text-[color:var(--lh-ink)] ${r.keyed ? swap : ""}`}>{r.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {/* Status: building, then ready — and, on phones, what the campaign is set to do. */}
          <div className={`${piece(2)} mx-auto mt-2 flex max-w-[340px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1 lg:max-w-none lg:justify-center`}>
            <p className="flex items-center gap-2 text-[14px] font-semibold text-[color:var(--lh-ink)]">
              <span aria-hidden className={`h-2 w-2 rounded-full ${at(7) ? "bg-[color:var(--lh-lime)] shadow-[0_0_0_4px_rgba(196,240,52,0.25)]" : "lh-pulse bg-[color:var(--lh-ink-3)]"}`} />
              {at(7) ? t.ready : t.building}
            </p>
            <p className={`${piece(6)} text-[12.5px] text-[color:var(--lh-ink-2)] lg:hidden`}>
              {t.objective}: <span key={`o-${goal}`} className={`font-medium text-[color:var(--lh-ink)] ${swap}`}>{g.objective}</span> · {t.budget}
            </p>
          </div>
        </div>
      </figure>

      {/* The goal switch: two real radio buttons — arrows, Tab, Space and touch all work. */}
      <fieldset className="relative mt-4 flex justify-center">
        <legend className="sr-only">{t.chooseGoal}</legend>
        <div className="lh-glass inline-flex rounded-full p-1">
          {GOALS.map((k) => (
            <label
              key={k}
              data-goal={k}
              className={`relative inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-[14px] font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[color:var(--lh-ink)] sm:px-5 ${goal === k ? "bg-[color:var(--lh-ink)] text-white" : "text-[color:var(--lh-ink-2)] hover:text-[color:var(--lh-ink)]"}`}
            >
              <input type="radio" name="demo-goal" value={k} checked={goal === k} onChange={() => choose(k)} className="sr-only" />
              {t.goals[k].label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
