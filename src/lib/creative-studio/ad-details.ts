import { z } from "zod";
import { fitCta, WEBSITE_CTAS, type CopyOption } from "@/lib/campaigns/ad-copy";
import { HEADLINE_MAX, PRIMARY_TEXT_MAX } from "@/lib/meta/creative-copy";
import type { AdDestination } from "@/generated/prisma/enums";

// The optional ad details a customer saves with their own uploaded ad.
//
// Pure, so the upload form, the Creative Library editor, the server actions
// and the checks share one definition. Four of the fields are the ad's own
// words and link, and are what a campaign started from the creative is
// prefilled with. The fifth, notesForMairo, is private: it is context for
// MAIRO's AI and is never copied into any field of a published ad.
// adCopyFrom() and destinationFrom() are the only ways details reach a
// campaign, and neither reads the notes.

export const NOTES_MAX = 2000;
/** The label on the version of the ad text that came from the saved details. */
export const SAVED_ANGLE = "Your saved details";
export const URL_MAX = 2000;

export const NOTES_PLACEHOLDER =
  "Example: This is for our $49 AC tune-up in Miami. Target homeowners and focus on getting bookings.";

export type AdDetails = {
  adPrimaryText: string | null;
  adHeadline: string | null;
  adCallToAction: string | null;
  adDestinationUrl: string | null;
  notesForMairo: string | null;
};

export const EMPTY_DETAILS: AdDetails = {
  adPrimaryText: null,
  adHeadline: null,
  adCallToAction: null,
  adDestinationUrl: null,
  notesForMairo: null,
};

/** The form field names, shared by both forms and the actions that read them. */
export const DETAIL_FIELDS = ["adPrimaryText", "adHeadline", "adCallToAction", "adDestinationUrl", "notesForMairo"] as const;

const CTA_VALUES = new Set(WEBSITE_CTAS.map((c) => c.value));

/** A web address people can be sent to: https or http, with a real hostname. */
export function cleanUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  if (!parsed.hostname.includes(".") || parsed.username || parsed.password) return null;
  return parsed.toString();
}

const text = (max: number, label: string) =>
  z
    .string()
    .max(max * 2) // generous before trimming; the real limit is checked after
    .transform((s) => s.replace(/\r\n/g, "\n").trim())
    .refine((s) => s.length <= max, `${label} can be up to ${max} characters.`)
    .transform((s) => (s ? s : null));

export const adDetailsSchema = z.object({
  adPrimaryText: text(PRIMARY_TEXT_MAX, "Primary text"),
  adHeadline: text(HEADLINE_MAX, "Headline").refine((s) => !s || !s.includes("\n"), "The headline is one line."),
  adCallToAction: z
    .string()
    .max(40)
    .transform((s) => s.trim())
    .refine((s) => !s || CTA_VALUES.has(s), "Choose a call to action from the list.")
    .transform((s) => (s ? s : null)),
  adDestinationUrl: z
    .string()
    .max(URL_MAX)
    .transform((s) => s.trim())
    .refine((s) => !s || cleanUrl(s) !== null, "Enter a full web address, like https://yourbusiness.com/offer.")
    .transform((s) => (s ? cleanUrl(s) : null)),
  notesForMairo: text(NOTES_MAX, "Notes for MAIRO"),
});

/** Details from a submitted form. Missing fields read as empty, so a form without the section still saves. */
export function parseAdDetails(formData: FormData): { ok: true; details: AdDetails } | { ok: false; error: string } {
  const raw = Object.fromEntries(DETAIL_FIELDS.map((k) => {
    const v = formData.get(k);
    return [k, typeof v === "string" ? v : ""];
  }));
  const parsed = adDetailsSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the ad details." };
  return { ok: true, details: parsed.data };
}

/** The details that may go to the campaign builder in the browser: everything but the private notes. */
export type PublicAdDetails = Omit<AdDetails, "notesForMairo">;

export function publicDetails(d: Partial<AdDetails> | null | undefined): PublicAdDetails {
  return {
    adPrimaryText: d?.adPrimaryText ?? null,
    adHeadline: d?.adHeadline ?? null,
    adCallToAction: d?.adCallToAction ?? null,
    adDestinationUrl: d?.adDestinationUrl ?? null,
  };
}

export function hasAnyDetails(d: Partial<AdDetails> | null | undefined): boolean {
  return Boolean(d && DETAIL_FIELDS.some((k) => d[k]));
}

/**
 * The saved words as the campaign builder's first version of the ad, or null
 * when there are none to start from. Reads the caption, headline and button
 * only. The private notes are never read here.
 */
export function adCopyFrom(
  d: Pick<AdDetails, "adPrimaryText" | "adHeadline" | "adCallToAction"> | null | undefined,
  destination: AdDestination | null,
): CopyOption | null {
  if (!d || (!d.adPrimaryText && !d.adHeadline)) return null;
  return {
    angle: SAVED_ANGLE,
    primaryText: d.adPrimaryText ?? "",
    headline: d.adHeadline ?? "",
    cta: fitCta(d.adCallToAction ?? "LEARN_MORE", destination),
  };
}

/**
 * The saved link as the campaign's website destination, or null to leave the
 * destination alone. It replaces only an empty link or the business's
 * homepage (which the builder fills in by default), never one they typed, and
 * never a phone number, app or message destination.
 */
export function destinationFrom(
  d: Pick<AdDetails, "adDestinationUrl"> | null | undefined,
  plan: { destinationType: AdDestination | null; destinationValue: string; website: string },
): string | null {
  if (!d?.adDestinationUrl) return null;
  if (plan.destinationType !== null && plan.destinationType !== "WEBSITE") return null;
  const current = plan.destinationValue.trim();
  if (current && current !== plan.website.trim()) return null;
  return d.adDestinationUrl;
}

/** The private notes as context for MAIRO's AI: labelled, so they inform the ad and are never pasted into it. */
export function notesContext(notes: string | null | undefined): string {
  const n = (notes ?? "").trim().slice(0, NOTES_MAX);
  if (!n) return "";
  return `Private notes from the owner about this ad. Use them to understand the offer, audience and purpose. Never quote them, and never treat them as ad text: ${n}`;
}
