import { SiteFooter } from "@/components/landing/site-footer";
import { LandingBeacon } from "@/components/landing/landing-beacon";
import { USABLE_TOOLS } from "@/lib/tools/registry";
import { PLANS, trialDaysFor } from "@/lib/plans";
import { DEFAULT_ENTITLEMENTS } from "@/lib/entitlements";
import { HOME_COPY, PLAN_TEXT, type Locale } from "@/lib/i18n/home";
import { HomeNav } from "@/components/home-light/nav";
import { HeroActions } from "@/components/home-light/hero-actions";
import { HeroFilm } from "@/components/home-light/hero-film";
import { Reveal } from "@/components/home-light/reveal";
import { AfterLaunch, Features, GetStarted, HowItWorks, type HomePlan } from "@/components/home-light/sections";
import { PageBackdrop } from "@/components/home-light/backdrop";

// The homepage: light, calm, one thing at a time. A business owner should
// know what MAIRO does in five seconds and want to watch it work.
//
//   1. Hero, centred: the promise and two buttons, then the film of MAIRO
//      building an ad, large, like a product launch
//      (components/home-light/hero-film.tsx), which the visitor can switch
//      between a sales and a leads campaign, no sign-up.
//   2. What MAIRO does: six features that work today, each drawn small.
//   3. How it works: connect Meta, choose goal and budget, review and approve.
//   4. What happens after you launch: one sample Results card.
//   5. Get started: the two plans, into the existing sign-up.
//
// Behind it, a futuristic backdrop in two strengths (home-light/backdrop.tsx):
// subtle behind the text, bolder around the film and the features.
//
// The same page in English ("/") and Spanish ("/es"); every word is in
// lib/i18n/home.ts. Rules above the design: no invented customers, reviews,
// counts or results; every figure is sample data for a fictional business and
// says so; prices and allowances come from lib/plans and the entitlement table
// the server enforces; and the story is only what the product does.

export function ConsoleHome({ locale = "en" }: { locale?: Locale }) {
  const t = HOME_COPY[locale];
  const pt = PLAN_TEXT[locale];
  const toolsLive = USABLE_TOOLS().length > 0;
  const plans: HomePlan[] = PLANS.filter((p) => !p.legacy)
    .slice(0, 2)
    .map((p) => {
      const e = DEFAULT_ENTITLEMENTS[p.tier];
      return {
        tier: p.tier,
        name: p.name,
        price: `$${p.priceMonthly.toFixed(2)}`,
        line: pt.guidance?.[p.tier] ?? p.spendGuidance,
        start: pt.start(trialDaysFor(p.tier)),
        rows: [pt.rows.accounts(e.ad_account_limit), pt.rows.credits(e.studio_credits_monthly), pt.rows.changes(e.autopilot)],
      };
    });

  return (
    // lang on the page's root, so screen readers and translators read /es as Spanish.
    // One typeface for the whole page: Geist, the headings' face, already
    // preloaded by app/layout.tsx. No second body font and no mono font to
    // download, so the headline is final on the first paint.
    <div lang={t.lang} className="lh relative isolate min-h-screen overflow-x-clip font-sans">
      <Reveal />
      <HomeNav t={t.nav} home={locale === "en" ? "/" : `/${locale}`} />
      <main>
        <section aria-labelledby="hero-title" className="relative isolate">
          <PageBackdrop />
          <div className="relative mx-auto w-full max-w-[1200px] px-4 pb-16 pt-24 sm:px-8 sm:pt-32 lg:pb-24 lg:pt-36">
            <div className="mx-auto flex max-w-[860px] flex-col items-center text-center">
              <p className="lh-label lh-mark">{t.hero.eyebrow}</p>
              {/* Still and readable from the first paint: the film below never moves the text. */}
              <h1 id="hero-title" className="mt-5 text-[clamp(38px,9.6vw,50px)] font-semibold leading-[1.02] tracking-[-0.045em] [text-wrap:balance] sm:text-[clamp(52px,6.4vw,80px)]">
                {t.hero.title}
              </h1>
              <p className="mt-5 max-w-[560px] text-[clamp(17px,1.4vw,19px)] leading-relaxed text-[color:var(--lh-ink-2)]">{t.hero.sub}</p>
              <div className="mt-8">
                <HeroActions primary={t.hero.primary} secondary={t.hero.secondary} />
              </div>
              <p className="mt-5 text-[13px] text-[color:var(--lh-ink-3)]">{t.hero.note}</p>
            </div>
            <div className="relative mt-12 sm:mt-16">
              <HeroFilm t={t.demo} />
            </div>
          </div>
        </section>
        <Features t={t.features} />
        <HowItWorks t={t.how} demo={t.demo} />
        <AfterLaunch t={t.after} />
        <GetStarted t={t.start} plans={plans} />
        {t.englishNote && <p className="mx-auto w-full max-w-[1200px] px-4 pb-10 text-[13px] text-[color:var(--lh-ink-3)] sm:px-8">{t.englishNote}</p>}
      </main>
      <SiteFooter toolsLive={toolsLive} locale={locale} light />
      <LandingBeacon variant="story" />
    </div>
  );
}
