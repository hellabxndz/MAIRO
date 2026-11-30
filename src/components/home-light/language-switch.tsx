"use client";

import { LANG_COOKIE, type HomeCopy } from "@/lib/i18n/home";

// The homepage's language button: the other language, named in that
// language ("Español" on the English page, "English" on the Spanish one), so
// someone who can't read the page they landed on can still find it. Choosing
// is remembered for a year, so "/" opens in Spanish next time (src/proxy.ts);
// choosing English clears that.
//
// A plain link, not next/link: a prefetch made before the click would carry
// the old choice and be redirected back to the language just left.

export function LanguageSwitch({ to }: { to: HomeCopy["nav"]["switchTo"] }) {
  const remember = () => {
    try {
      document.cookie = `${LANG_COOKIE}=${to.locale}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
    } catch {
      // Cookies blocked: the link still works, it just isn't remembered.
    }
  };
  return (
    <a
      href={to.href}
      hrefLang={to.locale}
      lang={to.locale}
      aria-label={to.aria}
      onClick={remember}
      data-lang-switch={to.locale}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-[14px] text-[color:var(--lh-ink-2)] transition hover:text-[color:var(--lh-ink)] sm:px-3"
    >
      <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.3">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M1.5 8h13M8 1.5c1.9 2 2.8 4.1 2.8 6.5S9.9 12.5 8 14.5M8 1.5C6.1 3.5 5.2 5.6 5.2 8s.9 4.5 2.8 6.5" />
      </svg>
      <span className="sm:hidden">{to.short}</span>
      <span className="hidden sm:inline">{to.label}</span>
    </a>
  );
}
