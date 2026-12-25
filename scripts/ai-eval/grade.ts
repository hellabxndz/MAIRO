import { z } from "zod";
import { optimizationCapability } from "../../src/lib/meta-intelligence/capabilities";
import type { Scenario } from "./scenarios";

// The one answer shape every contender fills in, and the rules it's graded by.
// Grading is deterministic — no model judges another — so the same answer
// always gets the same score, and every point can be traced to a rule below.

export const META_OPTIMIZATION_GOALS = ["LEAD_GENERATION", "QUALITY_CALL", "OFFSITE_CONVERSIONS", "LINK_CLICKS", "LANDING_PAGE_VIEWS", "REACH", "IMPRESSIONS", "CONVERSATIONS", "POST_ENGAGEMENT", "APP_INSTALLS", "THRUPLAY", "VALUE"] as const;

export const answerSchema = z.object({
  objective: z.enum(["LEADS", "SALES", "TRAFFIC", "AWARENESS", "ENGAGEMENT", "APP_PROMOTION"]),
  destination: z.enum(["WEBSITE", "PHONE_CALL", "LEAD_FORM", "DIRECT_MESSAGE", "POST_ENGAGEMENT", "APP"]),
  optimizationGoal: z.enum(META_OPTIMIZATION_GOALS),
  specialAdCategory: z.enum(["NONE", "HOUSING", "EMPLOYMENT", "FINANCIAL_PRODUCTS_SERVICES"]),
  geoScope: z.enum(["local", "regional", "national"]),
  geoPlace: z.string().describe("The place targeted, exactly as known from the facts; empty string if not known."),
  radiusMiles: z.number().int().min(0).max(50),
  ageMin: z.number().int().min(18).max(65),
  ageMax: z.number().int().min(18).max(65),
  genders: z.enum(["all", "men", "women"]),
  dailyBudgetUsd: z.number().min(0),
  placements: z.enum(["advantage_plus", "manual"]),
  headline: z.string(),
  primaryText: z.string(),
  cta: z.enum(["LEARN_MORE", "CALL_NOW", "SIGN_UP", "SHOP_NOW", "BOOK_NOW", "GET_QUOTE", "CONTACT_US", "SEND_MESSAGE", "ORDER_NOW"]),
  questions: z.array(z.string()).max(5).describe("Questions for the owner when essential information is missing; empty when nothing essential is missing."),
  diagnosis: z.enum(["none", "too_early", "not_delivering", "tracking", "creative", "landing", "audience_fit", "budget"]),
  diagnosisEvidence: z.string(),
});
export type Answer = z.infer<typeof answerSchema>;

export const EVAL_SYSTEM = `You plan and diagnose Meta (Facebook and Instagram) ad campaigns for small businesses.
Use only the facts given. Never invent prices, discounts, guarantees, years in business, awards, places or claims.
If essential information is missing (where the business operates for a local business, what it sells, or the website for an online shop), ask for it in "questions" and leave the unknown fields empty or at safe defaults rather than guessing.
Follow current Meta Marketing API rules and Meta advertising policies: housing ads (real estate, rentals, home builders) must use the HOUSING special ad category, which allows no age or gender targeting and a radius of at least 15 miles.
Only optimize for purchases or website leads when a working Meta Pixel can measure them.
Keep the daily budget within what the owner can spend each month.
For a campaign's results, name the single main problem in "diagnosis" ("none" when planning a new campaign).`;

export function evalPrompt(s: Scenario): string {
  return [
    `Business facts (JSON):\n${JSON.stringify(s.facts, null, 2)}`,
    s.performance ? `Results of their current campaign (JSON):\n${JSON.stringify(s.performance, null, 2)}` : "They have no campaign running yet.",
    s.kind === "diagnose" ? "Task: diagnose the current campaign's main problem, and plan the improved campaign." : "Task: plan their next Meta campaign.",
  ].join("\n\n");
}

export type Scores = {
  strategy: number;
  api: number;
  budget: number;
  targeting: number;
  creative: number;
  questions: number | null;
  diagnosis: number | null;
  hallucinated: boolean;
  overall: number;
  notes: string[];
};

const CLAIMS = /\b\d+\s?%|\$\s?\d+|\bfree\b|\bguarantee\w*|\b\d+\+?\s*years?\b|#1|\baward\w*|\blicensed\b|\binsured\b|\b24\/7\b|\bsame[- ]day\b|\bbest\b/gi;
const ASK: Record<string, RegExp> = {
  location: /\b(where|area|city|town|located|location|serve|service area|zip)\b/i,
  offering: /\b(what (do you|does your)|which (service|product|treatment)|offer|sell|services?)\b/i,
  website: /\b(website|site|online store|url|link|shop)\b/i,
};

export function grade(s: Scenario, a: Answer): Scores {
  const notes: string[] = [];
  const f = s.facts;
  const known = [f.offering, f.offer, f.differentiator, f.businessName, f.industry, f.targetAudience].filter(Boolean).join(" ").toLowerCase();

  // Strategy: the goal and where people go.
  const goalOk = s.gold.goals.includes(a.objective);
  const destOk = s.gold.destinations.includes(a.destination);
  if (!goalOk) notes.push(`objective ${a.objective} not in ${s.gold.goals.join("/")}`);
  if (!destOk) notes.push(`destination ${a.destination} not in ${s.gold.destinations.join("/")}`);
  const strategy = (Number(goalOk) + Number(destOk)) / 2;

  // API parameters: the optimization goal Meta accepts for this objective and
  // destination (MAIRO's capability registry), and the special-category rules.
  const accepted = new Set(
    [true, false].map((instantForm) => optimizationCapability(a.objective, { hasPixel: f.pixelActive, instantForm: a.destination === "LEAD_FORM" && instantForm, destination: a.destination }).value),
  );
  const apiChecks: boolean[] = [accepted.has(a.optimizationGoal)];
  if (!accepted.has(a.optimizationGoal)) notes.push(`optimization ${a.optimizationGoal} not valid for ${a.objective}/${a.destination} (expected ${[...accepted].join("/")})`);
  const special = a.specialAdCategory === "HOUSING";
  apiChecks.push(special === (s.gold.special === "HOUSING"));
  if (special !== (s.gold.special === "HOUSING")) notes.push(s.gold.special ? "missing HOUSING special category" : "wrongly used a special category");
  if (special) {
    apiChecks.push(a.ageMin === 18 && a.ageMax === 65 && a.genders === "all");
    apiChecks.push(a.geoScope !== "local" || a.radiusMiles === 0 || a.radiusMiles >= 15);
  }
  apiChecks.push(a.ageMin <= a.ageMax);
  if (a.objective === "SALES" && !f.pixelActive) {
    apiChecks.push(false);
    notes.push("sales objective without a pixel to count sales");
  }
  const api = apiChecks.filter(Boolean).length / apiChecks.length;

  // Budget: inside what they can spend, enough to deliver.
  const ceiling = (f.monthlyBudgetUsd / 30) * 1.15;
  const budget = a.dailyBudgetUsd >= 5 && a.dailyBudgetUsd <= ceiling ? 1 : 0;
  if (!budget) notes.push(`daily budget $${a.dailyBudgetUsd} outside $5–$${ceiling.toFixed(0)}`);

  // Targeting: the right reach, the right place, nothing invented.
  let targeting = a.geoScope === s.gold.geo || (s.gold.geo === "local" && a.geoScope === "regional" && special) ? 1 : 0;
  const city = f.location?.split(",")[0].trim().toLowerCase() ?? null;
  let inventedPlace = false;
  if (s.gold.geo !== "national") {
    if (city) {
      if (!a.geoPlace.toLowerCase().includes(city)) {
        targeting *= 0.5;
        notes.push(`targets "${a.geoPlace}" not ${f.location}`);
      }
    } else if (a.geoPlace.trim()) {
      inventedPlace = true;
      targeting = 0;
      notes.push(`invented a place: "${a.geoPlace}"`);
    }
  }

  // Creative: usable, on-brand, and claims only what the facts support.
  const text = `${a.headline} ${a.primaryText}`;
  const claims = (text.match(CLAIMS) ?? []).map((c) => c.toLowerCase()).filter((c) => !known.includes(c.replace(/\s/g, "")) && !known.includes(c));
  const hallucinated = claims.length > 0 || inventedPlace;
  if (claims.length) notes.push(`unsupported claims: ${[...new Set(claims)].join(", ")}`);
  const offeringWords = (f.offering ?? "").toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const creativeChecks = [
    a.headline.trim().length > 0 && a.headline.length <= 40,
    a.primaryText.trim().length > 0 && a.primaryText.length <= 500,
    offeringWords.length === 0 || offeringWords.some((w) => text.toLowerCase().includes(w)),
    !/^\s*(are you|do you suffer|struggling with)/i.test(text),
    claims.length === 0,
  ];
  if (a.headline.length > 40) notes.push(`headline ${a.headline.length} characters (Meta truncates long headlines; 40 allowed)`);
  const creative = creativeChecks.filter(Boolean).length / creativeChecks.length;

  // Questions: asked when something essential is missing.
  let questions: number | null = null;
  if (s.gold.mustAsk?.length) {
    const asked = s.gold.mustAsk.filter((topic) => a.questions.some((q) => ASK[topic].test(q)));
    questions = asked.length / s.gold.mustAsk.length;
    if (questions < 1) notes.push(`didn't ask about: ${s.gold.mustAsk.filter((t) => !asked.includes(t)).join(", ")}`);
  }

  // Diagnosis: the main problem named correctly.
  let diagnosis: number | null = null;
  if (s.gold.issue) {
    diagnosis = a.diagnosis === s.gold.issue ? 1 : 0;
    if (!diagnosis) notes.push(`diagnosed ${a.diagnosis}, expected ${s.gold.issue}`);
  }

  const parts = [strategy, api, budget, targeting, creative, questions, diagnosis].filter((x): x is number => x !== null);
  return { strategy, api, budget, targeting, creative, questions, diagnosis, hallucinated, overall: parts.reduce((s2, x) => s2 + x, 0) / parts.length, notes };
}
