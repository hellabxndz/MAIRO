import Image from "next/image";
import Link from "next/link";
import type { HomeCopy } from "@/lib/i18n/home";
import { FeaturesBackdrop } from "./backdrop";

// The page after the hero answers three questions, one section each:
//   How does it work?            — three steps, drawn with the hero's own ad
//   What happens after I launch? — one sample Results card (lib/creative/winner,
//                                  the Results page and the next-test proposal
//                                  are what it shows; each change waits for approval)
//   How do I start?              — the two plans from lib/plans, into /sign-up
// Server components: no script, nothing to load.

// The hero's sales photo (real, CC0), so the page tells one story.
const SKINCARE = "/showcase/photo-serum.jpg";

export function HowItWorks({ t, demo }: { t: HomeCopy["how"]; demo: HomeCopy["demo"] }) {
  const ad = demo.goals.sales;
  const visuals = [
    // 1 · Connect Meta
    <div key="meta" className="lh-glass flex items-center gap-3 rounded-2xl px-4 py-3.5">
      <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1877f2] text-[17px] font-bold text-white">f</span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[13.5px] font-semibold">{t.account}</span>
        <span className="block text-[12px] text-[color:var(--lh-ink-3)]">{ad.brand}</span>
      </span>
      <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-[color:var(--lh-lime-deep)]">
        <span aria-hidden className="h-2 w-2 rounded-full bg-[color:var(--lh-lime)]" />
        {t.connected}
      </span>
    </div>,
    // 2 · Goal and budget
    <div key="goal" className="flex flex-wrap gap-2">
      <span className="rounded-full bg-[color:var(--lh-ink)] px-4 py-2 text-[13.5px] font-medium text-white">{demo.goals.sales.label}</span>
      <span className="lh-glass rounded-full px-4 py-2 text-[13.5px] font-medium">{demo.budget}</span>
    </div>,
    // 3 · Review and approve: the hero's ad, small.
    <div key="approve" className="lh-glass flex items-center gap-3 rounded-2xl p-2.5 pr-3">
      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
        <Image src={SKINCARE} alt="" fill sizes="56px" className="object-cover" style={{ objectPosition: "50% 45%" }} />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[13.5px] font-semibold">{ad.headline}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[color:var(--lh-ink-2)]">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[color:var(--lh-lime)]" />
          {demo.ready}
        </span>
      </span>
      <span aria-hidden className="rounded-full bg-[color:var(--lh-ink)] px-3.5 py-1.5 text-[12.5px] font-semibold text-white">{t.approve}</span>
    </div>,
  ];
  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-20 py-[clamp(80px,11vw,140px)]">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-8">
        <h2 id="how-title" data-lh-reveal className="text-[clamp(32px,4.4vw,52px)] font-semibold tracking-[-0.035em]">
          {t.title}
        </h2>
        <ol data-lh-reveal className="mt-10 grid gap-4 md:grid-cols-3">
          {t.steps.map((s, i) => (
            <li key={s.title} className="lh-silver flex flex-col rounded-[24px] p-6">
              <span className="text-[12px] text-[color:var(--lh-ink-3)] [font-family:ui-monospace,monospace]">0{i + 1}</span>
              <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[color:var(--lh-ink-2)]">{s.text}</p>
              <div className="mt-auto pt-7">{visuals[i]}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AfterLaunch({ t }: { t: HomeCopy["after"] }) {
  return (
    <section id="after" aria-labelledby="after-title" className="border-y border-[color:var(--lh-line)] bg-[color:var(--lh-bg-2)] py-[clamp(80px,11vw,140px)]">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
        <div data-lh-reveal>
          <h2 id="after-title" className="text-[clamp(32px,4.4vw,52px)] font-semibold leading-[1.05] tracking-[-0.035em]">
            {t.title}
          </h2>
          <p className="mt-5 max-w-[460px] text-[17px] leading-relaxed text-[color:var(--lh-ink-2)]">{t.body}</p>
        </div>

        <div data-lh-reveal className="lh-glass rounded-[28px] p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <p className="lh-label lh-mark">{t.sample}</p>
            <p className="text-[12.5px] text-[color:var(--lh-ink-3)]">{t.period}</p>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[color:var(--lh-line)] bg-[color:var(--lh-line)] sm:grid-cols-4">
            {t.figures.map((f) => (
              <div key={f.label} className="bg-white px-4 py-4">
                <dt className="text-[12px] text-[color:var(--lh-ink-3)]">{f.label}</dt>
                <dd className="mt-1 text-[clamp(22px,2.4vw,28px)] font-semibold tracking-[-0.03em]">{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3 pr-4">
            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
              <Image src={SKINCARE} alt="" fill sizes="48px" className="object-cover" style={{ objectPosition: "50% 45%" }} />
            </span>
            <p className="min-w-0 text-[14px] leading-snug">
              <span className="block text-[12px] text-[color:var(--lh-ink-3)]">{t.best}</span>
              {t.bestText}
            </p>
          </div>
          <div className="mt-3 rounded-2xl border border-[color:var(--lh-line-2)] bg-white p-4">
            <p className="flex items-center gap-2 text-[12px] text-[color:var(--lh-ink-3)]">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[color:var(--lh-lime)]" />
              {t.next}
            </p>
            <p className="mt-1.5 text-[15px] font-medium">{t.nextText}</p>
            <div className="mt-3.5 flex gap-2" inert>
              <span className="rounded-full bg-[color:var(--lh-ink)] px-4 py-2 text-[13px] font-semibold text-white">{t.approve}</span>
              <span className="rounded-full border border-[color:var(--lh-line-2)] px-4 py-2 text-[13px] text-[color:var(--lh-ink-2)]">{t.notNow}</span>
            </div>
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-[color:var(--lh-ink-3)]">{t.note}</p>
        </div>
      </div>
    </section>
  );
}

export type HomePlan = { tier: string; name: string; price: string; line: string; start: string; rows: [string, string][] };

export function GetStarted({ t, plans }: { t: HomeCopy["start"]; plans: HomePlan[] }) {
  return (
    <section id="start" aria-labelledby="start-title" className="scroll-mt-20 py-[clamp(80px,11vw,140px)]">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-8">
        <div data-lh-reveal className="max-w-[620px]">
          <h2 id="start-title" className="text-[clamp(32px,4.4vw,52px)] font-semibold tracking-[-0.035em]">
            {t.title}
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-[color:var(--lh-ink-2)]">{t.body}</p>
        </div>
        <div data-lh-reveal className="mt-10 grid gap-4 md:grid-cols-2">
          {plans.map((p, i) => (
            <div key={p.tier} className={`flex flex-col rounded-[26px] p-6 sm:p-8 ${i === 0 ? "lh-glass ring-1 ring-[color:var(--lh-lime)]" : "lh-silver"}`}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em]">{p.name}</h3>
                {i === 0 && <span className="lh-label lh-mark !text-[10px]">{t.most}</span>}
              </div>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="text-[clamp(40px,4.4vw,52px)] font-semibold tracking-[-0.045em]">{p.price}</span>
                <span className="text-[14px] text-[color:var(--lh-ink-3)]">{t.perMonth}</span>
              </p>
              <p className="mt-1 text-[13px] text-[color:var(--lh-ink-3)]">{p.start}</p>
              <p className="mt-4 text-[15px] text-[color:var(--lh-ink-2)]">{p.line}</p>
              <dl className="mt-6 divide-y divide-[color:var(--lh-line)] border-t border-[color:var(--lh-line)]">
                {p.rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-4 py-3 text-[14px] leading-snug">
                    <dt className="text-[color:var(--lh-ink-3)]">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <div data-lh-reveal className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href="/sign-up" data-cta="start-get-started" className="lh-btn lh-btn-primary">
            {t.cta}
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[color:var(--lh-lime)]" />
          </Link>
          <Link href="/pricing" className="text-[14.5px] font-medium underline decoration-[color:var(--lh-line-2)] underline-offset-4 hover:decoration-[color:var(--lh-ink)]">{t.compare}</Link>
          <p className="text-[14.5px] text-[color:var(--lh-ink-2)]">
            {t.haveAccount}{" "}
            <Link href="/sign-in" className="font-medium text-[color:var(--lh-ink)] underline decoration-[color:var(--lh-line-2)] underline-offset-4 hover:decoration-[color:var(--lh-ink)]">{t.signIn}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

// --- What MAIRO does ---------------------------------------------------------
//
// Six tiles, each a feature that works today (lib/capabilities.ts): the
// Creative Studio, the readiness score, the free account analysis, Spend
// Protection, the tracking check and Ask MAIRO. Each has a small drawing of
// what it looks like in MAIRO, with sample figures, said once under the grid.

function Tile({ title, text, children, wide = false }: { title: string; text: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <li className={`lh-glass group flex flex-col rounded-[24px] p-5 transition-transform duration-300 hover:-translate-y-0.5 sm:p-6 ${wide ? "md:col-span-2" : ""}`}>
      <div className="min-h-[124px] rounded-2xl border border-[color:var(--lh-line)] bg-white/70 p-4">{children}</div>
      <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em]">{title}</h3>
      <p className="mt-1.5 text-[14.5px] leading-relaxed text-[color:var(--lh-ink-2)]">{text}</p>
    </li>
  );
}

export function Features({ t }: { t: HomeCopy["features"] }) {
  const dial = 2 * Math.PI * 30;
  return (
    <section id="features" aria-labelledby="features-title" className="relative isolate scroll-mt-20 py-[clamp(80px,11vw,140px)]">
      <FeaturesBackdrop />
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-8">
        <h2 id="features-title" data-lh-reveal className="mx-auto max-w-[720px] text-center text-[clamp(32px,4.4vw,52px)] font-semibold tracking-[-0.035em]">
          {t.title}
        </h2>
        <ul data-lh-reveal className="mt-12 grid gap-4 md:grid-cols-3">
          <Tile title={t.studio.title} text={t.studio.text}>
            <div className="flex items-center gap-3">
              <span className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl">
                <Image src={SKINCARE} alt="" fill sizes="88px" className="object-cover" style={{ objectPosition: "50% 45%" }} />
                <span className="lh-glint-loop absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent" />
              </span>
              <span className="min-w-0">
                <span className="lh-label !text-[9.5px]">{t.studio.promptLabel}</span>
                <span className="mt-1 block rounded-lg bg-[color:var(--lh-bg-2)] px-2.5 py-1.5 text-[12.5px] leading-snug">{t.studio.prompt}</span>
              </span>
            </div>
          </Tile>
          <Tile title={t.score.title} text={t.score.text}>
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 72 72" className="h-[88px] w-[88px] shrink-0 -rotate-90">
                <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(28,28,30,0.08)" strokeWidth="7" />
                <circle cx="36" cy="36" r="30" fill="none" stroke="#c4f034" strokeWidth="7" strokeLinecap="round" strokeDasharray={dial} strokeDashoffset={dial * 0.14} />
                <text x="36" y="41" textAnchor="middle" transform="rotate(90 36 36)" className="fill-[#1c1c1e] text-[17px] font-semibold">86</text>
              </svg>
              <ul className="space-y-1.5 text-[12.5px]">
                {t.score.areas.map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[color:var(--lh-lime)]" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </Tile>
          <Tile title={t.analyzer.title} text={t.analyzer.text}>
            <ul className="space-y-2">
              {t.analyzer.rows.map(([k, v], i) => (
                <li key={k} className="flex items-center justify-between gap-3 rounded-lg bg-[color:var(--lh-bg-2)] px-3 py-2 text-[12.5px]">
                  <span className="flex items-center gap-2 font-medium">
                    <span aria-hidden className={`h-2 w-2 rounded-full ${i === 0 ? "bg-[color:var(--lh-lime)]" : "bg-amber-400"}`} />
                    {k}
                  </span>
                  <span className="text-[color:var(--lh-ink-2)]">{v}</span>
                </li>
              ))}
            </ul>
          </Tile>
          <Tile title={t.spend.title} text={t.spend.text}>
            <div>
              <div className="flex items-baseline justify-between text-[12.5px]">
                <span className="text-[color:var(--lh-ink-3)]">{t.spend.cap}</span>
                <span className="font-semibold">{t.spend.capValue}</span>
              </div>
              <div className="relative mt-3 h-3 overflow-hidden rounded-full bg-[color:var(--lh-bg-2)]">
                <div className="h-full w-[62%] rounded-full bg-[color:var(--lh-ink)]" />
                <span className="absolute inset-y-0 right-[8%] w-[2px] bg-[color:var(--lh-lime)]" />
              </div>
              <p className="mt-2.5 text-[12.5px] text-[color:var(--lh-ink-2)]">{t.spend.used}</p>
            </div>
          </Tile>
          <Tile title={t.tracking.title} text={t.tracking.text}>
            <div>
              <svg viewBox="0 0 220 48" className="h-12 w-full" fill="none">
                <path d="M0 30 H60 L72 10 L86 44 L98 22 L108 30 H220" stroke="rgba(28,28,30,0.12)" strokeWidth="2" />
                <path d="M0 30 H60 L72 10 L86 44 L98 22 L108 30 H220" stroke="#a8d61a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="30 70" className="lh-beam" />
              </svg>
              <p className="mt-1 flex items-center justify-between text-[12.5px]">
                <span className="flex items-center gap-2 font-medium">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-[color:var(--lh-lime)] shadow-[0_0_0_4px_rgba(196,240,52,0.25)]" />
                  {t.tracking.status}
                </span>
                <span className="text-[color:var(--lh-ink-3)]">{t.tracking.last}</span>
              </p>
            </div>
          </Tile>
          <Tile title={t.ask.title} text={t.ask.text}>
            <div className="space-y-2 text-[12.5px] leading-snug">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[color:var(--lh-ink)] px-3 py-2 text-white">{t.ask.q}</p>
              <p className="w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-[color:var(--lh-bg-2)] px-3 py-2">{t.ask.a}</p>
            </div>
          </Tile>
        </ul>
        <p data-lh-reveal className="mt-6 text-center text-[12.5px] text-[color:var(--lh-ink-3)]">{t.note}</p>
      </div>
    </section>
  );
}
