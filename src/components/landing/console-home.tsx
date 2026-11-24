import Link from "next/link";
import { SiteFooter } from "@/components/landing/site-footer";
import { LandingBeacon } from "@/components/landing/landing-beacon";
import { RevealOnScroll } from "@/components/landing/console-sections";
import { USABLE_TOOLS } from "@/lib/tools/registry";
import { PLANS, trialDaysFor } from "@/lib/plans";
import { DEFAULT_ENTITLEMENTS } from "@/lib/entitlements";
import { brandFont } from "@/lib/fonts";
import { CinematicBackdrop } from "@/components/cinematic/home/director";
import { CinematicHero } from "@/components/cinematic/home/hero";
import { HomeNav } from "@/components/cinematic/home/nav";
import { Closing, ControlBand, ExampleRun, HowItWorks, PracticalFaq, PricingSimple, TheWork, VersusAgency } from "@/components/cinematic/home/scenes";
import { AskMairoScene } from "@/components/cinematic/home/conversation";
import { MobileCta, ScrollProgress } from "@/components/cinematic/home/live";
import { HOME_COPY, PLAN_TEXT, type Locale } from "@/lib/i18n/home";

// The homepage, v3 "Signal" (docs/DESIGN-SPEC-v3.md §7). Six things, once each:
//
//   1. The hero: "Your ads, handled" and the business's website, straight
//      into the free plan.
//   2. The Field — MAIRO's one form — behind the page.
//   3. How it works: Analyze, Create, Track.
//   4. One MAIRO, shown: a conversation where it answers from figures and
//      prepares a change for approval; then one example — a sentence in, an
//      ad and its 30 days out. Both a fictional business, labelled as such.
//      Then what stays in the owner's hands (ControlBand).
//   5. Two plans, from lib/plans only.
//   6. The closing line and the website box again.
//
// Trust, security, legal, help and solutions stay one tap away (the footer
// and "Built for"). Rules above the design: no invented customers, reviews,
// counts, results or integrations; every figure shown is sample data for a
// fictional business and says so; the free plan is free, and a subscription
// is only for building and running real campaigns, each of which waits for
// the owner's approval. The page reads the same without WebGL, without
// script and under reduced motion.

// The same page in English ("/") and Spanish ("/es"): every word comes from
// lib/i18n/home.ts, and the layout, links and figures are shared.
const SOLUTIONS = ["/solutions/local-services", "/solutions/appointments", "/solutions/online-stores"];

export function ConsoleHome({ locale = "en" }: { locale?: Locale }) {
  const t = HOME_COPY[locale];
  const pt = PLAN_TEXT[locale];
  const toolsLive = USABLE_TOOLS().length > 0;
  // The two plans as they're enforced: prices from lib/plans, allowances
  // from the entitlement table the server checks — so the comparison can't
  // promise more than the product gives.
  const plans = PLANS.filter((p) => !p.legacy)
    .slice(0, 2)
    .map((p) => {
      const e = DEFAULT_ENTITLEMENTS[p.tier];
      const trial = trialDaysFor(p.tier);
      return {
        tier: p.tier,
        name: p.name,
        price: `$${p.priceMonthly.toFixed(2)}`,
        line: pt.guidance?.[p.tier] ?? p.spendGuidance,
        start: pt.start(trial),
        rows: [
          pt.rows.accounts(e.ad_account_limit),
          pt.rows.credits(e.studio_credits_monthly),
          pt.rows.changes(e.autopilot),
          pt.rows.members(e.member_limit),
          pt.rows.campaigns(p.limits.campaigns),
        ] as [string, string][],
      };
    });
  return (
    // lang on the page's root, so screen readers and translators read the Spanish page as Spanish.
    <div lang={t.lang} className={`${brandFont.className} relative isolate min-h-screen overflow-x-clip bg-[color:var(--v3-ink)] text-white`}>
      <CinematicBackdrop />
      <RevealOnScroll />
      <ScrollProgress />
      <HomeNav t={t.nav} home={locale === "en" ? "/" : `/${locale}`} />
      <main className="relative z-10">
        <CinematicHero t={t.hero} start={t.start} ad={t.heroAd} />
        <TheWork t={t.work} />
        <HowItWorks t={t.how} />
        <AskMairoScene t={t.ask} />
        <ExampleRun t={t.example} />
        <ControlBand t={t.control} />
        <VersusAgency t={t.versus} />
        <PricingSimple plans={plans} t={t.pricing} />
        <PracticalFaq t={t.faq} />
        <Closing t={t.closing} start={t.start} />
        <nav aria-label={t.builtFor.label} className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center gap-x-6 gap-y-2 px-5 pb-16 sm:px-10 lg:px-16">
          <span className="v3-label">{t.builtFor.label}</span>
          {SOLUTIONS.map((href) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center text-[14.5px] text-white/75 hover:text-white">
              {t.builtFor.items[href.replace("/solutions/", "")]}
            </Link>
          ))}
        </nav>
        {t.englishNote && <p className="mx-auto w-full max-w-[1320px] px-5 pb-12 text-[13px] text-[color:var(--v3-text-3)] sm:px-10 lg:px-16">{t.englishNote}</p>}
      </main>
      <MobileCta label={t.mobileCta} />
      <SiteFooter toolsLive={toolsLive} locale={locale} />
      <LandingBeacon variant="story" />
    </div>
  );
}
