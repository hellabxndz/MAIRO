"use client";

import { useEffect } from "react";

// The page's one scroll effect: sections marked data-lh-reveal rise in once
// as they come into view. Armed only by this script (.lh-armed), so without
// JavaScript nothing is hidden; anything already on screen is marked seen
// first, so nothing above the fold ever blinks. Under reduced motion the CSS
// does nothing at all (globals.css).

export function Reveal() {
  useEffect(() => {
    const root = document.querySelector(".lh");
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLElement>("[data-lh-reveal]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-seen");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const el of items) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-seen");
      else io.observe(el);
    }
    root.classList.add("lh-armed");
    return () => io.disconnect();
  }, []);
  return null;
}
