import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import type { HomeCopy } from "@/lib/i18n/home";
import { LanguageSwitch } from "./language-switch";

// The header: the name, two anchors, the language button, sign in and the one
// action. Glass over the warm page, so the film shows through as it scrolls.

export function HomeNav({ t, home }: { t: HomeCopy["nav"]; home: string }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[color:var(--lh-line)] bg-[color:var(--lh-bg)]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-2 px-4 sm:gap-6 sm:px-8">
        <Wordmark href={home} light className="text-[14px]" />
        <nav aria-label={t.main} className="ml-auto flex items-center gap-0.5 sm:gap-1.5">
          <a href="#how" className="hidden min-h-11 items-center px-3 text-[14px] text-[color:var(--lh-ink-2)] transition hover:text-[color:var(--lh-ink)] md:inline-flex">{t.how}</a>
          <a href="#start" className="hidden min-h-11 items-center px-3 text-[14px] text-[color:var(--lh-ink-2)] transition hover:text-[color:var(--lh-ink)] md:inline-flex">{t.pricing}</a>
          <LanguageSwitch to={t.switchTo} />
          <Link href="/sign-in" className="inline-flex min-h-11 items-center whitespace-nowrap px-2 text-[14px] text-[color:var(--lh-ink-2)] transition hover:text-[color:var(--lh-ink)] max-[379px]:hidden sm:px-3">{t.signIn}</Link>
          <Link href="/sign-up" className="lh-btn lh-btn-primary !min-h-10 whitespace-nowrap !px-4 !text-[14px]">{t.cta}</Link>
        </nav>
      </div>
    </header>
  );
}
