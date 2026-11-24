"use client";

import { useState } from "react";
import { inputClass } from "@/components/ui";
import { WEBSITE_CTAS } from "@/lib/campaigns/ad-copy";
import { HEADLINE_MAX, PRIMARY_TEXT_MAX } from "@/lib/meta/creative-copy";
import { NOTES_MAX, NOTES_PLACEHOLDER, URL_MAX, type AdDetails } from "@/lib/creative-studio/ad-details";

// The optional ad details saved with an uploaded ad: the four words-and-link
// fields a campaign is prefilled with, and the private notes for MAIRO.
// Plain named inputs, so they ride along in whichever <form> holds them —
// the upload form and the Creative Library editor submit the same names.
//
// Inputs are 16px on phones so iOS doesn't zoom into them, and everything
// stacks in one column until there's room for two.

const field = `${inputClass} max-sm:text-base`;
const label = "mb-1.5 block text-[12px] text-neutral-300";
const hint = "mt-1 text-[11px] leading-relaxed text-neutral-500";

function Counter({ value, max }: { value: string; max: number }) {
  if (value.length < max * 0.8) return null;
  return (
    <span className={`ml-2 tabular-nums ${value.length > max ? "text-red-400" : "text-neutral-500"}`}>
      {value.length}/{max}
    </span>
  );
}

export function AdDetailsFields({ initial, idPrefix }: { initial?: Partial<AdDetails> | null; idPrefix: string }) {
  const [primary, setPrimary] = useState(initial?.adPrimaryText ?? "");
  const [headline, setHeadline] = useState(initial?.adHeadline ?? "");
  const [notes, setNotes] = useState(initial?.notesForMairo ?? "");
  const id = (k: string) => `${idPrefix}-${k}`;

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={id("primary")} className={label}>
          Primary text <Counter value={primary} max={PRIMARY_TEXT_MAX} />
        </label>
        <textarea
          id={id("primary")}
          name="adPrimaryText"
          value={primary}
          onChange={(e) => setPrimary(e.target.value)}
          rows={3}
          maxLength={PRIMARY_TEXT_MAX}
          placeholder="The caption that appears with the ad"
          className={`${field} resize-y`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={id("headline")} className={label}>
            Headline <Counter value={headline} max={HEADLINE_MAX} />
          </label>
          <input
            id={id("headline")}
            name="adHeadline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={HEADLINE_MAX}
            placeholder="The short headline for the ad"
            className={field}
          />
        </div>
        <div>
          <label htmlFor={id("cta")} className={label}>Call to action</label>
          <select id={id("cta")} name="adCallToAction" defaultValue={initial?.adCallToAction ?? ""} className={field}>
            <option value="">Choose later</option>
            {WEBSITE_CTAS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={id("url")} className={label}>Destination URL</label>
        <input
          id={id("url")}
          name="adDestinationUrl"
          type="text"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          autoComplete="url"
          defaultValue={initial?.adDestinationUrl ?? ""}
          maxLength={URL_MAX}
          placeholder="https://yourbusiness.com/offer"
          className={field}
        />
        <p className={hint}>Where people go when they click.</p>
      </div>

      <div>
        <label htmlFor={id("notes")} className={label}>
          Notes for MAIRO <span className="text-neutral-500">· private</span> <Counter value={notes} max={NOTES_MAX} />
        </label>
        <textarea
          id={id("notes")}
          name="notesForMairo"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          maxLength={NOTES_MAX}
          placeholder={NOTES_PLACEHOLDER}
          className={`${field} resize-y`}
          aria-describedby={id("notes-hint")}
        />
        <p id={id("notes-hint")} className={hint}>
          Only MAIRO sees these, to understand the offer, audience or how to use the ad. They&rsquo;re never shown in your ad.
        </p>
      </div>
    </div>
  );
}

/** The collapsed "Add ad details" section, closed until the customer opens it. */
export function AdDetailsSection({ idPrefix, initial, open = false }: { idPrefix: string; initial?: Partial<AdDetails> | null; open?: boolean }) {
  return (
    <details
      open={open}
      data-ad-details
      className="group rounded-xl border bg-white/[0.015] [&_summary::-webkit-details-marker]:hidden"
      style={{ borderColor: "var(--v3-line)" }}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[13px] text-white/90 hover:text-white">
        <span>
          Add ad details <span className="text-[11.5px] text-neutral-500">· optional</span>
        </span>
        <span aria-hidden className="text-neutral-500 transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <div className="border-t px-4 pb-4 pt-4" style={{ borderColor: "var(--v3-line)" }}>
        <p className="mb-4 text-[11.5px] leading-relaxed text-neutral-500">
          Saved with this ad. When you use it in a campaign, these fill in the ad&rsquo;s text so you can review them before launch.
        </p>
        <AdDetailsFields idPrefix={idPrefix} initial={initial} />
      </div>
    </details>
  );
}
