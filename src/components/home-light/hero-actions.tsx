"use client";

import Link from "next/link";
import { heroVariant, track } from "@/lib/analytics/track";
import { REPLAY_EVENT } from "./hero-film";

// The hero's two buttons. "Get started" opens the existing sign-up; "See it in
// action" brings the demo into view and plays it again. Both are plain links,
// so they work before (and without) any script.

export function HeroActions({ primary, secondary }: { primary: string; secondary: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link href="/sign-up" data-cta="get-started" onClick={() => track({ name: "hero_cta", props: { cta: "sign_up", variant: heroVariant() } })} className="lh-btn lh-btn-primary">
        {primary}
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[color:var(--lh-lime)]" />
      </Link>
      <a
        href="#demo"
        data-cta="see-it"
        onClick={() => {
          track({ name: "hero_cta", props: { cta: "watch", variant: heroVariant() } });
          window.dispatchEvent(new Event(REPLAY_EVENT));
        }}
        className="lh-btn lh-btn-secondary"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M5 3.5v9l7-4.5-7-4.5Z" />
        </svg>
        {secondary}
      </a>
    </div>
  );
}
