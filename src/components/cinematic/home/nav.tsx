import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import type { HomeCopy } from "@/lib/i18n/home";
import { LanguageSwitch } from "./language-switch";

// The homepage's header: the wordmark, two anchors, the language button,
// sign in, and the one action — which takes the visitor to the website box,
// not to another form. Nothing else — the rest of the site is one tap away
// in the footer.

export function HomeNav({ t, home = "/" }: { t: HomeCopy["nav"]; home?: string }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[color:var(--v3-line)] bg-[color:var(--v3-ink)]/90">
      <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center gap-3 px-4 sm:gap-6 sm:px-10 lg:px-16">
        <Wordmark href={home} className="text-[15px]" />
        <nav aria-label={t.main} className="ml-auto flex items-center gap-0.5 sm:gap-2">
          <a href="#how" className="hidden min-h-11 items-center px-3 text-[14px] text-white/65 transition hover:text-white md:inline-flex">{t.how}</a>
          <a href="#pricing" className="hidden min-h-11 items-center px-3 text-[14px] text-white/65 transition hover:text-white md:inline-flex">{t.pricing}</a>
          <LanguageSwitch to={t.switchTo} />
          <Link href="/sign-in" className="inline-flex min-h-11 items-center whitespace-nowrap px-2.5 text-[14px] text-white/80 transition hover:text-white sm:px-3">{t.signIn}</Link>
          {/* Phones: the website box with the same button is right under the
              header, and the bar at the bottom takes over once it scrolls away. */}
          <a href="#hero-website" className="cine-cta hidden min-h-10 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-semibold sm:inline-flex">{t.cta}</a>
        </nav>
      </div>
    </header>
  );
}
