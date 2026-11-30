import Image from "next/image";
import Link from "next/link";
import type { HomeCopy } from "@/lib/i18n/home";

// The page after the hero answers three questions, one section each:
//   How does it work?            — three steps, drawn with the hero's own ad
//   What happens after I launch? — one sample Results card (lib/creative/winner,
//                                  the Results page and the next-test proposal
//                                  are what it shows; each change waits for approval)
//   How do I start?              — the two plans from lib/plans, into /sign-up
// Server components: no script, nothing to load.

const SKINCARE = "/showcase/skincare.jpg";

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
        <Image src={SKINCARE} alt="" fill sizes="56px" className="object-cover" style={{ objectPosition: "50% 58%" }} />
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
              <span className="font-mono text-[12px] text-[color:var(--lh-ink-3)]">0{i + 1}</span>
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
              <Image src={SKINCARE} alt="" fill sizes="48px" className="object-cover" style={{ objectPosition: "50% 58%" }} />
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
