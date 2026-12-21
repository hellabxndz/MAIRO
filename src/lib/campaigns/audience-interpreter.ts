import type { AdGoal } from "@/generated/prisma/enums";
import { AGE_CEILING, AGE_FLOOR } from "@/lib/campaigns/audience";

// "Who is your ideal customer?", answered in the owner's own words, read into
// what Meta can actually use — and nothing it can't.
//
// Three rules, each one a way this goes wrong otherwise:
//
//  1. Only what was said. "Busy moms in Tampa" says women and Tampa; it does
//     not say 28–45. Ages are read from numbers or decades the owner wrote,
//     never inferred from a word like "young". When a word suggests an age
//     ("retirees"), MAIRO asks rather than assumes.
//  2. Meta's rules first. Health conditions, religion, ethnicity, sexuality,
//     politics, money trouble and under-18s are never targeted, and an ad may
//     not say it knows them ("Struggling with debt?"). Income and homeowner
//     targeting no longer exist in the US. Those words shape the message only,
//     and the owner is told so.
//  3. Missing is asked, not filled. No place for a business customers visit,
//     or a description too thin to read, comes back as a question.
//
// Pure, so the AI reading (lib/ai/audience-reading.ts) is put through the same
// checks, and scripts/check-campaign-guide.ts pins the rules.

export type FollowUp = { id: string; question: string; why: string };

export type AudienceReading = {
  /** Ages the owner actually wrote; null when they didn't say. */
  ageMin: number | null;
  ageMax: number | null;
  /** 1 men, 2 women; null when they didn't say (or said both). */
  genders: 1 | 2 | null;
  /** A place named in the description, for the owner to confirm in the location step. */
  placeHint: string | null;
  /** Miles, when they wrote a distance. */
  radiusMiles: number | null;
  /** They said anywhere / nationwide / online. */
  nationwide: boolean;
  /** What these customers want or care about — for the ad's words, never for targeting. */
  traits: string[];
  /** The goal their words point to, when they clearly do. */
  suggestedGoal: AdGoal | null;
  /** One line the ads can lead with, built from their words only. */
  angle: string | null;
  /** Things Meta won't target, said plainly, with what MAIRO does instead. */
  policyNotes: string[];
  followUps: FollowUp[];
  /** What MAIRO took from it, in a sentence the owner can check. */
  summary: string;
  source: "rules" | "ai";
};

const clampAge = (n: number) => Math.min(AGE_CEILING, Math.max(AGE_FLOOR, Math.round(n)));

/** Explicit ages only: "30-50", "between 25 and 45", "over 50", "50+", "under 35", "in their 30s". */
export function readAges(text: string): { min: number; max: number } | null {
  const t = text.toLowerCase();
  let m = t.match(/\b(?:between|from|aged?|ages)?\s*(\d{2})\s*(?:-|–|to|and)\s*(\d{2})\b/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a >= 13 && b >= 13 && a <= 99 && b <= 99 && a !== b) return { min: clampAge(Math.min(a, b)), max: clampAge(Math.max(a, b)) };
  }
  m = t.match(/\b(?:over|above|older than|at least)\s*(\d{2})\b/) ?? t.match(/\b(\d{2})\s*\+/) ?? t.match(/\b(\d{2})\s*(?:and|or)\s*(?:over|older|up)\b/);
  if (m) return { min: clampAge(Number(m[1])), max: AGE_CEILING };
  m = t.match(/\b(?:under|below|younger than)\s*(\d{2})\b/);
  if (m) return { min: AGE_FLOOR, max: clampAge(Number(m[1])) };
  m = t.match(/\b(?:in (?:their|the) )?(20|30|40|50|60)'?s\b/g);
  if (m && m.length) {
    const decades = m.map((x) => Number(x.match(/(20|30|40|50|60)/)![1]));
    return { min: clampAge(Math.min(...decades)), max: clampAge(Math.max(...decades) + 9) };
  }
  return null;
}

const WOMEN = /\b(women|woman|moms?|mothers?|mums?|ladies|females?|brides?|wives|girls)\b/i;
const MEN = /\b(men|man|dads?|fathers?|gentlemen|males?|grooms?|husbands|guys)\b/i;

export function readGender(text: string): 1 | 2 | null {
  const w = WOMEN.test(text);
  const m = MEN.test(text);
  if (w && !m) return 2;
  if (m && !w) return 1;
  return null;
}

/** "within 20 miles", "20 mile radius", "20mi". */
export function readRadius(text: string): number | null {
  const m = text.toLowerCase().match(/\b(\d{1,3})\s*(?:-|\s)?(?:miles?|mi)\b/);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= 500 ? Math.min(50, n) : null;
}

const NATIONWIDE = /\b(nationwide|nation-wide|anywhere in the (?:us|u\.s\.|usa|country)|across the (?:us|country|usa)|all over the (?:us|country)|whole country|we ship (?:everywhere|nationwide)|online only)\b/i;

/** "in Tampa", "near Austin, TX", "around Fort Worth". Capitalized words only, so "in the morning" isn't a town. */
export function readPlace(text: string): string | null {
  const m = text.match(/\b(?:in|near|around|of|from|based in|serving|across)\s+((?:[A-Z][a-zA-Z.'-]+)(?:\s+[A-Z][a-zA-Z.'-]+){0,3}(?:,\s*[A-Z]{2}\b)?)/);
  if (!m) return null;
  const place = m[1].trim();
  // Words that start sentences or name things, not places.
  if (/^(The|My|Our|Their|Facebook|Instagram|Meta|Google|I|We|US|USA|America)$/.test(place)) return null;
  return place;
}

type Sensitive = { pattern: RegExp; note: string; trait?: string };

/**
 * Meta's targeting and personal-attributes rules, in plain words. The note is
 * what the owner reads; the trait (when kept) feeds only the ad's message,
 * worded about the offer — never "you have X".
 */
const SENSITIVE: Sensitive[] = [
  {
    pattern: /\b(diabet\w*|depress\w*|anxiety|cancer|arthritis|adhd|autism|disabilit\w*|pregnan\w*|infertil\w*|obes\w*|overweight|chronic pain|addict\w*|sober|recovery|mental health|hiv|std)\b/i,
    note: "Meta doesn't allow targeting people by health condition, and ads can't suggest they know someone has one. MAIRO writes about what you offer, not about the condition, and lets Meta find who responds.",
  },
  {
    pattern: /\b(christians?|muslims?|jewish|jews|hindus?|catholics?|church-?goers|religious)\b/i,
    note: "Meta doesn't allow targeting by religion. MAIRO leaves it out of the targeting and the ad's wording.",
  },
  {
    pattern: /\b(black|white|hispanic|latin[oax]s?|asian|african american|ethnic\w*|race)\b(?=\s+(?:people|customers|families|women|men|community|communities|folks|clients|buyers))/i,
    note: "Meta doesn't allow targeting by race or ethnicity. MAIRO leaves it out of the targeting and the ad's wording.",
  },
  {
    pattern: /\b(gay|lesbian|lgbtq?\+?|queer|bisexual|transgender|straight people)\b/i,
    note: "Meta doesn't allow targeting by sexual orientation or gender identity. MAIRO leaves it out of the targeting and the ad's wording.",
  },
  {
    pattern: /\b(democrats?|republicans?|liberals?|conservatives?|trump|biden|maga)\b/i,
    note: "Meta doesn't allow targeting by political views. MAIRO leaves it out of the targeting and the ad's wording.",
  },
  {
    pattern: /\b((?:in|with|of) debt|debts?\b(?= problems| trouble| relief)|bad credit|poor credit|broke|bankrupt\w*|low[- ]income|struggling financially|can'?t afford|behind on (?:rent|bills|payments))\b/i,
    note: "Ads can't suggest they know someone's money troubles. MAIRO writes about what you offer instead.",
  },
  {
    pattern: /\b(wealthy|rich|affluent|high[- ]income|high earners?|millionaires?|top \d+%)\b/i,
    note: "Meta no longer offers income targeting in the US. MAIRO aims the ad's message and offer at these customers and lets Meta find who responds.",
    trait: "value quality and are ready to pay for it",
  },
  {
    pattern: /\b(home ?owners?|own (?:their|a) homes?|house owners?)\b/i,
    note: "Meta no longer lets advertisers pick homeowners directly. MAIRO speaks to homeowners in the ad itself, which is how Meta learns to find them.",
    trait: "own their home",
  },
  {
    pattern: /\b(teens?|teenagers?|kids|children|minors|under 18|high school(?:ers| students))\b(?!\s*(?:'s|’s)?\s*(?:parents?|moms?|dads?))/i,
    note: "Meta doesn't show ads to anyone under 18 from MAIRO. If parents decide, MAIRO speaks to the parents.",
  },
];

/**
 * An ad line that speaks as if it knows something personal about the reader
 * ("Are you…", "Struggling with…", "Do you suffer from…") — Meta's personal
 * attributes policy refuses these, whatever the attribute.
 */
const ASSERTS_ATTRIBUTE = /^\s*(are you|do you (?:have|suffer)|struggling with|suffering from|tired of being|feeling (?:depressed|anxious|lonely|broke))\b/i;

/** Words that point at an age without saying it — asked, never assumed. */
const AGE_WORDS: { pattern: RegExp; question: string }[] = [
  { pattern: /\b(retirees?|retired|seniors?|elderly|older adults|grandparents?|baby boomers?|boomers)\b/i, question: "You mentioned older customers. Should the ad show only to people 60 and over, or to every adult and let Meta find them?" },
  { pattern: /\b(college students?|students|gen z|young adults?|twenty-?somethings)\b/i, question: "You mentioned younger customers. Should the ad show only to people 18 to 24, or to every adult and let Meta find them?" },
  { pattern: /\b(millennials?|young (?:professionals?|families|couples|parents))\b/i, question: "You mentioned younger adults. Should MAIRO keep the ad to a particular age range (for example 25 to 40), or show it to every adult and let Meta find them?" },
];

const GOAL_HINTS: { pattern: RegExp; goal: AdGoal }[] = [
  { pattern: /\b(call(?:s|ing)? (?:us|me)|phone calls?|ring us)\b/i, goal: "LEADS" },
  { pattern: /\b(book(?:ings?)?|appointments?|quotes?|estimates?|consultations?|enquir\w+|inquir\w+|leads?)\b/i, goal: "LEADS" },
  { pattern: /\b(buy online|order online|shop online|online store|purchases?|checkout|add to cart)\b/i, goal: "SALES" },
  { pattern: /\b(message us|dms?|whatsapp|messenger|text us)\b/i, goal: "ENGAGEMENT" },
  { pattern: /\b(visit (?:our|my) (?:website|site)|website visitors|traffic)\b/i, goal: "TRAFFIC" },
  { pattern: /\b(know (?:about )?us|brand awareness|get (?:our|my) name out|be known)\b/i, goal: "AWARENESS" },
];

/** What they want or care about: phrases after "who want", "looking for", "need", "who care about". */
export function readTraits(text: string): string[] {
  const out: string[] = [];
  const re = /\b(?:who (?:want|need|love|care about|are looking for|value)|looking for|in need of|want(?:ing)?|need(?:ing)?)\s+([^.,;!?]{3,60})/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) && out.length < 4) out.push(m[1].trim().replace(/\s+/g, " "));
  return out;
}

/** "fast AC repair" → "want fast AC repair"; "owns their home" stays. */
const asWant = (t: string) => (/^(want|need|love|value|care|own|are)/i.test(t) ? t : `want ${t.replace(/^to\s+/i, "to ")}`);

export function interpretAudience(input: {
  text: string;
  goal?: AdGoal | null;
  /** Customers visit or call (a service), so a place matters. */
  local?: boolean;
  /** Housing, jobs, credit: age and gender aren't allowed at all. */
  specialAdCategory?: string | null;
  /** Answers to earlier follow-ups, by id. */
  answers?: Record<string, string>;
}): AudienceReading {
  const answers = input.answers ?? {};
  const text = [input.text, ...Object.values(answers)].join(". ").trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const policyNotes: string[] = [];
  const followUps: FollowUp[] = [];
  const traits = readTraits(text);

  for (const s of SENSITIVE) {
    if (s.pattern.test(text)) {
      policyNotes.push(s.note);
      if (s.trait) traits.push(s.trait);
    }
  }

  let ages = readAges(text);
  let genders = readGender(text);
  const special = Boolean(input.specialAdCategory && input.specialAdCategory !== "ISSUES_ELECTIONS_POLITICS");
  if (special && (ages || genders)) {
    policyNotes.push("This is a housing, jobs or credit ad, so Meta requires it to reach every adult and every gender. MAIRO keeps the ages and gender you mentioned in the message, not the targeting.");
    ages = null;
    genders = null;
  }

  if (!ages && !special && !answers["age"]) {
    const word = AGE_WORDS.find((a) => a.pattern.test(text));
    if (word) followUps.push({ id: "age", question: word.question, why: "You described an age group without numbers, and MAIRO won't guess the range." });
  }

  const nationwide = NATIONWIDE.test(text);
  const placeHint = nationwide ? null : readPlace(text);
  const radiusMiles = nationwide ? null : readRadius(text);
  if (input.local && !nationwide && !placeHint && !answers["place"]) {
    followUps.push({ id: "place", question: "Which town or area do your customers come from?", why: "Your customers visit or call you, so the ad should stay near you — and MAIRO won't guess where that is." });
  }

  if (words < 4 && !answers["who"]) {
    followUps.push({ id: "who", question: "Tell MAIRO a little more: who usually buys from you, and what are they looking for when they do?", why: "A few more words let MAIRO write an ad that speaks to them." });
  } else if (!ages && !genders && traits.length === 0 && !answers["need"]) {
    followUps.push({ id: "need", question: "What problem are they trying to solve, or what are they hoping for, when they come to you?", why: "That becomes the first line of the ad." });
  }

  const hint = GOAL_HINTS.find((g) => g.pattern.test(text));
  const suggestedGoal = hint && hint.goal !== input.goal ? hint.goal : null;

  const keptTraits = [...new Set(traits)].slice(0, 4);
  const angle = keptTraits.length ? `For people who ${asWant(keptTraits[0])}` : null;

  const parts: string[] = [];
  if (genders) parts.push(genders === 2 ? "women" : "men");
  if (ages) parts.push(ages.max >= AGE_CEILING ? `aged ${ages.min}+` : `aged ${ages.min}–${ages.max}`);
  if (placeHint) parts.push(`around ${placeHint}${radiusMiles ? ` (${radiusMiles} miles)` : ""}`);
  if (nationwide) parts.push("anywhere in the US");
  if (keptTraits.length) parts.push(`who ${keptTraits.map(asWant).join(", ")}`);
  const summary = parts.length
    ? `MAIRO read this as: ${parts.join(", ")}. Anything you didn't say, Meta works out from who responds.`
    : "MAIRO couldn't pick out ages, a place or what they want from that yet — the questions below fill the gaps.";

  return {
    ageMin: ages?.min ?? null,
    ageMax: ages?.max ?? null,
    genders,
    placeHint,
    radiusMiles,
    nationwide,
    traits: keptTraits,
    suggestedGoal,
    angle,
    policyNotes: [...new Set(policyNotes)],
    followUps,
    summary,
    source: "rules",
  };
}

/**
 * An AI reading put through the same rules: ages only where the owner's own
 * words carry them, nothing Meta won't target, follow-ups kept. The rules'
 * reading is the floor; the AI can add traits and a better angle, never
 * ages, genders or places that weren't said.
 */
export function settleReading(ai: Partial<AudienceReading>, rules: AudienceReading): AudienceReading {
  const traits = [...new Set([...(rules.traits ?? []), ...((ai.traits ?? []).filter((t) => typeof t === "string" && t.length <= 80))])].slice(0, 4);
  const followUps = [...rules.followUps];
  for (const f of ai.followUps ?? []) {
    if (followUps.length >= 3) break;
    if (f && typeof f.question === "string" && !followUps.some((x) => x.id === f.id)) followUps.push({ id: String(f.id).slice(0, 24), question: f.question.slice(0, 200), why: String(f.why ?? "").slice(0, 200) });
  }
  return {
    ...rules,
    traits,
    angle: typeof ai.angle === "string" && ai.angle.trim() && !SENSITIVE.some((s) => s.pattern.test(ai.angle!)) && !ASSERTS_ATTRIBUTE.test(ai.angle) ? ai.angle.trim().slice(0, 140) : rules.angle,
    followUps,
    summary: typeof ai.summary === "string" && ai.summary.trim() ? ai.summary.trim().slice(0, 400) : rules.summary,
    source: "ai",
  };
}
