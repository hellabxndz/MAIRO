import type { SpecialAdCategory } from "@/generated/prisma/enums";
import { classifyNiche } from "@/lib/tracking/niches";

// What an experienced Meta advertiser already knows about a kind of business
// before the first ad runs: who usually buys, which angles work, what Meta
// requires (a special ad category for housing), and which claims its
// policies forbid. Used by the plan MAIRO writes when its AI is unavailable,
// by the campaign it prefills, and by the review before launch — so a roofer
// and a clothing shop no longer get the same plan.
//
// Every line is built only from what the owner said (business, offering,
// place, offer). Nothing here invents a price, a discount or a review.
// Pure, so scripts/check-playbooks.ts pins it.

export type Concept = { title: string; description: string; format: "image" | "video" | "carousel" };

export type Playbook = {
  nicheId: string;
  /** Who usually buys, as Meta ages. */
  ageMin: number;
  ageMax: number;
  /** Meta's special ad category this kind of business must declare, when there is one. */
  specialAdCategory: SpecialAdCategory | null;
  /** Meta's rules worth knowing before writing an ad for this business. */
  policy: string | null;
  creativeStrategy: string;
  concepts: (f: Facts) => Concept[];
  hooks: (f: Facts) => string[];
  /** Why this audience, in one plain sentence. */
  audienceWhy: string;
};

export type Facts = { businessName: string; offering: string; location: string | null; offer: string | null };

const first = (offering: string) => offering.split(/[:;,.]/)[0].trim() || offering;
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** " in Miami, FL" — unless the offering already names the place ("Junk removal in Miami"). */
const where = (f: Facts) => {
  const city = (f.location ?? "").split(",")[0].trim().toLowerCase();
  return f.location && !(city && first(f.offering).toLowerCase().includes(city)) ? ` in ${f.location}` : "";
};

const HOME: Playbook = {
  nicheId: "home_services",
  ageMin: 28,
  ageMax: 65,
  specialAdCategory: null,
  policy: null,
  audienceWhy: "Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch.",
  creativeStrategy:
    "Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.",
  concepts: (f) => [
    { title: "The problem, gone", description: `A real before-and-after from one of your own ${lower(first(f.offering))} jobs${where(f)}, with one line on how quickly it was done.`, format: "image" },
    { title: "How it works", description: "Three short steps — tell us what needs doing, we come out, it's done — over a short video of your team at work.", format: "video" },
    { title: "Who we help", description: `A carousel: one card per service (${f.offering.slice(0, 120)}), each with a photo of that job.`, format: "carousel" },
  ],
  hooks: (f) =>
    [
      `Need ${lower(first(f.offering))}${where(f)}?`,
      `Tell us what needs doing — ${f.businessName} comes to you.`,
      f.offer ? `${f.offer}.` : `Ask ${f.businessName} for a quote.`,
    ],
};

const BEAUTY: Playbook = {
  nicheId: "beauty",
  ageMin: 25,
  ageMax: 55,
  specialAdCategory: null,
  policy:
    "Meta restricts ads for cosmetic treatments: no before-and-after images that imply a guaranteed result, nothing that points at a person's body or flaws (\"Tired of wrinkles?\"), and prescription treatments such as Botox promoted only as a service of your clinic, to people 18+. Show the experience, the practitioner and the place.",
  audienceWhy: "Aesthetic treatments are mostly booked by adults 25–55 near the clinic; Meta widens from who books.",
  creativeStrategy:
    "Show the clinic, the practitioner and how a visit feels — calm, professional, real. Explain what a treatment involves rather than promising a result, and make booking the next step.",
  concepts: (f) => [
    { title: "Meet the practitioner", description: `A short video of your practitioner explaining what a first visit at ${f.businessName} involves.`, format: "video" },
    { title: "Treatment explained", description: `One treatment you offer (${first(f.offering)}), what it is and how long it takes — no before-and-after.`, format: "image" },
    { title: "Inside the clinic", description: "A carousel of the treatment rooms, the team and the welcome — what a client sees.", format: "carousel" },
  ],
  hooks: (f) => [`${first(f.offering)}${where(f)} at ${f.businessName}.`, `What to expect at your first visit to ${f.businessName}.`, f.offer ? `${f.offer}.` : `Book a consultation at ${f.businessName}.`],
};

const HEALTH: Playbook = { ...BEAUTY, nicheId: "health_clinic", ageMin: 25, ageMax: 65, audienceWhy: "Patients choose a clinic near them; the ads start broad by age within your area and Meta narrows from who books." };

const PROPERTY: Playbook = {
  nicheId: "real_estate",
  ageMin: 18,
  ageMax: 65,
  specialAdCategory: "HOUSING",
  policy:
    "Meta requires property ads to run in its Housing special ad category: no targeting by age, gender or postcode, a location radius of at least 15 miles, and no wording about who is or isn't welcome. MAIRO sets this for you.",
  audienceWhy: "Housing ads can't be targeted by age or gender (Meta's rules), so they reach all adults in your area and Meta finds who responds.",
  creativeStrategy:
    "Lead with something useful to a homeowner or buyer — what a home in their area is worth, a listing, local market facts you can stand behind — and make the next step a short form. Describe homes and areas, never the people who should live there.",
  concepts: (f) => [
    { title: f.offer ? f.offer : "What's your home worth?", description: `A clean image of a local street${where(f)} and one line inviting owners to find out what their home is worth.`, format: "image" },
    { title: "Just listed", description: "A carousel of a current listing: front, kitchen, garden, price.", format: "carousel" },
    { title: "Meet your agent", description: `A short video of your agent introducing ${f.businessName} and the area you cover.`, format: "video" },
  ],
  hooks: (f) => [f.offer ? `${f.offer}${where(f)}.` : `Thinking of selling${where(f)}?`, `${f.businessName}: ${lower(first(f.offering))}.`, f.offer ? `Thinking of buying or selling${where(f)}? Start with a conversation.` : `Buying or selling${where(f)}? Talk to ${f.businessName}.`],
};

const SHOP: Playbook = {
  nicheId: "ecommerce",
  ageMin: 18,
  ageMax: 65,
  specialAdCategory: null,
  policy: null,
  audienceWhy: "For an online shop Meta's own audience finding works best: a broad audience, and the purchases your pixel reports teach it who buys.",
  creativeStrategy:
    "Show the product being worn or used by real people, close enough to see the quality, with the price or the reason to buy in the first line. Short videos and carousels of the range usually beat a single studio shot.",
  concepts: (f) => [
    { title: "On real people", description: `A short video of ${lower(first(f.offering))} being worn or used — movement, fabric, fit.`, format: "video" },
    { title: "The range", description: "A carousel with one product per card and its price.", format: "carousel" },
    { title: "Why it's different", description: `One close-up image with a single line on what makes ${f.businessName}'s products different — only what's true.`, format: "image" },
  ],
  hooks: (f) => [`${first(f.offering)} — ${f.businessName}.`, f.offer ? `${f.offer}.` : `See the new ${lower(first(f.offering))}.`, `Shop ${lower(first(f.offering))} online at ${f.businessName}.`],
};

const BY_NICHE: Record<string, Playbook> = { home_services: HOME, beauty: BEAUTY, health_clinic: HEALTH, real_estate: PROPERTY, ecommerce: SHOP };

/** The playbook for this industry, or null when MAIRO has none (it then keeps its general plan). */
export function playbookFor(industry: string | null | undefined, goal?: string | null): Playbook | null {
  const niche = classifyNiche(industry, goal === "SALES" ? "SALES" : null);
  return BY_NICHE[niche.id] ?? null;
}

/** Meta's special ad category an industry needs, if any. */
export function specialCategoryFor(industry: string | null | undefined): SpecialAdCategory | null {
  return playbookFor(industry)?.specialAdCategory ?? null;
}
