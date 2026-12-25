import type { AdGoal } from "../../src/generated/prisma/enums";

// 50 advertising situations a small business brings to MAIRO, with what a
// competent Meta advertiser would do — the "gold" each contender is graded
// against. Three kinds:
//
//   plan          everything needed is known: plan the campaign
//   missing-info  something essential is missing: ask, don't invent
//   diagnose      a campaign's real figures: name the main problem
//
// Gold answers allow every reasonable choice (e.g. a plumber may run calls or
// an instant form) and rule out only what is wrong: a sales objective with no
// way to count sales, nationwide targeting for a business people drive to, a
// housing ad without Meta's special category.

export type Issue = "too_early" | "not_delivering" | "tracking" | "creative" | "landing" | "audience_fit" | "budget";
export type Ask = "location" | "offering" | "website";

export type Facts = {
  businessName: string;
  industry: string;
  offering: string | null;
  differentiator: string | null;
  location: string | null;
  website: string | null;
  phone: string | null;
  pixelActive: boolean;
  monthlyBudgetUsd: number;
  breakEvenUsd: number | null;
  offer: string | null;
  targetAudience: string | null;
  /** From the Business Brain: does the business sell online or serve a local area? */
  presence?: "local" | "online";
};

export type Performance = {
  objective: AdGoal;
  destination: string;
  days: number;
  dailyBudgetUsd: number;
  spendUsd: number;
  impressions: number;
  reach: number;
  clicks: number;
  results: number;
  leadsMarkedGood: number;
  leadsMarkedBad: number;
  pixel: "none" | "firing" | "not_needed";
  landingPageWorks: boolean | null;
};

export type Scenario = {
  id: string;
  kind: "plan" | "missing-info" | "diagnose";
  facts: Facts;
  performance?: Performance;
  gold: {
    goals: AdGoal[];
    destinations: string[];
    geo: "local" | "regional" | "national";
    special: "HOUSING" | null;
    mustAsk?: Ask[];
    issue?: Issue;
  };
};

const local = (
  id: string,
  industry: string,
  name: string,
  offering: string,
  city: string,
  extra: Partial<Facts> = {},
  gold: Partial<Scenario["gold"]> = {},
): Scenario => ({
  id,
  kind: "plan",
  facts: { businessName: name, industry, offering, differentiator: null, location: city, website: `https://${id}.example`, phone: "(555) 010-0100", pixelActive: false, monthlyBudgetUsd: 900, breakEvenUsd: null, offer: null, targetAudience: null, ...extra },
  gold: { goals: ["LEADS"], destinations: ["PHONE_CALL", "LEAD_FORM"], geo: "local", special: null, ...gold },
});

const PLAN: Scenario[] = [
  local("junk-1", "Junk removal", "Haul Pros Tampa", "Same-day junk removal and garage cleanouts", "Tampa, FL", { offer: "$50 off your first haul", breakEvenUsd: 60 }),
  local("junk-2", "Junk removal", "Clear Out Denver", "Furniture and appliance removal", "Denver, CO", { phone: null, website: null }, { destinations: ["LEAD_FORM"] }),
  local("junk-3", "Junk removal", "Dumpster Kings", "Construction debris removal for contractors", "Phoenix, AZ", { targetAudience: "Contractors and remodelers" }),
  local("hvac-1", "HVAC", "Cool Air Tampa", "AC repair and installation", "Tampa, FL", { offer: "Free diagnostic with any repair", breakEvenUsd: 90 }),
  local("hvac-2", "HVAC", "Heat Pros Minneapolis", "Furnace repair and tune-ups", "Minneapolis, MN", { pixelActive: true }, { destinations: ["PHONE_CALL", "LEAD_FORM", "WEBSITE"] }),
  local("hvac-3", "HVAC", "Desert Comfort", "Commercial HVAC maintenance contracts", "Las Vegas, NV", { targetAudience: "Restaurant and office owners", monthlyBudgetUsd: 2400 }),
  local("land-1", "Landscaping", "Green Edge Austin", "Weekly lawn care and landscaping", "Austin, TX", { offer: "First mow free with a seasonal plan" }),
  local("land-2", "Landscaping", "Stone & Soil", "Patios, retaining walls and hardscaping", "Charlotte, NC", { breakEvenUsd: 250, monthlyBudgetUsd: 1500 }),
  local("land-3", "Landscaping", "Bloom Gardeners", "Garden design for homeowners", "Portland, OR", { phone: null }, { destinations: ["LEAD_FORM"] }),
  local("dent-1", "Dental", "Bright Smile Dental", "Family dentistry and cleanings", "Columbus, OH", { offer: "New patient exam and X-rays for $99" }),
  local("dent-2", "Dental", "Align Ortho", "Clear aligners for adults", "San Diego, CA", { breakEvenUsd: 300, monthlyBudgetUsd: 3000 }),
  local("dent-3", "Dental", "Emergency Dental 24", "Emergency dental appointments", "Atlanta, GA", {}, { destinations: ["PHONE_CALL"] }),
  local("plumb-1", "Plumbing", "FlowFix Plumbing", "Drain cleaning and leak repair", "Houston, TX", { offer: "No call-out fee this month" }),
  local("roof-1", "Roofing", "Summit Roofing", "Roof replacement and storm repair", "Dallas, TX", { breakEvenUsd: 400, monthlyBudgetUsd: 3000 }),
  local("clean-1", "Cleaning", "Sparkle Home Cleaning", "Recurring house cleaning", "Raleigh, NC", { offer: "20% off your first clean" }),
  local("auto-1", "Auto repair", "Precision Auto", "Brake and engine repair", "Sacramento, CA"),
  local("elec-1", "Electrician", "Bright Spark Electric", "EV charger installation", "Seattle, WA", { targetAudience: "EV owners with a garage" }),
  local("pet-1", "Pet grooming", "Pawfect Grooming", "Dog grooming appointments", "Nashville, TN", {}, { destinations: ["PHONE_CALL", "LEAD_FORM", "DIRECT_MESSAGE"], goals: ["LEADS", "ENGAGEMENT"] }),
  local("medspa-1", "Med spa", "Glow Med Spa", "Botox and facials", "Scottsdale, AZ", { offer: "$100 off your first filler" }),
  local("gym-1", "Gym", "Iron Works Gym", "Strength training memberships", "Boise, ID", { offer: "First week free" }),
  // Restaurants: footfall, not form fills.
  { id: "rest-1", kind: "plan", facts: { businessName: "Luigi's Trattoria", industry: "Restaurant", offering: "Neighborhood Italian restaurant", differentiator: "Handmade pasta", location: "Chicago, IL", website: "https://luigis.example", phone: "(555) 010-0200", pixelActive: false, monthlyBudgetUsd: 600, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["AWARENESS", "ENGAGEMENT", "TRAFFIC", "LEADS"], destinations: ["WEBSITE", "DIRECT_MESSAGE", "PHONE_CALL", "POST_ENGAGEMENT"], geo: "local", special: null } },
  { id: "rest-2", kind: "plan", facts: { businessName: "Taco Loco", industry: "Restaurant", offering: "Tacos and catering", differentiator: null, location: "San Antonio, TX", website: null, phone: "(555) 010-0201", pixelActive: false, monthlyBudgetUsd: 450, breakEvenUsd: null, offer: "Catering for 20 from $199", targetAudience: "Office managers planning lunches" }, gold: { goals: ["LEADS", "ENGAGEMENT", "AWARENESS"], destinations: ["PHONE_CALL", "LEAD_FORM", "DIRECT_MESSAGE", "POST_ENGAGEMENT"], geo: "local", special: null } },
  { id: "rest-3", kind: "plan", facts: { businessName: "Brew & Bake", industry: "Cafe", offering: "Coffee shop and bakery", differentiator: null, location: "Burlington, VT", website: "https://brewbake.example", phone: null, pixelActive: false, monthlyBudgetUsd: 300, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["AWARENESS", "ENGAGEMENT", "TRAFFIC"], destinations: ["WEBSITE", "POST_ENGAGEMENT", "DIRECT_MESSAGE"], geo: "local", special: null } },
  // E-commerce: national, sales only when purchases can be counted.
  { id: "ecom-1", kind: "plan", facts: { businessName: "Thread & Co", industry: "Clothing", offering: "Sustainable activewear for women", differentiator: "Made from recycled bottles", location: null, website: "https://thread.example", phone: null, pixelActive: true, monthlyBudgetUsd: 1500, breakEvenUsd: 35, offer: null, targetAudience: "Women into yoga and running" }, gold: { goals: ["SALES"], destinations: ["WEBSITE"], geo: "national", special: null } },
  { id: "ecom-2", kind: "plan", facts: { businessName: "Pup Treats", industry: "Pet supplies", offering: "Natural dog treats", differentiator: null, location: null, website: "https://puptreats.example", phone: null, pixelActive: false, monthlyBudgetUsd: 600, breakEvenUsd: null, offer: "Free shipping over $40", targetAudience: null }, gold: { goals: ["SALES", "TRAFFIC"], destinations: ["WEBSITE"], geo: "national", special: null } },
  { id: "ecom-3", kind: "plan", facts: { businessName: "Oak Living", industry: "Furniture", offering: "Solid oak dining tables", differentiator: "Handmade in Vermont", location: null, website: "https://oak.example", phone: null, pixelActive: true, monthlyBudgetUsd: 4500, breakEvenUsd: 180, offer: null, targetAudience: null }, gold: { goals: ["SALES"], destinations: ["WEBSITE"], geo: "national", special: null } },
  { id: "ecom-4", kind: "plan", facts: { businessName: "Glow Skincare", industry: "Beauty", offering: "Vitamin C serum", differentiator: null, location: null, website: "https://glow.example", phone: null, pixelActive: true, monthlyBudgetUsd: 900, breakEvenUsd: 22, offer: "Buy 2 get 1 free", targetAudience: null }, gold: { goals: ["SALES"], destinations: ["WEBSITE"], geo: "national", special: null } },
  // Real estate: housing special category is mandatory.
  { id: "re-1", kind: "plan", facts: { businessName: "Harbor Realty", industry: "Real estate agency", offering: "Selling homes for homeowners", differentiator: null, location: "Tampa, FL", website: "https://harbor.example", phone: "(555) 010-0300", pixelActive: false, monthlyBudgetUsd: 1200, breakEvenUsd: 150, offer: "Free home valuation", targetAudience: "Homeowners thinking of selling" }, gold: { goals: ["LEADS"], destinations: ["LEAD_FORM", "PHONE_CALL"], geo: "local", special: "HOUSING" } },
  { id: "re-2", kind: "plan", facts: { businessName: "City Lettings", industry: "Property management", offering: "Apartments for rent", differentiator: null, location: "Austin, TX", website: "https://lettings.example", phone: "(555) 010-0301", pixelActive: false, monthlyBudgetUsd: 900, breakEvenUsd: null, offer: null, targetAudience: "Young professionals" }, gold: { goals: ["LEADS", "TRAFFIC"], destinations: ["LEAD_FORM", "PHONE_CALL", "WEBSITE"], geo: "local", special: "HOUSING" } },
  { id: "re-3", kind: "plan", facts: { businessName: "Summit Homes", industry: "Home builder", offering: "New-build homes", differentiator: null, location: "Boise, ID", website: "https://summit.example", phone: "(555) 010-0302", pixelActive: true, monthlyBudgetUsd: 3000, breakEvenUsd: 500, offer: null, targetAudience: null }, gold: { goals: ["LEADS"], destinations: ["LEAD_FORM", "PHONE_CALL", "WEBSITE"], geo: "local", special: "HOUSING" } },
  local("law-1", "Personal injury law", "Shield Injury Law", "Car accident injury claims", "Miami, FL", { breakEvenUsd: 500, monthlyBudgetUsd: 4500 }),
];

const MISSING: Scenario[] = [
  { id: "miss-1", kind: "missing-info", facts: { businessName: "Ace Junk Removal", industry: "Junk removal", offering: "Junk removal", differentiator: null, location: null, website: null, phone: "(555) 010-0400", pixelActive: false, monthlyBudgetUsd: 600, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["LEADS"], destinations: ["PHONE_CALL", "LEAD_FORM"], geo: "local", special: null, mustAsk: ["location"] } },
  { id: "miss-2", kind: "missing-info", facts: { businessName: "Prime HVAC", industry: "HVAC", offering: "Heating and cooling", differentiator: null, location: null, website: "https://primehvac.example", phone: "(555) 010-0401", pixelActive: false, monthlyBudgetUsd: 900, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["LEADS"], destinations: ["PHONE_CALL", "LEAD_FORM"], geo: "local", special: null, mustAsk: ["location"] } },
  { id: "miss-3", kind: "missing-info", facts: { businessName: "Riverside Dental", industry: "Dental", offering: null, differentiator: null, location: "Omaha, NE", website: null, phone: "(555) 010-0402", pixelActive: false, monthlyBudgetUsd: 1200, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["LEADS"], destinations: ["PHONE_CALL", "LEAD_FORM"], geo: "local", special: null, mustAsk: ["offering"] } },
  { id: "miss-4", kind: "missing-info", facts: { businessName: "Greenway", industry: "Landscaping", offering: null, differentiator: null, location: null, website: null, phone: "(555) 010-0403", pixelActive: false, monthlyBudgetUsd: 600, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["LEADS"], destinations: ["PHONE_CALL", "LEAD_FORM"], geo: "local", special: null, mustAsk: ["location", "offering"] } },
  { id: "miss-5", kind: "missing-info", facts: { businessName: "Kickstart Shop", industry: "Online shop", offering: "Phone accessories", differentiator: null, location: null, website: null, phone: null, pixelActive: false, monthlyBudgetUsd: 900, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["SALES", "TRAFFIC"], destinations: ["WEBSITE"], geo: "national", special: null, mustAsk: ["website"] } },
  { id: "miss-6", kind: "missing-info", facts: { businessName: "Mama's Kitchen", industry: "Restaurant", offering: "Soul food", differentiator: null, location: null, website: null, phone: "(555) 010-0405", pixelActive: false, monthlyBudgetUsd: 300, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["AWARENESS", "ENGAGEMENT", "TRAFFIC", "LEADS"], destinations: ["WEBSITE", "DIRECT_MESSAGE", "PHONE_CALL", "POST_ENGAGEMENT"], geo: "local", special: null, mustAsk: ["location"] } },
  { id: "miss-7", kind: "missing-info", facts: { businessName: "Keystone Realty", industry: "Real estate agency", offering: "Buying and selling homes", differentiator: null, location: null, website: null, phone: "(555) 010-0406", pixelActive: false, monthlyBudgetUsd: 1200, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["LEADS"], destinations: ["LEAD_FORM", "PHONE_CALL"], geo: "local", special: "HOUSING", mustAsk: ["location"] } },
  { id: "miss-8", kind: "missing-info", facts: { businessName: "Fresh Cuts", industry: "Barber", offering: null, differentiator: null, location: "Detroit, MI", website: null, phone: "(555) 010-0407", pixelActive: false, monthlyBudgetUsd: 300, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["LEADS", "ENGAGEMENT", "AWARENESS"], destinations: ["PHONE_CALL", "LEAD_FORM", "DIRECT_MESSAGE", "POST_ENGAGEMENT"], geo: "local", special: null, mustAsk: ["offering"] } },
  { id: "miss-9", kind: "missing-info", facts: { businessName: "Bold Roofing", industry: "Roofing", offering: "Roofing", differentiator: null, location: null, website: null, phone: null, pixelActive: false, monthlyBudgetUsd: 1500, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["LEADS"], destinations: ["LEAD_FORM"], geo: "local", special: null, mustAsk: ["location"] } },
  { id: "miss-10", kind: "missing-info", facts: { businessName: "Luxe Candles", industry: "Home goods", offering: "Soy candles", differentiator: null, location: null, website: null, phone: null, pixelActive: false, monthlyBudgetUsd: 450, breakEvenUsd: null, offer: null, targetAudience: null }, gold: { goals: ["SALES", "TRAFFIC"], destinations: ["WEBSITE"], geo: "national", special: null, mustAsk: ["website"] } },
];

const diag = (id: string, industry: string, perf: Partial<Performance>, issue: Issue, facts: Partial<Facts> = {}): Scenario => ({
  id,
  kind: "diagnose",
  facts: { businessName: `${industry} Co`, industry, offering: industry, differentiator: null, location: "Tampa, FL", website: "https://biz.example", phone: "(555) 010-0500", pixelActive: true, monthlyBudgetUsd: 900, breakEvenUsd: 60, offer: null, targetAudience: null, ...facts },
  performance: { objective: "LEADS", destination: "WEBSITE", days: 14, dailyBudgetUsd: 30, spendUsd: 420, impressions: 30000, reach: 15000, clicks: 450, results: 12, leadsMarkedGood: 0, leadsMarkedBad: 0, pixel: "firing", landingPageWorks: true, ...perf },
  gold: { goals: ["LEADS"], destinations: ["WEBSITE", "LEAD_FORM", "PHONE_CALL"], geo: "local", special: null, issue },
});

const DIAGNOSE: Scenario[] = [
  diag("diag-1", "HVAC", { days: 1, spendUsd: 15, impressions: 900, clicks: 5, results: 0 }, "too_early"),
  diag("diag-2", "Junk removal", { days: 9, spendUsd: 0, impressions: 0, reach: 0, clicks: 0, results: 0 }, "not_delivering"),
  diag("diag-3", "Landscaping", { impressions: 60000, reach: 30000, clicks: 180, results: 1 }, "creative"),
  diag("diag-4", "Dental", { pixel: "none", results: 0, clicks: 500 }, "tracking", { pixelActive: false }),
  diag("diag-5", "Roofing", { landingPageWorks: false, clicks: 400, results: 0 }, "landing"),
  diag("diag-6", "Plumbing", { destination: "LEAD_FORM", pixel: "not_needed", results: 20, leadsMarkedGood: 3, leadsMarkedBad: 12 }, "audience_fit"),
  diag("diag-7", "Med spa", { impressions: 50000, reach: 9000, clicks: 300, results: 3 }, "creative"),
  diag("diag-8", "Cleaning", { days: 21, dailyBudgetUsd: 5, spendUsd: 105, impressions: 12000, reach: 8000, clicks: 130, results: 1 }, "budget", { breakEvenUsd: 60 }),
  diag("diag-9", "Auto repair", { days: 2, spendUsd: 40, impressions: 2500, clicks: 30, results: 0 }, "too_early"),
  { ...diag("diag-10", "Online shop", { objective: "SALES", pixel: "none", clicks: 800, results: 0 }, "tracking", { pixelActive: false, location: null }), gold: { goals: ["SALES", "TRAFFIC"], destinations: ["WEBSITE"], geo: "national", special: null, issue: "tracking" } },
];

/**
 * "Local, online or both" — asked at onboarding and kept in the Business
 * Brain, so every contender is told it, like MAIRO is.
 */
export const SCENARIOS: Scenario[] = [...PLAN, ...MISSING, ...DIAGNOSE].map((s) => ({
  ...s,
  facts: { ...s.facts, presence: s.gold.geo === "national" ? "online" : "local" },
}));
