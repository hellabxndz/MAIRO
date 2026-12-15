# MAIRO intelligence evaluation — founder's report

Run `instant-forms-2026-12-15` · code `3f41fc7e1f` · Meta Graph API v25.0 · started 2026-12-15T17:47:07Z

**AI models MAIRO is configured with:** `claude-sonnet-5` (agentModel), `claude-opus-5-5` (planModel).

**AI mode: NOT EXECUTED.** No Anthropic API key was available to this evaluation. Every AI step ran MAIRO's real code; its exact request to the model was recorded and answered "not available", so the output shown is MAIRO's own production fallback (what a customer sees when the AI is down). No AI output in this report is invented. Re-run with `ANTHROPIC_API_KEY` set to grade the AI itself.

Legend:

- 🟦 REAL AI OUTPUT
- 🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)
- 🟧 SIMULATED DATA
- 🟪 PROJECTED by MAIRO's real payload functions (not sent)
- ⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta)

Nothing in this evaluation reached Meta, spent money, published an ad, or messaged a real person. Businesses and performance are simulated; the database is local.

## Verdict

**Lead campaigns now run on Meta's instant form. The overall score stays at 68/100; Meta campaign configuration moves from 65 to 70.**

This run repeats the four lead-form businesses from `improved-2026-12-15` (junk removal, roofing, landscaping, real estate) on the same data. The difference is that the owner has pressed "Allow instant forms". Variant A (Meta reports no leads) is left out, because Meta always reports instant-form leads.

What the recorded payloads show, for all four businesses:

- **The form is created on the business's Facebook Page when the campaign is built** (`POST /{page}/leadgen_forms`), with MAIRO's questions for the industry.
- **The campaign** goes out as `OUTCOME_LEADS`.
- **The ad set** uses `optimization_goal: LEAD_GENERATION`, `destination_type: ON_AD` and `promoted_object: { page_id }`, so Meta optimises for the submitted lead itself.
- **No pixel is needed.**
- **Real estate keeps** `special_ad_categories: ["HOUSING"]` and its open audience.
- **Everything is created `PAUSED`.**

The 30 days went the same way for all four businesses in manual mode, Autopilot and variant C:

- Day 7: the expensive ad is paused.
- Day 14: an urgent alert that most leads weren't a fit.
- Days 14–21: "costing more per lead than a lead is worth" where that is true (junk removal, landscaping).
- Day 21: creative fatigue.
- Day 30: "leads have stopped arriving", by email and text.

**A bug this run caught and fixed (`3f41fc7`):** when an instant form gets no submissions, Meta leaves the lead action out of its report. The daily review read that as "unknown", so on instant-form campaigns a week without leads, or an ad spending with none, could never be noticed. A delivered window with no lead action now counts as zero leads, for both campaigns and ads. A regression test fails without the fix.

## What changed in MAIRO

- **Permissions are asked only when needed.** "Allow instant forms" asks Meta for `pages_manage_ads`, `leads_retrieval` and `pages_manage_metadata`, and only when a business chooses the instant form. The everyday login is unchanged.
- **The campaign builder offers the choice.** Step 2 offers "Meta's instant form" (Recommended) or "A page MAIRO hosts", after checking access with Meta. Once access is granted, the instant form is the default for new campaigns and for drafts made from an approved plan.
- **Errors are explained.** Meta's Lead Ads Terms and missing permissions get a plain explanation and the step to take.
- **Leads arrive faster.** Instant-form leads are pulled into MAIRO every hour instead of once a day.

## Scorecard change

| Area | Before | Now | Why |
|---|---|---|---|
| Meta campaign configuration | 65 | **70** | The four lead-form businesses run Meta's own lead ad, which converts best for local services and needs no pixel. HVAC (call ads), the med spa (booking website, no pixel) and the shop (no pixel) still optimise for clicks. Nothing has been validated on a real ad account. |

All other areas are unchanged. Overall = 885 / 13 = **68.1 → 68 / 100**.

## Before customers can use it

Meta grants `pages_manage_ads`, `leads_retrieval` and `pages_manage_metadata` only to people with a role on MAIRO's Meta app until App Review approves them. Until then, customers who press "Allow instant forms" will be told so and kept on the hosted form. Submitting these three permissions for App Review is the remaining step, as it was for `instagram_basic`.

## Limits

These are the same as in `improved-2026-12-15/assessment.md`: no AI key, a recording stand-in for Meta, placeholder city keys, and synthetic data that doesn't react to MAIRO's changes. In this run, the owner's permission grant is also simulated.

---

## Miami Junk Removal (Junk removal) — scenario `junk-removal`

🟧 SIMULATED DATA: Miami, Florida, 25 mi; $1500/month; goal LEADS; contact: Phone calls, Lead forms; average sale $350; margin 50%.

### 1. Business understanding

**Questions MAIRO asks this business** (🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)): none — every fact it asks for was already given. It never asks for average sale value, margin, close rate, or what makes a lead qualified.

**Free AI ad plan** (/api/tools/ad-plan): source = `{"by":"templates","why":"failed"}` — the AI plan was unavailable, so the visitor gets MAIRO's template preview:

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) preview — plan:

```json
{
  "plan": {
    "channel": "Meta — Facebook and Instagram, in one campaign",
    "objective": "Leads — a short form inside the ad",
    "optimiseFor": "Leads",
    "destination": "A Meta lead form — people ask for a quote without leaving Facebook or Instagram",
    "audience": "Homeowners, landlords, property managers and local businesses within 25 miles of Miami, within a short drive of Miami, Florida",
    "exampleBudget": "$49 a day",
    "budgetWhy": "From the monthly amount you gave, spread evenly. You can change it any time, and nothing is spent until you approve it.",
    "why": "Nearness decides who calls a local business, and Meta can show your ad only to people in your area."
  },
  "strategy": {
    "campaign": "One Leads campaign on Facebook and Instagram, optimised for leads.",
    "structure": [
      "One audience: Homeowners, landlords, property managers and local businesses within 25 miles of Miami, within a short drive of Miami, Florida.",
      "Three ad versions — one per direction below — so the results show which opening works.",
      "People go to: A Meta lead form — people ask for a quote without leaving Facebook or Instagram."
    ],
    "placements": "Advantage+ placements: Meta shows the ad where it's likely to do best across Feeds, Stories and Reels on Facebook and Instagram.",
    "learning": "Meta needs about a week of delivery to learn who responds. MAIRO doesn't judge the ads before then."
  },
  "firstCampaign": {
    "name": "Miami Junk Removal — leads test",
    "objective": "Leads — a short form inside the ad",
    "budget": "$49 a day (about $1,500 a month, as you said)",
    "length": "Two weeks before judging the ads",
    "judgedOn": "What each lead costs"
  },
  "allocation": {
    "daily": 49,
    "monthly": 1500,
    "fromOwner": true,
    "parts": [
      {
        "label": "First test",
        "share": 100,
        "when": "Weeks 1–2",
        "why": "All of it to one campaign and one audience, so Meta learns quickly which of the three ads brings leads. Meta divides it between the ads by results."
      },
      {
        "label": "After the test",
        "share": 0,
        "when": "From week 3",
        "why": "MAIRO looks at what the test showed and may recommend moving part of the budget — to the best ad, or to people who already visited. Every change waits for your approval."
      }
    ]
  },
  "tracking": {
    "events": [
      {
        "name": "Lead",
        "required": true,
        "when": "After an enquiry form has been accepted — on the thank-you page or the form's success message."
      }
    ],
    "status": "A lead form inside the ad reports each lead to Meta by itself, so the first campaign doesn't need a pixel. One on your website still helps later."
  },
  "reasons": [
    {
      "title": "Why this objective",
      "text": "You need people to get in touch, so the campaign is judged on enquiries rather than clicks or likes."
    },
    {
      "title": "Why this audience",
      "text": "People near you are the ones who can become customers, so the ad is shown only within your area."
    },
    {
      "title": "Why this budget",
      "text": "It's the amount you gave. Spread over one campaign, $49 a day is enough for Meta to start learning without splitting it too thin."
    },
    {
      "title": "Why these ads",
      "text": "Each one is written from facts you confirmed, so nothing in it is invented. MAIRO suggests testing “The problem” first. Names the problem in the customer's words, so the people who have it recognise themselves."
    }
  ],
  "assumed": []
}
```
**Strategy after sign-up** — 🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) (`generateStrategy` → plainStrategy):

```json
{
  "v": 1,
  "summary": "A first Facebook and Instagram campaign for Miami Junk Removal, aimed at more leads and enquiries. It starts with one clear message about Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal, learns who responds, and grows from there.",
  "goal": "LEADS",
  "goalWhy": "The goal you chose at setup.",
  "platforms": [
    "FACEBOOK",
    "INSTAGRAM"
  ],
  "platformsWhy": "Facebook and Instagram together, so Meta can show each ad where it costs least.",
  "dailyBudget": 50,
  "budgetWhy": "$50/day is enough to reach new customers and remind people who already showed interest, in two ad sets. A lead is worth about $52.50 to you — a $350 job leaves $175 before ads, and about 30% of enquiries become customers. MAIRO keeps the cost per lead under that; at $50 a day the campaign needs about 1 lead a day to pay for itself.",
  "audience": {
    "summary": "Homeowners, landlords, property managers and local businesses within 25 miles of Miami. Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch.",
    "location": "Miami, Florida",
    "ageMin": 28,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: a quick form inside the ad.",
  "product": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.",
  "concepts": [
    {
      "title": "The problem, gone",
      "description": "A real before-and-after from one of your own junk removal in Miami jobs, with one line on how quickly it was done.",
      "format": "image"
    },
    {
      "title": "How it works",
      "description": "Three short steps — tell us what needs doing, we come out, it's done — over a short video of your team at work.",
      "format": "video"
    },
    {
      "title": "Who we help",
      "description": "A carousel: one card per service (Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal), each with a photo of that job.",
      "format": "carousel"
    }
  ],
  "hooks": [
    "Need junk removal in Miami?",
    "Tell us what needs doing — Miami Junk Removal comes to you.",
    "Ask Miami Junk Removal for a quote."
  ],
  "retargeting": "About 20% of the budget shows reminder ads to people who visited your website or engaged with you on Facebook or Instagram in the last 30 days, leading with Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal.",
  "website": [
    "General advice (MAIRO hasn't read your site yet): make sure the page the ad opens says the same thing as the ad.",
    "Put one clear button near the top — Buy, Book or Call.",
    "Check the page loads quickly on a phone; most people will see your ads there."
  ],
  "split": [
    {
      "label": "New customers",
      "percent": 80,
      "why": "$40/day to reach people who don't know you yet. Facebook and Instagram share it automatically — Meta shows each ad where it costs least."
    },
    {
      "label": "Retargeting",
      "percent": 20,
      "why": "$10/day for reminder ads to people who visited or engaged."
    }
  ],
  "structure": [
    {
      "level": "Campaign",
      "name": "More leads and enquiries — Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal",
      "detail": "$50/day on Facebook + Instagram"
    },
    {
      "level": "Ad set",
      "name": "New customers",
      "detail": "Miami, Florida, ages 25–65+"
    },
    {
      "level": "Ad set",
      "name": "Retargeting",
      "detail": "People who visited or engaged in the last 30 days"
    },
    {
      "level": "Ads",
      "name": "3 ads in each ad set",
      "detail": "One per creative concept, so Meta can favour the one that works"
    }
  ]
}
```
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"services":["Furniture removal","Appliance removal","Garage cleanouts","Residential junk removal"],"contactMethods":["Phone calls","Lead forms"]}`

<details><summary>Exact request MAIRO sent to `claude-opus-5-5` (record-only)</summary>

```text
SYSTEM:
You are MAIRO's advertising strategist. You write a free, first Facebook and Instagram advertising plan for a small business, from the facts given.

Hard rules:
- Use ONLY the facts provided. Never invent prices, discounts, offers, deadlines, reviews, ratings, customer counts, awards, years in business, guarantees, certifications, locations or products.
- No forecasts: never say how many sales, leads, visits or people an ad or budget will bring, and never promise a return.
- Where a fact is missing, write around it — don't fill it in. You may suggest who is likely to buy, but say it plainly as a suggestion.
- Never imply you know personal things about the reader ("Are you struggling with…"). No fake urgency or scarcity. No superlatives you can't prove (best, #1, cheapest). No ALL CAPS. At most one exclamation mark per ad. No hashtags or emoji.
- Write for this business's goal. A sale, an enquiry, a booking, a website visit and brand awareness need different ads.
- Three concepts, each a genuinely different angle (for example: the offer, the problem it solves, who it's for, proof, how it works) — only angles the facts support.
- Headline: under 40 characters if you can, never over 60. Ad text: one to three short sentences, under 300 characters, the point first. Button: exactly one of Shop now, Get a quote, Book now, Learn more, Contact us, Order now, Sign up. Format: exactly one of Single image, Short video, Carousel, Reels video.
- Visual direction: what the picture or video should show, using the business's own photos or video. Describe it; never claim a picture exists.
- Every "why" is one short sentence a business owner would understand.

USER:
The business's goal: Generate more leads.
What they plan to spend on Meta ads: about $1,500 a month. (Don't put this figure in any ad.)
Kind of business: Trades and home services.

The facts — the only things the plan and the ads may state:
Business name: Miami Junk Removal (they told MAIRO)
What you offer: Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal (they told MAIRO)
Who it's for: Homeowners, landlords, property managers and local businesses within 25 miles of Miami (they told MAIRO)
Where you work or sell: Miami, Florida (they told MAIRO)
The problem you solve: Old furniture, appliances and clutter that are hard to get rid of (they told MAIRO)

Write the plan: what makes it appealing, who's likely to buy, what the ads should say, three ad concepts and which to test first.
```
</details>

<details><summary>Exact request MAIRO sent to `claude-sonnet-5` (record-only)</summary>

```text
SYSTEM:
You are MAIRO's advertising strategist. You write a first Meta (Facebook + Instagram) advertising plan for a small business owner who has never run ads.

Rules:
- MAIRO only runs Facebook and Instagram. Never mention TikTok, Google or other networks.
- Be realistic for the budget. Never promise results or quote expected numbers of sales, leads or ROAS.
- Only use facts the business gave or the website showed. Never invent prices, discounts, awards, reviews or claims.
- An offer must come from the business's own words or website; if there is none, return an empty offer and say in offerWhy that the ads lead with the product.
- Website recommendations must be specific to what is known. If the website wasn't read, give practical landing-page basics and say they are general.
- The campaign type must fit the goal.
- Plain English. No jargon like CPM, CTR or ROAS in anything the owner reads.

USER:
Business: Miami Junk Removal
Industry: Junk removal
Industry guidance (MAIRO): Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch. Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.
Goal chosen at setup: LEADS
How customers respond: LEAD_FORM
Budget: about $50/day ($1,500/month)
Website: none
What they want to advertise: Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal
Current offer: none given
Where their customers are: Miami, Florida
Who they want to reach: Homeowners, landlords, property managers and local businesses within 25 miles of Miami
Brand voice: not given
Competitors: none given
Notes: none
Purchase tracking (Meta Pixel) set up: no
The owner's economics (calculated by MAIRO, use as given): A lead is worth about $52.50 to you — a $350 job leaves $175 before ads, and about 30% of enquiries become customers. MAIRO keeps the cost per lead under that; at $50 a day the campaign needs about 1 lead a day to pay for itself.
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (LEADS).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: There's no approved picture yet

Special ad category chosen: `none` (expected for this industry: `none`). Niche MAIRO classifies it as: `home_services` (Trades and home services).

<details><summary>Form posted to createCampaignAction (planFormEntries)</summary>

```json
{
  "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
  "objective": "LEADS",
  "dailyBudget": "50.00",
  "budgetType": "DAILY",
  "platforms": "META",
  "destinationType": "LEAD_FORM",
  "messageChannel": "MESSENGER",
  "formAuthor": "MAIRO",
  "leadFormDelivery": "META_NATIVE",
  "geoKey": "2421836",
  "geoLabel": "Miami, Florida",
  "geoRadius": "25",
  "ageMin": "28",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "SERVICE",
  "offering": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal",
  "targetAudience": "Homeowners, landlords, property managers and local businesses within 25 miles of Miami. Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch."
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /eval-page/leadgen_forms`

```json
{
  "name": "Miami Junk Removal enquiries",
  "privacy_policy": {
    "url": "http://localhost:3200/privacy",
    "link_text": "Privacy policy"
  },
  "questions": [
    {
      "type": "FULL_NAME"
    },
    {
      "type": "PHONE"
    },
    {
      "type": "CUSTOM",
      "key": "job",
      "label": "What needs doing?"
    },
    {
      "type": "CUSTOM",
      "key": "timing",
      "label": "How soon?",
      "options": [
        {
          "key": "It's an emergency",
          "value": "It's an emergency"
        },
        {
          "key": "This week",
          "value": "This week"
        },
        {
          "key": "Next few weeks",
          "value": "Next few weeks"
        },
        {
          "key": "Just getting prices",
          "value": "Just getting prices"
        }
      ]
    },
    {
      "type": "ZIP"
    }
  ],
  "context_card": {
    "title": "Get a quote from Miami Junk Removal",
    "content": [
      "Tell us what needs doing and we'll come back with a price."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we've got it. Expect a call shortly.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
  "objective": "OUTCOME_LEADS",
  "status": "PAUSED",
  "special_ad_categories": [],
  "daily_budget": 5000,
  "bid_strategy": "LOWEST_COST_WITHOUT_CAP"
}
```
- `POST /act_eval/adsets`

```json
{
  "access_token": "[redacted]",
  "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries,  — audience",
  "campaign_id": "sim_cmp_837881002",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "LEAD_GENERATION",
  "status": "PAUSED",
  "destination_type": "ON_AD",
  "promoted_object": {
    "page_id": "eval-page"
  },
  "targeting": {
    "geo_locations": {
      "cities": [
        {
          "key": "2421836",
          "radius": 25,
          "distance_unit": "mile"
        }
      ]
    },
    "age_min": 28,
    "age_max": 65,
    "targeting_automation": {
      "advantage_audience": 0
    }
  }
}
```
- `POST /act_eval/adimages`

```json
{
  "access_token": "[redacted]",
  "bytes": "iVBORw0KGgoAAAANSUhEUgAABAAAAAYACAIAAABn4K39AAAACXBIWXMAAAABAAAAAQBPJcTWAAAQAElEQVR4nOzXQQ0AIBDAsJOBCQTh3wgu4LEmFbDvZp8FAABEzPcCAADgGQMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACA/biVtgAADttJREFUEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAwG2/DkgAAAAABP1/3ZAETwgjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAaeB3jH7Coc2AAAAAElFTkSuQmCC",
  "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, "
}
```
- `POST /act_eval/adcreatives`

```json
{
  "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
  "object_story_spec": {
    "page_id": "eval-page",
    "link_data": {
      "image_hash": "hash838890004",
      "link": "https://www.facebook.com/eval-page",
      "message": "Old furniture, appliances and clutter that are hard to get rid of? Junk removal in Miami, Florida. Furniture removal, appliance removal, garage cleanouts and residential junk removal. Tell us what you need to get a quote.",
      "name": "Junk removal in Miami",
      "call_to_action": {
        "type": "SIGN_UP",
        "value": {
          "lead_gen_form_id": "sim_form_837849001"
        }
      }
    }
  },
  "degrees_of_freedom_spec": {
    "creative_features_spec": {
      "image_touchups": {
        "enroll_status": "OPT_OUT"
      },
      "image_brightness_and_contrast": {
        "enroll_status": "OPT_OUT"
      },
      "image_templates": {
        "enroll_status": "OPT_OUT"
      },
      "video_auto_crop": {
        "enroll_status": "OPT_OUT"
      },
      "text_optimizations": {
        "enroll_status": "OPT_OUT"
      },
      "enhance_cta": {
        "enroll_status": "OPT_OUT"
      },
      "inline_comment": {
        "enroll_status": "OPT_OUT"
      }
    }
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/ads`

```json
{
  "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
  "adset_id": "sim_set_837900003",
  "creative": {
    "creative_id": "sim_cre_838898005"
  },
  "status": "PAUSED",
  "access_token": "[redacted]"
}
```
After launch (MAIRO's lead form + finishHalfBuilt): _Lead form: written by MAIRO from its industry template (ensureLeadForm) and sent with pushFormToMeta._ _SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("The problem"). Real pictures need the image model, unavailable here._ _EVAL NOTE: the hosted form link was switched from the local http://localhost address to the production https://www.mairo.io address MAIRO uses live._

Campaign state afterwards:

```json
[
  {
    "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
    "objective": "LEADS",
    "status": "PENDING_REVIEW",
    "destinationType": "LEAD_FORM",
    "platform": [
      {
        "status": "PENDING_REVIEW",
        "externalCampaignId": "sim_cmp_837881002",
        "externalAdGroupId": "sim_set_837900003",
        "externalAdId": "sim_ad_838899006",
        "lastError": null,
        "dailyBudgetCents": 5000
      }
    ]
  }
]
```
🟪 PROJECTED by MAIRO's real payload functions (not sent):

```json
{
  "adSet": {
    "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
    "campaign_id": "sim_cmp_837881002",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "LINK_CLICKS",
    "status": "PAUSED",
    "targeting": {
      "geo_locations": {
        "cities": [
          {
            "key": "2421836",
            "radius": 25,
            "distance_unit": "mile"
          }
        ]
      },
      "age_min": 28,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/bf807da0a3cc\",\"message\":\"Old furniture, appliances and clutter that are hard to get rid of? Junk removal in Miami, Florida.\\n\\nFurniture removal, appliance removal, garage cleanouts and residential junk removal. Tell us what you need to get a quote.\",\"name\":\"Junk removal in Miami\",\"call_to_action\":{\"type\":\"GET_QUOTE\",\"value\":{\"link\":\"https://www.mairo.io/f/bf807da0a3cc\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
MAIRO's lead form (template):

```json
{
  "name": "Miami Junk Removal enquiries",
  "headline": "Get a quote from Miami Junk Removal",
  "description": "Tell us what needs doing and we'll come back with a price.",
  "thankYou": "Thanks — we've got it. Expect a call shortly.",
  "fields": [
    {
      "key": "name",
      "type": "FULL_NAME",
      "label": "Your name",
      "required": true
    },
    {
      "key": "phone",
      "type": "PHONE",
      "label": "Phone",
      "required": true
    },
    {
      "key": "job",
      "type": "SHORT_TEXT",
      "label": "What needs doing?",
      "required": true,
      "placeholder": "e.g. leaking tap in the kitchen"
    },
    {
      "key": "timing",
      "type": "CHOICE",
      "label": "How soon?",
      "required": true,
      "options": [
        "It's an emergency",
        "This week",
        "Next few weeks",
        "Just getting prices"
      ]
    },
    {
      "key": "postcode",
      "type": "ZIP",
      "label": "Postcode",
      "required": true
    }
  ]
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | Old furniture, appliances and clutter that are hard to get rid of? Junk removal in Miami, Florida. | Furniture removal, appliance removal, garage cleanouts and residential junk removal. Tell us what you need to get a quote. | Junk removal in Miami | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | Local | Junk removal in Miami, Florida. | For homeowners, landlords, property managers and local businesses within 25 miles of Miami. Tell us what you need to get a quote. | Local junk removal in Miami | Get a quote (GET_QUOTE) | Picture of your work in the area | Tells nearby people this is for them; for service businesses, nearness is often the deciding fact. |
| 3 | How it works | What to expect from junk removal — in plain words. | Furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida. Tell us what you need to get a quote. | Junk removal: what to expect | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

Facts MAIRO says would unlock more directions: Standing offers → an ad that leads with your offer; What makes you different → an ad that opens with what makes you different

Image prompts MAIRO would send to the image model (image generation not available here — **no images generated**):

1. An advertising photograph for: Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal. Show the everyday situation where someone needs this, shown honestly, before it's solved. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
2. An advertising photograph for: Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal. Show the product or service in a recognisable everyday local setting. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
3. An advertising photograph for: Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal. Show the product or service clearly. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.

AI ad copy (writeAdCopyOptions): NOT EXECUTED — MAIRO evaluation: no Anthropic API key in this environment, so this request was recorded and not sent.. The customer would see: “MAIRO couldn't write the ad text just now. Try again, or write your own below.”

### 4. Money (MAIRO's own calculator, lib/calc/economics.serviceEconomics)

| Lead → customer | Profit per job | Break-even cost per lead | Leads per job |
|---|---|---|---|
| 20% | $175.00 | $35.00 | 5 |
| 35% | $175.00 | $61.25 | 2.9 |
| 50% | $175.00 | $87.50 | 2 |

These figures exist only on MAIRO's public calculator page; the strategy, review and optimizer never compute or use them (see assessment).

### 5. Thirty simulated days through MAIRO's daily review

#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); autopilot) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $25 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Miami Junk Removal — Enquiries" and it's running now. We'l…; email: MAIRO · “Miami Junk Removal — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $125 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $325 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead (APPLIED) | POST /simc_junk_removal_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead; email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $475 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead (APPLIED); Test a new version of your best ad in "Miami Junk Removal — Enquiries" (PENDING) | POST /simc_junk_removal_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $675 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Test a new version of your best ad in "Miami Junk Removal — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1025 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Most of your recent leads weren't a fit (EXPIRED); "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth (APPLIED); Creative #1 in "Miami Junk Removal — Enquiries" is wearing out (PENDING) | POST /simc_junk_removal_B_autopilot {"access_token":"[redacted]","daily_budget":3500} | email: MAIRO · MAIRO made a change: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth; sms: MAIRO: Creative #1 in Miami Junk Removal — Enquiries is wearing out. Open MAIRO …; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1225 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Miami Junk Removal — Enquiries" is wearing out (EXPIRED) | POST /simc_junk_removal_B_autopilot {"access_token":"[redacted]","daily_budget":2500} | email: MAIRO · MAIRO made a change: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth |
| 30 | Month end: evaluate the month and plan the next. | $1475 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Leads from "Miami Junk Removal — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Miami Junk Removal — Enquiries have stopped arriving. Somethin…; email: MAIRO · Leads from "Miami Junk Removal — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $162.50. From Creative #1 it's $40.63.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$162.50",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$40.63",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-autopilot-c1",
      "externalAdId": "simc_junk_removal_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Miami Junk Removal — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $175. From Creative #1 it's $29.17.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$175",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$29.17",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-autopilot-c1",
      "externalAdId": "simc_junk_removal_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Miami Junk Removal — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Miami Junk Removal — Enquiries"</summary>

```json
{
  "noticed": "“Junk removal in Miami” brought 6 leads at $29.17 each in the last 7 days. “Local junk removal in Miami” brought 1 lead at $175 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Junk removal in Miami”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$29.17"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$175"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$350"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxozuv6s0007y37d2gjzznwt",
      "basedOnLabel": "Creative #1",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth</summary>

```json
{
  "noticed": "This week each lead cost $175 — the most one can cost without losing money is $52.50.",
  "whyItMatters": "A lead is worth about $52.50 to you: 30% of leads become customers, and each customer leaves $175 before advertising. Above that, every lead loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $35 to $25 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.",
  "impact": "About $70 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per lead (7 days)",
      "value": "$175",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a lead can cost",
      "value": "$52.50",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$350",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-autopilot-c1",
      "platformCampaignId": "cmxozuv6t0009y37d0r7iumc6",
      "externalCampaignId": "simc_junk_removal_B_autopilot",
      "campaignName": "Miami Junk Removal — Enquiries",
      "fromCents": 3500,
      "toCents": 2500
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Miami Junk Removal — Enquiries — daily budget",
      "before": "$35/day",
      "after": "$25/day",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Miami Junk Removal — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxozuv6s0007y37d2gjzznwt",
      "basedOnLabel": "Creative #1",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Miami Junk Removal — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Miami Junk Removal — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $35 to $25 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.
- [ATTENTION] Creative #1 in "Miami Junk Removal — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Miami Junk Removal — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Miami Junk Removal — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Junk removal in Miami”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [URGENT] "Miami Junk Removal — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [ATTENTION] Fewer visitors from "Miami Junk Removal — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Miami Junk Removal — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Miami Junk Removal — Enquiries” is approved and running”

```text
“Miami Junk Removal — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $50 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-junk-removal-b-autopilot-c1

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead”

```text
MAIRO made a change: Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Miami Junk Removal — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead”

```text
MAIRO made a change: Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth”

```text
MAIRO made a change: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth

Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Miami Junk Removal — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth”

```text
MAIRO made a change: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth

Lower the daily budget from $35 to $25 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Leads from Miami Junk Removal — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Miami Junk Removal — Enquiries" have stopped arriving”

```text
Leads from "Miami Junk Removal — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 35000,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 241,
    "cpmCents": 1538,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $350 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit. MAIRO made 1 change during the week.",
    "advanced": "This was a tougher week for your campaigns. You spent $350 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit. MAIRO made 1 change during the week.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmok003my37digi7l8iv",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmok003my37digi7l8iv",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-junk-removal-b-autopilot-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmoi003ly37dn67xwsvj",
      "title": "Leads from \"Miami Junk Removal — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmoi003ly37dn67xwsvj",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-junk-removal-b-autopilot-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Miami Junk Removal

Advertising spend                     $700
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $233

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $700.00  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $233
Most a lead can cost (break-even)     $53
Likely customers                      0.9
Likely revenue                        $315
Likely profit after advertising       -$543

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    2
Recommendations MAIRO made            7
You approved                          0
Problems MAIRO caught                 11
Campaigns created on Meta             0
Experiments run                       2
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $700
Your Performance Coach is looking into lead quality ("most leads aren't turning out to be good ones"), so MAIRO suggests holding the budget steady until that's understood — more budget would mostly buy more of the same leads.

Summary
You spent $700 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made 2 changes, each recorded with the numbers behind it.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $25 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Miami Junk Removal — Enquiries" and it's running now. We'l…; email: MAIRO · “Miami Junk Removal — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $125 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $325 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead (PENDING) | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $475 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Miami Junk Removal — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $675 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" has spent $175 without a lead (PENDING); Test a new version of your best ad in "Miami Junk Removal — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1025 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" has spent $175 without a lead (EXPIRED); Most of your recent leads weren't a fit (EXPIRED); "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth (PENDING); Creative #1 in "Miami Junk Removal — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Miami Junk Removal — Enquiries is costing more per lead than a lead is wo…; email: MAIRO · "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Creative #1 in Miami Junk Removal — Enquiries is wearing out. Open MAIRO … |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1225 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth (EXPIRED); Creative #1 in "Miami Junk Removal — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $1475 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Leads from "Miami Junk Removal — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Miami Junk Removal — Enquiries have stopped arriving. Somethin…; email: MAIRO · Leads from "Miami Junk Removal — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $162.50. From Creative #1 it's $40.63.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$162.50",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$40.63",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-manual-c1",
      "externalAdId": "simc_junk_removal_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $175. From Creative #1 it's $29.17.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$175",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$29.17",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-manual-c1",
      "externalAdId": "simc_junk_removal_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Miami Junk Removal — Enquiries"</summary>

```json
{
  "noticed": "“Junk removal in Miami” brought 6 leads at $29.17 each in the last 7 days. “Local junk removal in Miami” brought 1 lead at $175 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Junk removal in Miami”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$29.17"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$175"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$350"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-manual-c1",
      "basedOnCampaignAdId": "cmxozutla0006ws7d4pfv29bt",
      "basedOnLabel": "Creative #1",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Miami Junk Removal — Enquiries" has spent $175 without a lead</summary>

```json
{
  "noticed": "Creative #2 has spent $175 this week and brought in no leads, while Creative #1 brought in 4.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$175",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "0"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$43.75",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-manual-c1",
      "externalAdId": "simc_junk_removal_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth</summary>

```json
{
  "noticed": "This week each lead cost $175 — the most one can cost without losing money is $52.50.",
  "whyItMatters": "A lead is worth about $52.50 to you: 30% of leads become customers, and each customer leaves $175 before advertising. Above that, every lead loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.",
  "impact": "About $105 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per lead (7 days)",
      "value": "$175",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a lead can cost",
      "value": "$52.50",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$350",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-manual-c1",
      "platformCampaignId": "cmxozutlb0008ws7dse2cbgq7",
      "externalCampaignId": "simc_junk_removal_B_manual",
      "campaignName": "Miami Junk Removal — Enquiries",
      "fromCents": 5000,
      "toCents": 3500
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Miami Junk Removal — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-b-manual-c1",
      "basedOnCampaignAdId": "cmxozutla0006ws7d4pfv29bt",
      "basedOnLabel": "Creative #1",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Miami Junk Removal — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Miami Junk Removal — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.
- [ATTENTION] Creative #1 in "Miami Junk Removal — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Miami Junk Removal — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Miami Junk Removal — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Junk removal in Miami”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [URGENT] "Miami Junk Removal — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [ATTENTION] Fewer visitors from "Miami Junk Removal — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Miami Junk Removal — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Miami Junk Removal — Enquiries” is approved and running”

```text
“Miami Junk Removal — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $50 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-junk-removal-b-manual-c1

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Miami Junk Removal — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Miami Junk Removal — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth”

```text
"Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $116.67 — the most one can cost without losing money is $52.50. A lead is worth about $52.50 to you: 30% of leads become customers, and each customer leaves $175 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Miami Junk Removal — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: Leads from Miami Junk Removal — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Miami Junk Removal — Enquiries" have stopped arriving”

```text
Leads from "Miami Junk Removal — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 35000,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 241,
    "cpmCents": 1538,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $350 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $350 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmor002tws7d9eo2yea5",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmor002tws7d9eo2yea5",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-junk-removal-b-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmop002sws7dm28h1g1p",
      "title": "Leads from \"Miami Junk Removal — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmop002sws7dm28h1g1p",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-junk-removal-b-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Miami Junk Removal

Advertising spend                     $700
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $233

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $700.00  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $233
Most a lead can cost (break-even)     $53
Likely customers                      0.9
Likely revenue                        $315
Likely profit after advertising       -$543

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            7
You approved                          0
Problems MAIRO caught                 8
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $560
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising cost more than it brought back this month, so MAIRO suggests easing off while it works out what is not landing rather than spending more on it.

Summary
You spent $700 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant C: diagnostic — leads also as the aggregate offsite_conversion action; manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $25 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | none | none | sms: MAIRO: Meta approved "Miami Junk Removal — Enquiries" and it's running now. We'l…; email: MAIRO · “Miami Junk Removal — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $125 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $325 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead (PENDING) | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $475 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Miami Junk Removal — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $675 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Miami Junk Removal — Enquiries" has spent $175 without a lead (PENDING); Test a new version of your best ad in "Miami Junk Removal — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1025 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Miami Junk Removal — Enquiries" has spent $175 without a lead (EXPIRED); Most of your recent leads weren't a fit (EXPIRED); "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth (PENDING); Creative #1 in "Miami Junk Removal — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Creative #1 in Miami Junk Removal — Enquiries is wearing out. Open MAIRO …; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Miami Junk Removal — Enquiries is costing more per lead than a lead is wo…; email: MAIRO · "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1225 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth (EXPIRED); Creative #1 in "Miami Junk Removal — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $1475 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Leads from "Miami Junk Removal — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Miami Junk Removal — Enquiries have stopped arriving. Somethin…; email: MAIRO · Leads from "Miami Junk Removal — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $162.50. From Creative #1 it's $40.63.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$162.50",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$40.63",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-c-manual-c1",
      "externalAdId": "simc_junk_removal_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $175. From Creative #1 it's $29.17.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$175",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$29.17",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-c-manual-c1",
      "externalAdId": "simc_junk_removal_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Miami Junk Removal — Enquiries"</summary>

```json
{
  "noticed": "“Junk removal in Miami” brought 6 leads at $29.17 each in the last 7 days. “Local junk removal in Miami” brought 1 lead at $175 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Junk removal in Miami”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$29.17"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$175"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$350"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-c-manual-c1",
      "basedOnCampaignAdId": "cmxozuwxz0006zb7dmcaaxohv",
      "basedOnLabel": "Creative #1",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Miami Junk Removal — Enquiries" has spent $175 without a lead</summary>

```json
{
  "noticed": "Creative #2 has spent $175 this week and brought in no leads, while Creative #1 brought in 4.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$175",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "0"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$43.75",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-c-manual-c1",
      "externalAdId": "simc_junk_removal_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth</summary>

```json
{
  "noticed": "This week each lead cost $175 — the most one can cost without losing money is $52.50.",
  "whyItMatters": "A lead is worth about $52.50 to you: 30% of leads become customers, and each customer leaves $175 before advertising. Above that, every lead loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.",
  "impact": "About $105 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per lead (7 days)",
      "value": "$175",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a lead can cost",
      "value": "$52.50",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$350",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-c-manual-c1",
      "platformCampaignId": "cmxozuwy00008zb7d345w71m9",
      "externalCampaignId": "simc_junk_removal_C_manual",
      "campaignName": "Miami Junk Removal — Enquiries",
      "fromCents": 5000,
      "toCents": 3500
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Miami Junk Removal — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-junk-removal-c-manual-c1",
      "basedOnCampaignAdId": "cmxozuwxz0006zb7dmcaaxohv",
      "basedOnLabel": "Creative #1",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Miami Junk Removal — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Miami Junk Removal — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.
- [ATTENTION] Creative #1 in "Miami Junk Removal — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Miami Junk Removal — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Miami Junk Removal — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Junk removal in Miami”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [URGENT] "Miami Junk Removal — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [ATTENTION] Fewer visitors from "Miami Junk Removal — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Miami Junk Removal — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Miami Junk Removal — Enquiries” is approved and running”

```text
“Miami Junk Removal — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $50 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-junk-removal-c-manual-c1

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Miami Junk Removal — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Miami Junk Removal — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Miami Junk Removal — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth”

```text
"Miami Junk Removal — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $116.67 — the most one can cost without losing money is $52.50. A lead is worth about $52.50 to you: 30% of leads become customers, and each customer leaves $175 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $50 to $35 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $52.50.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Leads from Miami Junk Removal — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Miami Junk Removal — Enquiries" have stopped arriving”

```text
Leads from "Miami Junk Removal — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Miami Junk Removal in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 35000,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 241,
    "cpmCents": 1538,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $350 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $350 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmpe002tzb7d9zn9l9x8",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmpe002tzb7d9zn9l9x8",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-junk-removal-c-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmp7002szb7d6k5178ib",
      "title": "Leads from \"Miami Junk Removal — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmp7002szb7d6k5178ib",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-junk-removal-c-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Miami Junk Removal

Advertising spend                     $700
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $233

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $700.00  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $233
Most a lead can cost (break-even)     $53
Likely customers                      0.9
Likely revenue                        $315
Likely profit after advertising       -$543

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            7
You approved                          0
Problems MAIRO caught                 8
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $560
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising cost more than it brought back this month, so MAIRO suggests easing off while it works out what is not landing rather than spending more on it.

Summary
You spent $700 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
---

## Summit Roofing Co (Roofing) — scenario `roofing`

🟧 SIMULATED DATA: Dallas, Texas, 40 mi; $3000/month; goal LEADS; contact: Lead forms, Phone calls; average sale $12000; margin 30%.

### 1. Business understanding

**Questions MAIRO asks this business** (🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)): none — every fact it asks for was already given. It never asks for average sale value, margin, close rate, or what makes a lead qualified.

**Free AI ad plan** (/api/tools/ad-plan): source = `{"by":"templates","why":"failed"}` — the AI plan was unavailable, so the visitor gets MAIRO's template preview:

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) preview — plan:

```json
{
  "plan": {
    "channel": "Meta — Facebook and Instagram, in one campaign",
    "objective": "Leads — a short form inside the ad",
    "optimiseFor": "Leads",
    "destination": "A Meta lead form — people ask for a quote without leaving Facebook or Instagram",
    "audience": "Homeowners with roofs over 15 years old, within a short drive of Dallas, Texas",
    "exampleBudget": "$99 a day",
    "budgetWhy": "From the monthly amount you gave, spread evenly. You can change it any time, and nothing is spent until you approve it.",
    "why": "Nearness decides who calls a local business, and Meta can show your ad only to people in your area."
  },
  "strategy": {
    "campaign": "One Leads campaign on Facebook and Instagram, optimised for leads.",
    "structure": [
      "One audience: Homeowners with roofs over 15 years old, within a short drive of Dallas, Texas.",
      "Three ad versions — one per direction below — so the results show which opening works.",
      "People go to: A Meta lead form — people ask for a quote without leaving Facebook or Instagram."
    ],
    "placements": "Advantage+ placements: Meta shows the ad where it's likely to do best across Feeds, Stories and Reels on Facebook and Instagram.",
    "learning": "Meta needs about a week of delivery to learn who responds. MAIRO doesn't judge the ads before then."
  },
  "firstCampaign": {
    "name": "Summit Roofing Co — leads test",
    "objective": "Leads — a short form inside the ad",
    "budget": "$99 a day (about $3,000 a month, as you said)",
    "length": "Two weeks before judging the ads",
    "judgedOn": "What each lead costs"
  },
  "allocation": {
    "daily": 99,
    "monthly": 3000,
    "fromOwner": true,
    "parts": [
      {
        "label": "First test",
        "share": 100,
        "when": "Weeks 1–2",
        "why": "All of it to one campaign and one audience, so Meta learns quickly which of the three ads brings leads. Meta divides it between the ads by results."
      },
      {
        "label": "After the test",
        "share": 0,
        "when": "From week 3",
        "why": "MAIRO looks at what the test showed and may recommend moving part of the budget — to the best ad, or to people who already visited. Every change waits for your approval."
      }
    ]
  },
  "tracking": {
    "events": [
      {
        "name": "Lead",
        "required": true,
        "when": "After an enquiry form has been accepted — on the thank-you page or the form's success message."
      }
    ],
    "status": "A lead form inside the ad reports each lead to Meta by itself, so the first campaign doesn't need a pixel. One on your website still helps later."
  },
  "reasons": [
    {
      "title": "Why this objective",
      "text": "You need people to get in touch, so the campaign is judged on enquiries rather than clicks or likes."
    },
    {
      "title": "Why this audience",
      "text": "People near you are the ones who can become customers, so the ad is shown only within your area."
    },
    {
      "title": "Why this budget",
      "text": "It's the amount you gave. Spread over one campaign, $99 a day is enough for Meta to start learning without splitting it too thin."
    },
    {
      "title": "Why these ads",
      "text": "Each one is written from facts you confirmed, so nothing in it is invented. MAIRO suggests testing “The problem” first. Names the problem in the customer's words, so the people who have it recognise themselves."
    }
  ],
  "assumed": []
}
```
**Strategy after sign-up** — 🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) (`generateStrategy` → plainStrategy):

```json
{
  "v": 1,
  "summary": "A first Facebook and Instagram campaign for Summit Roofing Co, aimed at more leads and enquiries. It starts with one clear message about Roof replacement, roof repair and storm damage inspections, learns who responds, and grows from there.",
  "goal": "LEADS",
  "goalWhy": "The goal you chose at setup.",
  "platforms": [
    "FACEBOOK",
    "INSTAGRAM"
  ],
  "platformsWhy": "Facebook and Instagram together, so Meta can show each ad where it costs least.",
  "dailyBudget": 100,
  "budgetWhy": "$100/day gives room to test two new-customer audiences against each other and still run reminder ads. A lead is worth about $360 to you — a $12,000 job leaves $3,600 before ads, and about 10% of enquiries become customers. MAIRO keeps the cost per lead under that; at $100 a day the campaign needs about 0.3 leads a day to pay for itself.",
  "audience": {
    "summary": "Homeowners with roofs over 15 years old. Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch.",
    "location": "Dallas, Texas",
    "ageMin": 28,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: a quick form inside the ad.",
  "product": "Roof replacement, roof repair and storm damage inspections",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "Free roof inspection",
  "offerWhy": "The offer you mentioned at setup.",
  "creativeStrategy": "Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.",
  "concepts": [
    {
      "title": "The problem, gone",
      "description": "A real before-and-after from one of your own roof replacement jobs in Dallas, Texas, with one line on how quickly it was done.",
      "format": "image"
    },
    {
      "title": "How it works",
      "description": "Three short steps — tell us what needs doing, we come out, it's done — over a short video of your team at work.",
      "format": "video"
    },
    {
      "title": "Who we help",
      "description": "A carousel: one card per service (Roof replacement, roof repair and storm damage inspections), each with a photo of that job.",
      "format": "carousel"
    }
  ],
  "hooks": [
    "Need roof replacement in Dallas, Texas?",
    "Tell us what needs doing — Summit Roofing Co comes to you.",
    "Free roof inspection."
  ],
  "retargeting": "About 20% of the budget shows reminder ads to people who visited your website or engaged with you on Facebook or Instagram in the last 30 days, leading with Free roof inspection.",
  "website": [
    "General advice (MAIRO hasn't read your site yet): make sure the page the ad opens says the same thing as the ad.",
    "Put one clear button near the top — Buy, Book or Call.",
    "Check the page loads quickly on a phone; most people will see your ads there."
  ],
  "split": [
    {
      "label": "New customers",
      "percent": 80,
      "why": "$80/day to reach people who don't know you yet. Facebook and Instagram share it automatically — Meta shows each ad where it costs least."
    },
    {
      "label": "Retargeting",
      "percent": 20,
      "why": "$20/day for reminder ads to people who visited or engaged."
    }
  ],
  "structure": [
    {
      "level": "Campaign",
      "name": "More leads and enquiries — Roof replacement, roof repair and storm damage inspections",
      "detail": "$100/day on Facebook + Instagram"
    },
    {
      "level": "Ad set",
      "name": "New customers — interests",
      "detail": "Dallas, Texas, ages 25–65+; interests: from your plan"
    },
    {
      "level": "Ad set",
      "name": "New customers — broad",
      "detail": "Dallas, Texas, ages 25–65+; Meta finds the people most likely to respond"
    },
    {
      "level": "Ad set",
      "name": "Retargeting",
      "detail": "People who visited or engaged in the last 30 days"
    },
    {
      "level": "Ads",
      "name": "3 ads in each ad set",
      "detail": "One per creative concept, so Meta can favour the one that works"
    }
  ]
}
```
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"services":["Roof replacement","Roof repair","Storm damage inspections"],"contactMethods":["Lead forms","Phone calls"]}`

<details><summary>Exact request MAIRO sent to `claude-opus-5-5` (record-only)</summary>

```text
SYSTEM:
You are MAIRO's advertising strategist. You write a free, first Facebook and Instagram advertising plan for a small business, from the facts given.

Hard rules:
- Use ONLY the facts provided. Never invent prices, discounts, offers, deadlines, reviews, ratings, customer counts, awards, years in business, guarantees, certifications, locations or products.
- No forecasts: never say how many sales, leads, visits or people an ad or budget will bring, and never promise a return.
- Where a fact is missing, write around it — don't fill it in. You may suggest who is likely to buy, but say it plainly as a suggestion.
- Never imply you know personal things about the reader ("Are you struggling with…"). No fake urgency or scarcity. No superlatives you can't prove (best, #1, cheapest). No ALL CAPS. At most one exclamation mark per ad. No hashtags or emoji.
- Write for this business's goal. A sale, an enquiry, a booking, a website visit and brand awareness need different ads.
- Three concepts, each a genuinely different angle (for example: the offer, the problem it solves, who it's for, proof, how it works) — only angles the facts support.
- Headline: under 40 characters if you can, never over 60. Ad text: one to three short sentences, under 300 characters, the point first. Button: exactly one of Shop now, Get a quote, Book now, Learn more, Contact us, Order now, Sign up. Format: exactly one of Single image, Short video, Carousel, Reels video.
- Visual direction: what the picture or video should show, using the business's own photos or video. Describe it; never claim a picture exists.
- Every "why" is one short sentence a business owner would understand.

USER:
The business's goal: Generate more leads.
What they plan to spend on Meta ads: about $3,000 a month. (Don't put this figure in any ad.)
Kind of business: Trades and home services.

The facts — the only things the plan and the ads may state:
Business name: Summit Roofing Co (they told MAIRO)
What you offer: Roof replacement, roof repair and storm damage inspections (they told MAIRO)
Who it's for: Homeowners with roofs over 15 years old (they told MAIRO)
Where you work or sell: Dallas, Texas (they told MAIRO)
A current offer: Free roof inspection (they told MAIRO)
The problem you solve: Leaks and storm damage (they told MAIRO)

Write the plan: what makes it appealing, who's likely to buy, what the ads should say, three ad concepts and which to test first.
```
</details>

<details><summary>Exact request MAIRO sent to `claude-sonnet-5` (record-only)</summary>

```text
SYSTEM:
You are MAIRO's advertising strategist. You write a first Meta (Facebook + Instagram) advertising plan for a small business owner who has never run ads.

Rules:
- MAIRO only runs Facebook and Instagram. Never mention TikTok, Google or other networks.
- Be realistic for the budget. Never promise results or quote expected numbers of sales, leads or ROAS.
- Only use facts the business gave or the website showed. Never invent prices, discounts, awards, reviews or claims.
- An offer must come from the business's own words or website; if there is none, return an empty offer and say in offerWhy that the ads lead with the product.
- Website recommendations must be specific to what is known. If the website wasn't read, give practical landing-page basics and say they are general.
- The campaign type must fit the goal.
- Plain English. No jargon like CPM, CTR or ROAS in anything the owner reads.

USER:
Business: Summit Roofing Co
Industry: Roofing
Industry guidance (MAIRO): Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch. Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.
Goal chosen at setup: LEADS
How customers respond: LEAD_FORM
Budget: about $100/day ($3,000/month)
Website: https://summitroofing.example
What they want to advertise: Roof replacement, roof repair and storm damage inspections
Current offer: Free roof inspection
Where their customers are: Dallas, Texas
Who they want to reach: Homeowners with roofs over 15 years old
Brand voice: not given
Competitors: none given
Notes: none
Purchase tracking (Meta Pixel) set up: no
The owner's economics (calculated by MAIRO, use as given): A lead is worth about $360 to you — a $12,000 job leaves $3,600 before ads, and about 10% of enquiries become customers. MAIRO keeps the cost per lead under that; at $100 a day the campaign needs about 0.3 leads a day to pay for itself.
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (LEADS).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: There's no approved picture yet

Special ad category chosen: `none` (expected for this industry: `none`). Niche MAIRO classifies it as: `home_services` (Trades and home services).

<details><summary>Form posted to createCampaignAction (planFormEntries)</summary>

```json
{
  "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
  "objective": "LEADS",
  "dailyBudget": "100.00",
  "budgetType": "DAILY",
  "platforms": "META",
  "destinationType": "LEAD_FORM",
  "messageChannel": "MESSENGER",
  "formAuthor": "MAIRO",
  "leadFormDelivery": "META_NATIVE",
  "geoKey": "2421836",
  "geoLabel": "Dallas, Texas",
  "geoRadius": "40",
  "ageMin": "28",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "OFFER",
  "offering": "Roof replacement, roof repair and storm damage inspections. Offer: Free roof inspection",
  "targetAudience": "Homeowners with roofs over 15 years old. Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch."
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /eval-page/leadgen_forms`

```json
{
  "name": "Summit Roofing Co enquiries",
  "privacy_policy": {
    "url": "http://localhost:3200/privacy",
    "link_text": "Privacy policy"
  },
  "questions": [
    {
      "type": "FULL_NAME"
    },
    {
      "type": "PHONE"
    },
    {
      "type": "CUSTOM",
      "key": "job",
      "label": "What needs doing?"
    },
    {
      "type": "CUSTOM",
      "key": "timing",
      "label": "How soon?",
      "options": [
        {
          "key": "It's an emergency",
          "value": "It's an emergency"
        },
        {
          "key": "This week",
          "value": "This week"
        },
        {
          "key": "Next few weeks",
          "value": "Next few weeks"
        },
        {
          "key": "Just getting prices",
          "value": "Just getting prices"
        }
      ]
    },
    {
      "type": "ZIP"
    }
  ],
  "context_card": {
    "title": "Get a quote from Summit Roofing Co",
    "content": [
      "Tell us what needs doing and we'll come back with a price."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we've got it. Expect a call shortly.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
  "objective": "OUTCOME_LEADS",
  "status": "PAUSED",
  "special_ad_categories": [],
  "daily_budget": 10000,
  "bid_strategy": "LOWEST_COST_WITHOUT_CAP"
}
```
- `POST /act_eval/adsets`

```json
{
  "access_token": "[redacted]",
  "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December — audience",
  "campaign_id": "sim_cmp_855136008",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "LEAD_GENERATION",
  "status": "PAUSED",
  "destination_type": "ON_AD",
  "promoted_object": {
    "page_id": "eval-page"
  },
  "targeting": {
    "geo_locations": {
      "cities": [
        {
          "key": "2421836",
          "radius": 40,
          "distance_unit": "mile"
        }
      ]
    },
    "age_min": 28,
    "age_max": 65,
    "targeting_automation": {
      "advantage_audience": 0
    }
  }
}
```
- `POST /act_eval/adimages`

```json
{
  "access_token": "[redacted]",
  "bytes": "iVBORw0KGgoAAAANSUhEUgAABAAAAAYACAIAAABn4K39AAAACXBIWXMAAAABAAAAAQBPJcTWAAAQAElEQVR4nOzXQQ0AIBDAsJOBCQTh3wgu4LEmFbDvZp8FAABEzPcCAADgGQMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACA/biVtgAADttJREFUEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAwG2/DkgAAAAABP1/3ZAETwgjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAaeB3jH7Coc2AAAAAElFTkSuQmCC",
  "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December"
}
```
- `POST /act_eval/adcreatives`

```json
{
  "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
  "object_story_spec": {
    "page_id": "eval-page",
    "link_data": {
      "image_hash": "hash856150010",
      "link": "https://www.facebook.com/eval-page",
      "message": "Leaks and storm damage? Roof replacement, roof repair and storm damage inspections in Dallas, Texas. Free roof inspection. Tell us what you need to get a quote.",
      "name": "Roof replacement",
      "call_to_action": {
        "type": "SIGN_UP",
        "value": {
          "lead_gen_form_id": "sim_form_855124007"
        }
      }
    }
  },
  "degrees_of_freedom_spec": {
    "creative_features_spec": {
      "image_touchups": {
        "enroll_status": "OPT_OUT"
      },
      "image_brightness_and_contrast": {
        "enroll_status": "OPT_OUT"
      },
      "image_templates": {
        "enroll_status": "OPT_OUT"
      },
      "video_auto_crop": {
        "enroll_status": "OPT_OUT"
      },
      "text_optimizations": {
        "enroll_status": "OPT_OUT"
      },
      "enhance_cta": {
        "enroll_status": "OPT_OUT"
      },
      "inline_comment": {
        "enroll_status": "OPT_OUT"
      }
    }
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/ads`

```json
{
  "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
  "adset_id": "sim_set_855145009",
  "creative": {
    "creative_id": "sim_cre_856152011"
  },
  "status": "PAUSED",
  "access_token": "[redacted]"
}
```
After launch (MAIRO's lead form + finishHalfBuilt): _Lead form: written by MAIRO from its industry template (ensureLeadForm) and sent with pushFormToMeta._ _SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("The problem"). Real pictures need the image model, unavailable here._ _EVAL NOTE: the hosted form link was switched from the local http://localhost address to the production https://www.mairo.io address MAIRO uses live._

Campaign state afterwards:

```json
[
  {
    "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
    "objective": "LEADS",
    "status": "PENDING_REVIEW",
    "destinationType": "LEAD_FORM",
    "platform": [
      {
        "status": "PENDING_REVIEW",
        "externalCampaignId": "sim_cmp_855136008",
        "externalAdGroupId": "sim_set_855145009",
        "externalAdId": "sim_ad_856157012",
        "lastError": null,
        "dailyBudgetCents": 10000
      }
    ]
  }
]
```
🟪 PROJECTED by MAIRO's real payload functions (not sent):

```json
{
  "adSet": {
    "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
    "campaign_id": "sim_cmp_855136008",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "LINK_CLICKS",
    "status": "PAUSED",
    "targeting": {
      "geo_locations": {
        "cities": [
          {
            "key": "2421836",
            "radius": 40,
            "distance_unit": "mile"
          }
        ]
      },
      "age_min": 28,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/321aa87eb03f\",\"message\":\"Leaks and storm damage? Roof replacement, roof repair and storm damage inspections in Dallas, Texas.\\n\\nFree roof inspection. Tell us what you need to get a quote.\",\"name\":\"Roof replacement\",\"call_to_action\":{\"type\":\"GET_QUOTE\",\"value\":{\"link\":\"https://www.mairo.io/f/321aa87eb03f\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
MAIRO's lead form (template):

```json
{
  "name": "Summit Roofing Co enquiries",
  "headline": "Get a quote from Summit Roofing Co",
  "description": "Tell us what needs doing and we'll come back with a price.",
  "thankYou": "Thanks — we've got it. Expect a call shortly.",
  "fields": [
    {
      "key": "name",
      "type": "FULL_NAME",
      "label": "Your name",
      "required": true
    },
    {
      "key": "phone",
      "type": "PHONE",
      "label": "Phone",
      "required": true
    },
    {
      "key": "job",
      "type": "SHORT_TEXT",
      "label": "What needs doing?",
      "required": true,
      "placeholder": "e.g. leaking tap in the kitchen"
    },
    {
      "key": "timing",
      "type": "CHOICE",
      "label": "How soon?",
      "required": true,
      "options": [
        "It's an emergency",
        "This week",
        "Next few weeks",
        "Just getting prices"
      ]
    },
    {
      "key": "postcode",
      "type": "ZIP",
      "label": "Postcode",
      "required": true
    }
  ]
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | Leaks and storm damage? Roof replacement, roof repair and storm damage inspections in Dallas, Texas. | Free roof inspection. Tell us what you need to get a quote. | Roof replacement | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | The offer | Free roof inspection — roof replacement, roof repair and storm damage inspections in Dallas, Texas. | For homeowners with roofs over 15 years old. Tell us what you need to get a quote. | Free roof inspection | Get a quote (GET_QUOTE) | Picture with the offer on it | Puts your real offer first. Strong when the offer is the reason to act now. |
| 3 | How it works | What to expect from roof replacement, roof repair and storm damage inspections — in plain words. | Free roof inspection. Tell us what you need to get a quote. | Roof replacement: what to expect | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

Facts MAIRO says would unlock more directions: What makes you different → an ad that opens with what makes you different; What customers want → an ad that shows the result customers want

Image prompts MAIRO would send to the image model (image generation not available here — **no images generated**):

1. An advertising photograph for: Roof replacement, roof repair and storm damage inspections. Show the everyday situation where someone needs this, shown honestly, before it's solved. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
2. An advertising photograph for: Roof replacement, roof repair and storm damage inspections. Show the product or service itself, clean and well lit, with space to read an offer beside it. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
3. An advertising photograph for: Roof replacement, roof repair and storm damage inspections. Show the product or service clearly. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.

AI ad copy (writeAdCopyOptions): NOT EXECUTED — MAIRO evaluation: no Anthropic API key in this environment, so this request was recorded and not sent.. The customer would see: “MAIRO couldn't write the ad text just now. Try again, or write your own below.”

### 4. Money (MAIRO's own calculator, lib/calc/economics.serviceEconomics)

| Lead → customer | Profit per job | Break-even cost per lead | Leads per job |
|---|---|---|---|
| 5% | $3,600.00 | $180.00 | 20 |
| 10% | $3,600.00 | $360.00 | 10 |
| 20% | $3,600.00 | $720.00 | 5 |

These figures exist only on MAIRO's public calculator page; the strategy, review and optimizer never compute or use them (see assessment).

### 5. Thirty simulated days through MAIRO's daily review

#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); autopilot) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $50 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Summit Roofing Co — Enquiries" and it's running now. We'll…; email: MAIRO · “Summit Roofing Co — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $250 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $650 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead (APPLIED) | POST /simc_roofing_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead; email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $950 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead (APPLIED); Test a new version of your best ad in "Summit Roofing Co — Enquiries" (PENDING) | POST /simc_roofing_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $1350 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Test a new version of your best ad in "Summit Roofing Co — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $2050 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Summit Roofing Co — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Creative #1 in Summit Roofing Co — Enquiries is wearing out. Open MAIRO t…; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $2450 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Summit Roofing Co — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $2950 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Leads from "Summit Roofing Co — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Summit Roofing Co — Enquiries have stopped arriving. Something…; email: MAIRO · Leads from "Summit Roofing Co — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $325. From Creative #1 it's $81.25.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$325",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$81.25",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-autopilot-c1",
      "externalAdId": "simc_roofing_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Summit Roofing Co — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $350. From Creative #1 it's $58.33.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$350",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$58.33",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-autopilot-c1",
      "externalAdId": "simc_roofing_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Summit Roofing Co — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Summit Roofing Co — Enquiries"</summary>

```json
{
  "noticed": "“Roof replacement” brought 6 leads at $58.33 each in the last 7 days. “Free roof inspection” brought 1 lead at $350 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Roof replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$58.33"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$350"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$700"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxozv8dl00077w7d9j503myn",
      "basedOnLabel": "Creative #1",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Summit Roofing Co — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxozv8dl00077w7d9j503myn",
      "basedOnLabel": "Creative #1",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Summit Roofing Co — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Summit Roofing Co — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [ATTENTION] Creative #1 in "Summit Roofing Co — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Summit Roofing Co — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Roof replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Summit Roofing Co — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Summit Roofing Co — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets — MAIRO has a decision ready to switch it off.
- [ATTENTION] Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [INFO] "Summit Roofing Co — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Summit Roofing Co — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Summit Roofing Co — Enquiries” is approved and running”

```text
“Summit Roofing Co — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $100 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-roofing-b-autopilot-c1

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead”

```text
MAIRO made a change: Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Summit Roofing Co — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead”

```text
MAIRO made a change: Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Summit Roofing Co — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Leads from Summit Roofing Co — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Summit Roofing Co — Enquiries" have stopped arriving”

```text
Leads from "Summit Roofing Co — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 70000,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 483,
    "cpmCents": 3077,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $700 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $700 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmoh00397w7dxohmxs3c",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmoh00397w7dxohmxs3c",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-roofing-b-autopilot-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmoe00387w7dgxplrm7v",
      "title": "Leads from \"Summit Roofing Co — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmoe00387w7dgxplrm7v",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-roofing-b-autopilot-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Summit Roofing Co

Advertising spend                     $1,400
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $467

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $1,400  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $467
Most a lead can cost (break-even)     $360
Likely customers                      0.3
Likely revenue                        $3,600
Likely profit after advertising       -$320

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            5
You approved                          0
Problems MAIRO caught                 8
Campaigns created on Meta             0
Experiments run                       2
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $1,400
Your Performance Coach is looking into lead quality ("most leads aren't turning out to be good ones"), so MAIRO suggests holding the budget steady until that's understood — more budget would mostly buy more of the same leads.

Summary
You spent $1,400 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $50 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Summit Roofing Co — Enquiries" and it's running now. We'll…; email: MAIRO · “Summit Roofing Co — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $250 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $650 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead (PENDING) | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $950 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Summit Roofing Co — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $1350 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead (PENDING); Test a new version of your best ad in "Summit Roofing Co — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $2050 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead (EXPIRED); Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Summit Roofing Co — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Creative #1 in Summit Roofing Co — Enquiries is wearing out. Open MAIRO t…; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $2450 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Summit Roofing Co — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $2950 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Leads from "Summit Roofing Co — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Summit Roofing Co — Enquiries have stopped arriving. Something…; email: MAIRO · Leads from "Summit Roofing Co — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $325. From Creative #1 it's $81.25.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$325",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$81.25",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-manual-c1",
      "externalAdId": "simc_roofing_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $350. From Creative #1 it's $58.33.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$350",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$58.33",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-manual-c1",
      "externalAdId": "simc_roofing_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Summit Roofing Co — Enquiries"</summary>

```json
{
  "noticed": "“Roof replacement” brought 6 leads at $58.33 each in the last 7 days. “Free roof inspection” brought 1 lead at $350 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Roof replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$58.33"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$350"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$700"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-manual-c1",
      "basedOnCampaignAdId": "cmxozv6xz00066n7dc26xx8r1",
      "basedOnLabel": "Creative #1",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead</summary>

```json
{
  "noticed": "Creative #2 has spent $350 this week and brought in no leads, while Creative #1 brought in 4.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$350",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "0"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$87.50",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-manual-c1",
      "externalAdId": "simc_roofing_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Summit Roofing Co — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-b-manual-c1",
      "basedOnCampaignAdId": "cmxozv6xz00066n7dc26xx8r1",
      "basedOnLabel": "Creative #1",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Summit Roofing Co — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Summit Roofing Co — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [ATTENTION] Creative #1 in "Summit Roofing Co — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Summit Roofing Co — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Roof replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Summit Roofing Co — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Summit Roofing Co — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets — MAIRO has a decision ready to switch it off.
- [ATTENTION] Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [INFO] "Summit Roofing Co — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Summit Roofing Co — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Summit Roofing Co — Enquiries” is approved and running”

```text
“Summit Roofing Co — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $100 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-roofing-b-manual-c1

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Summit Roofing Co — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Summit Roofing Co — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Leads from Summit Roofing Co — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Summit Roofing Co — Enquiries" have stopped arriving”

```text
Leads from "Summit Roofing Co — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 70000,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 483,
    "cpmCents": 3077,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $700 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $700 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmog002l6n7dzvoumzou",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmog002l6n7dzvoumzou",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-roofing-b-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmof002k6n7d14e77378",
      "title": "Leads from \"Summit Roofing Co — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmof002k6n7d14e77378",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-roofing-b-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Summit Roofing Co

Advertising spend                     $1,400
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $467

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $1,400  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $467
Most a lead can cost (break-even)     $360
Likely customers                      0.3
Likely revenue                        $3,600
Likely profit after advertising       -$320

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            5
You approved                          0
Problems MAIRO caught                 5
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $1,680
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising returned more than it cost, so MAIRO suggests a gradual increase. It is deliberately a step rather than a leap — a budget that jumps too far restarts the platform's learning and usually performs worse for a fortnight.

Summary
You spent $1,400 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant C: diagnostic — leads also as the aggregate offsite_conversion action; manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $50 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | none | none | sms: MAIRO: Meta approved "Summit Roofing Co — Enquiries" and it's running now. We'll…; email: MAIRO · “Summit Roofing Co — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $250 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $650 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead (PENDING) | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $950 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Summit Roofing Co — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $1350 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead (PENDING); Test a new version of your best ad in "Summit Roofing Co — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $2050 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead (EXPIRED); Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Summit Roofing Co — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Creative #1 in Summit Roofing Co — Enquiries is wearing out. Open MAIRO t…; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $2450 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #1 in "Summit Roofing Co — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $2950 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Leads from "Summit Roofing Co — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Summit Roofing Co — Enquiries have stopped arriving. Something…; email: MAIRO · Leads from "Summit Roofing Co — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $325. From Creative #1 it's $81.25.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$325",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$81.25",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-c-manual-c1",
      "externalAdId": "simc_roofing_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Summit Roofing Co — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $350. From Creative #1 it's $58.33.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$350",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$58.33",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-c-manual-c1",
      "externalAdId": "simc_roofing_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Summit Roofing Co — Enquiries"</summary>

```json
{
  "noticed": "“Roof replacement” brought 6 leads at $58.33 each in the last 7 days. “Free roof inspection” brought 1 lead at $350 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Roof replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$58.33"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$350"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$700"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-c-manual-c1",
      "basedOnCampaignAdId": "cmxozv9xj0006977dlvq32zj1",
      "basedOnLabel": "Creative #1",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead</summary>

```json
{
  "noticed": "Creative #2 has spent $350 this week and brought in no leads, while Creative #1 brought in 4.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$350",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "0"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$87.50",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-c-manual-c1",
      "externalAdId": "simc_roofing_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Summit Roofing Co — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-roofing-c-manual-c1",
      "basedOnCampaignAdId": "cmxozv9xj0006977dlvq32zj1",
      "basedOnLabel": "Creative #1",
      "campaignName": "Summit Roofing Co — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Summit Roofing Co — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Summit Roofing Co — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [ATTENTION] Creative #1 in "Summit Roofing Co — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Summit Roofing Co — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Roof replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Summit Roofing Co — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Summit Roofing Co — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets — MAIRO has a decision ready to switch it off.
- [ATTENTION] Creative #2 in "Summit Roofing Co — Enquiries" has spent $350 without a lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Summit Roofing Co — Enquiries" costs 4× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [INFO] "Summit Roofing Co — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Summit Roofing Co — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Summit Roofing Co — Enquiries” is approved and running”

```text
“Summit Roofing Co — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $100 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-roofing-c-manual-c1

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Summit Roofing Co — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Summit Roofing Co — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Leads from Summit Roofing Co — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Summit Roofing Co — Enquiries" have stopped arriving”

```text
Leads from "Summit Roofing Co — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Summit Roofing Co in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 70000,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 483,
    "cpmCents": 3077,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $700 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $700 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmoj002l977dlqge57az",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmoj002l977dlqge57az",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-roofing-c-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmoh002k977dvkoltg1y",
      "title": "Leads from \"Summit Roofing Co — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmoh002k977dvkoltg1y",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-roofing-c-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Summit Roofing Co

Advertising spend                     $1,400
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $467

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $1,400  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $467
Most a lead can cost (break-even)     $360
Likely customers                      0.3
Likely revenue                        $3,600
Likely profit after advertising       -$320

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            5
You approved                          0
Problems MAIRO caught                 5
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $1,680
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising returned more than it cost, so MAIRO suggests a gradual increase. It is deliberately a step rather than a leap — a budget that jumps too far restarts the platform's learning and usually performs worse for a fortnight.

Summary
You spent $1,400 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
---

## Greenway Landscaping (Landscaping) — scenario `landscaping`

🟧 SIMULATED DATA: Charlotte, North Carolina, 20 mi; $1000/month; goal LEADS; contact: Lead forms; average sale $180; margin 40%.

### 1. Business understanding

**Questions MAIRO asks this business** (🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)): none — every fact it asks for was already given. It never asks for average sale value, margin, close rate, or what makes a lead qualified.

**Free AI ad plan** (/api/tools/ad-plan): source = `{"by":"templates","why":"failed"}` — the AI plan was unavailable, so the visitor gets MAIRO's template preview:

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) preview — plan:

```json
{
  "plan": {
    "channel": "Meta — Facebook and Instagram, in one campaign",
    "objective": "Leads — a short form inside the ad",
    "optimiseFor": "Leads",
    "destination": "A Meta lead form — people ask for a quote without leaving Facebook or Instagram",
    "audience": "Homeowners in suburban neighborhoods, within a short drive of Charlotte, North Carolina",
    "exampleBudget": "$33 a day",
    "budgetWhy": "From the monthly amount you gave, spread evenly. You can change it any time, and nothing is spent until you approve it.",
    "why": "Nearness decides who calls a local business, and Meta can show your ad only to people in your area."
  },
  "strategy": {
    "campaign": "One Leads campaign on Facebook and Instagram, optimised for leads.",
    "structure": [
      "One audience: Homeowners in suburban neighborhoods, within a short drive of Charlotte, North Carolina.",
      "Three ad versions — one per direction below — so the results show which opening works.",
      "People go to: A Meta lead form — people ask for a quote without leaving Facebook or Instagram."
    ],
    "placements": "Advantage+ placements: Meta shows the ad where it's likely to do best across Feeds, Stories and Reels on Facebook and Instagram.",
    "learning": "Meta needs about a week of delivery to learn who responds. MAIRO doesn't judge the ads before then."
  },
  "firstCampaign": {
    "name": "Greenway Landscaping — leads test",
    "objective": "Leads — a short form inside the ad",
    "budget": "$33 a day (about $1,000 a month, as you said)",
    "length": "Two weeks before judging the ads",
    "judgedOn": "What each lead costs"
  },
  "allocation": {
    "daily": 33,
    "monthly": 1000,
    "fromOwner": true,
    "parts": [
      {
        "label": "First test",
        "share": 100,
        "when": "Weeks 1–2",
        "why": "All of it to one campaign and one audience, so Meta learns quickly which of the three ads brings leads. Meta divides it between the ads by results."
      },
      {
        "label": "After the test",
        "share": 0,
        "when": "From week 3",
        "why": "MAIRO looks at what the test showed and may recommend moving part of the budget — to the best ad, or to people who already visited. Every change waits for your approval."
      }
    ]
  },
  "tracking": {
    "events": [
      {
        "name": "Lead",
        "required": true,
        "when": "After an enquiry form has been accepted — on the thank-you page or the form's success message."
      }
    ],
    "status": "A lead form inside the ad reports each lead to Meta by itself, so the first campaign doesn't need a pixel. One on your website still helps later."
  },
  "reasons": [
    {
      "title": "Why this objective",
      "text": "You need people to get in touch, so the campaign is judged on enquiries rather than clicks or likes."
    },
    {
      "title": "Why this audience",
      "text": "People near you are the ones who can become customers, so the ad is shown only within your area."
    },
    {
      "title": "Why this budget",
      "text": "It's the amount you gave. Spread over one campaign, $33 a day is enough for Meta to start learning without splitting it too thin."
    },
    {
      "title": "Why these ads",
      "text": "Each one is written from facts you confirmed, so nothing in it is invented. MAIRO suggests testing “The problem” first. Names the problem in the customer's words, so the people who have it recognise themselves."
    }
  ],
  "assumed": []
}
```
**Strategy after sign-up** — 🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) (`generateStrategy` → plainStrategy):

```json
{
  "v": 1,
  "summary": "A first Facebook and Instagram campaign for Greenway Landscaping, aimed at more leads and enquiries. It starts with one clear message about Lawn care plans, landscape design and seasonal cleanups, learns who responds, and grows from there.",
  "goal": "LEADS",
  "goalWhy": "The goal you chose at setup.",
  "platforms": [
    "FACEBOOK",
    "INSTAGRAM"
  ],
  "platformsWhy": "Facebook and Instagram together, so Meta can show each ad where it costs least.",
  "dailyBudget": 33,
  "budgetWhy": "$33/day is enough to reach new customers and remind people who already showed interest, in two ad sets. A lead is worth about $21.60 to you — a $180 job leaves $72 before ads, and about 30% of enquiries become customers. MAIRO keeps the cost per lead under that; at $33 a day the campaign needs about 1.5 leads a day to pay for itself.",
  "audience": {
    "summary": "Homeowners in suburban neighborhoods. Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch.",
    "location": "Charlotte, North Carolina",
    "ageMin": 28,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: a quick form inside the ad.",
  "product": "Lawn care plans, landscape design and seasonal cleanups",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.",
  "concepts": [
    {
      "title": "The problem, gone",
      "description": "A real before-and-after from one of your own lawn care plans jobs in Charlotte, North Carolina, with one line on how quickly it was done.",
      "format": "image"
    },
    {
      "title": "How it works",
      "description": "Three short steps — tell us what needs doing, we come out, it's done — over a short video of your team at work.",
      "format": "video"
    },
    {
      "title": "Who we help",
      "description": "A carousel: one card per service (Lawn care plans, landscape design and seasonal cleanups), each with a photo of that job.",
      "format": "carousel"
    }
  ],
  "hooks": [
    "Need lawn care plans in Charlotte, North Carolina?",
    "Tell us what needs doing — Greenway Landscaping comes to you.",
    "Ask Greenway Landscaping for a quote."
  ],
  "retargeting": "About 20% of the budget shows reminder ads to people who visited your website or engaged with you on Facebook or Instagram in the last 30 days, leading with Lawn care plans, landscape design and seasonal cleanups.",
  "website": [
    "General advice (MAIRO hasn't read your site yet): make sure the page the ad opens says the same thing as the ad.",
    "Put one clear button near the top — Buy, Book or Call.",
    "Check the page loads quickly on a phone; most people will see your ads there."
  ],
  "split": [
    {
      "label": "New customers",
      "percent": 80,
      "why": "$26.40/day to reach people who don't know you yet. Facebook and Instagram share it automatically — Meta shows each ad where it costs least."
    },
    {
      "label": "Retargeting",
      "percent": 20,
      "why": "$6.60/day for reminder ads to people who visited or engaged."
    }
  ],
  "structure": [
    {
      "level": "Campaign",
      "name": "More leads and enquiries — Lawn care plans, landscape design and seasonal cleanups",
      "detail": "$33/day on Facebook + Instagram"
    },
    {
      "level": "Ad set",
      "name": "New customers",
      "detail": "Charlotte, North Carolina, ages 25–65+"
    },
    {
      "level": "Ad set",
      "name": "Retargeting",
      "detail": "People who visited or engaged in the last 30 days"
    },
    {
      "level": "Ads",
      "name": "3 ads in each ad set",
      "detail": "One per creative concept, so Meta can favour the one that works"
    }
  ]
}
```
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"services":["Lawn care","Landscape design","Seasonal cleanups"],"contactMethods":["Lead forms"]}`

<details><summary>Exact request MAIRO sent to `claude-opus-5-5` (record-only)</summary>

```text
SYSTEM:
You are MAIRO's advertising strategist. You write a free, first Facebook and Instagram advertising plan for a small business, from the facts given.

Hard rules:
- Use ONLY the facts provided. Never invent prices, discounts, offers, deadlines, reviews, ratings, customer counts, awards, years in business, guarantees, certifications, locations or products.
- No forecasts: never say how many sales, leads, visits or people an ad or budget will bring, and never promise a return.
- Where a fact is missing, write around it — don't fill it in. You may suggest who is likely to buy, but say it plainly as a suggestion.
- Never imply you know personal things about the reader ("Are you struggling with…"). No fake urgency or scarcity. No superlatives you can't prove (best, #1, cheapest). No ALL CAPS. At most one exclamation mark per ad. No hashtags or emoji.
- Write for this business's goal. A sale, an enquiry, a booking, a website visit and brand awareness need different ads.
- Three concepts, each a genuinely different angle (for example: the offer, the problem it solves, who it's for, proof, how it works) — only angles the facts support.
- Headline: under 40 characters if you can, never over 60. Ad text: one to three short sentences, under 300 characters, the point first. Button: exactly one of Shop now, Get a quote, Book now, Learn more, Contact us, Order now, Sign up. Format: exactly one of Single image, Short video, Carousel, Reels video.
- Visual direction: what the picture or video should show, using the business's own photos or video. Describe it; never claim a picture exists.
- Every "why" is one short sentence a business owner would understand.

USER:
The business's goal: Generate more leads.
What they plan to spend on Meta ads: about $1,000 a month. (Don't put this figure in any ad.)
Kind of business: Trades and home services.

The facts — the only things the plan and the ads may state:
Business name: Greenway Landscaping (they told MAIRO)
What you offer: Lawn care plans, landscape design and seasonal cleanups (they told MAIRO)
Who it's for: Homeowners in suburban neighborhoods (they told MAIRO)
Where you work or sell: Charlotte, North Carolina (they told MAIRO)
The problem you solve: No time for yard work (they told MAIRO)

Write the plan: what makes it appealing, who's likely to buy, what the ads should say, three ad concepts and which to test first.
```
</details>

<details><summary>Exact request MAIRO sent to `claude-sonnet-5` (record-only)</summary>

```text
SYSTEM:
You are MAIRO's advertising strategist. You write a first Meta (Facebook + Instagram) advertising plan for a small business owner who has never run ads.

Rules:
- MAIRO only runs Facebook and Instagram. Never mention TikTok, Google or other networks.
- Be realistic for the budget. Never promise results or quote expected numbers of sales, leads or ROAS.
- Only use facts the business gave or the website showed. Never invent prices, discounts, awards, reviews or claims.
- An offer must come from the business's own words or website; if there is none, return an empty offer and say in offerWhy that the ads lead with the product.
- Website recommendations must be specific to what is known. If the website wasn't read, give practical landing-page basics and say they are general.
- The campaign type must fit the goal.
- Plain English. No jargon like CPM, CTR or ROAS in anything the owner reads.

USER:
Business: Greenway Landscaping
Industry: Landscaping
Industry guidance (MAIRO): Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch. Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.
Goal chosen at setup: LEADS
How customers respond: LEAD_FORM
Budget: about $33/day ($1,000/month)
Website: https://greenway.example
What they want to advertise: Lawn care plans, landscape design and seasonal cleanups
Current offer: none given
Where their customers are: Charlotte, North Carolina
Who they want to reach: Homeowners in suburban neighborhoods
Brand voice: not given
Competitors: none given
Notes: none
Purchase tracking (Meta Pixel) set up: no
The owner's economics (calculated by MAIRO, use as given): A lead is worth about $21.60 to you — a $180 job leaves $72 before ads, and about 30% of enquiries become customers. MAIRO keeps the cost per lead under that; at $33 a day the campaign needs about 1.5 leads a day to pay for itself.
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (LEADS).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: There's no approved picture yet

Special ad category chosen: `none` (expected for this industry: `none`). Niche MAIRO classifies it as: `home_services` (Trades and home services).

<details><summary>Form posted to createCampaignAction (planFormEntries)</summary>

```json
{
  "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
  "objective": "LEADS",
  "dailyBudget": "33.00",
  "budgetType": "DAILY",
  "platforms": "META",
  "destinationType": "LEAD_FORM",
  "messageChannel": "MESSENGER",
  "formAuthor": "MAIRO",
  "leadFormDelivery": "META_NATIVE",
  "geoKey": "2421836",
  "geoLabel": "Charlotte, North Carolina",
  "geoRadius": "20",
  "ageMin": "28",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "SERVICE",
  "offering": "Lawn care plans, landscape design and seasonal cleanups",
  "targetAudience": "Homeowners in suburban neighborhoods. Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch."
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /eval-page/leadgen_forms`

```json
{
  "name": "Greenway Landscaping enquiries",
  "privacy_policy": {
    "url": "http://localhost:3200/privacy",
    "link_text": "Privacy policy"
  },
  "questions": [
    {
      "type": "FULL_NAME"
    },
    {
      "type": "PHONE"
    },
    {
      "type": "CUSTOM",
      "key": "job",
      "label": "What needs doing?"
    },
    {
      "type": "CUSTOM",
      "key": "timing",
      "label": "How soon?",
      "options": [
        {
          "key": "It's an emergency",
          "value": "It's an emergency"
        },
        {
          "key": "This week",
          "value": "This week"
        },
        {
          "key": "Next few weeks",
          "value": "Next few weeks"
        },
        {
          "key": "Just getting prices",
          "value": "Just getting prices"
        }
      ]
    },
    {
      "type": "ZIP"
    }
  ],
  "context_card": {
    "title": "Get a quote from Greenway Landscaping",
    "content": [
      "Tell us what needs doing and we'll come back with a price."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we've got it. Expect a call shortly.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
  "objective": "OUTCOME_LEADS",
  "status": "PAUSED",
  "special_ad_categories": [],
  "daily_budget": 3300,
  "bid_strategy": "LOWEST_COST_WITHOUT_CAP"
}
```
- `POST /act_eval/adsets`

```json
{
  "access_token": "[redacted]",
  "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December — audience",
  "campaign_id": "sim_cmp_871675014",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "LEAD_GENERATION",
  "status": "PAUSED",
  "destination_type": "ON_AD",
  "promoted_object": {
    "page_id": "eval-page"
  },
  "targeting": {
    "geo_locations": {
      "cities": [
        {
          "key": "2421836",
          "radius": 20,
          "distance_unit": "mile"
        }
      ]
    },
    "age_min": 28,
    "age_max": 65,
    "targeting_automation": {
      "advantage_audience": 0
    }
  }
}
```
- `POST /act_eval/adimages`

```json
{
  "access_token": "[redacted]",
  "bytes": "iVBORw0KGgoAAAANSUhEUgAABAAAAAYACAIAAABn4K39AAAACXBIWXMAAAABAAAAAQBPJcTWAAAQAElEQVR4nOzXQQ0AIBDAsJOBCQTh3wgu4LEmFbDvZp8FAABEzPcCAADgGQMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACA/biVtgAADttJREFUEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAwG2/DkgAAAAABP1/3ZAETwgjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAaeB3jH7Coc2AAAAAElFTkSuQmCC",
  "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December"
}
```
- `POST /act_eval/adcreatives`

```json
{
  "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
  "object_story_spec": {
    "page_id": "eval-page",
    "link_data": {
      "image_hash": "hash872588016",
      "link": "https://www.facebook.com/eval-page",
      "message": "No time for yard work? Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. For homeowners in suburban neighborhoods. Tell us what you need to get a quote.",
      "name": "Lawn care plans, landscape design",
      "call_to_action": {
        "type": "SIGN_UP",
        "value": {
          "lead_gen_form_id": "sim_form_871662013"
        }
      }
    }
  },
  "degrees_of_freedom_spec": {
    "creative_features_spec": {
      "image_touchups": {
        "enroll_status": "OPT_OUT"
      },
      "image_brightness_and_contrast": {
        "enroll_status": "OPT_OUT"
      },
      "image_templates": {
        "enroll_status": "OPT_OUT"
      },
      "video_auto_crop": {
        "enroll_status": "OPT_OUT"
      },
      "text_optimizations": {
        "enroll_status": "OPT_OUT"
      },
      "enhance_cta": {
        "enroll_status": "OPT_OUT"
      },
      "inline_comment": {
        "enroll_status": "OPT_OUT"
      }
    }
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/ads`

```json
{
  "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
  "adset_id": "sim_set_871684015",
  "creative": {
    "creative_id": "sim_cre_872591017"
  },
  "status": "PAUSED",
  "access_token": "[redacted]"
}
```
After launch (MAIRO's lead form + finishHalfBuilt): _Lead form: written by MAIRO from its industry template (ensureLeadForm) and sent with pushFormToMeta._ _SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("The problem"). Real pictures need the image model, unavailable here._ _EVAL NOTE: the hosted form link was switched from the local http://localhost address to the production https://www.mairo.io address MAIRO uses live._

Campaign state afterwards:

```json
[
  {
    "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
    "objective": "LEADS",
    "status": "PENDING_REVIEW",
    "destinationType": "LEAD_FORM",
    "platform": [
      {
        "status": "PENDING_REVIEW",
        "externalCampaignId": "sim_cmp_871675014",
        "externalAdGroupId": "sim_set_871684015",
        "externalAdId": "sim_ad_872592018",
        "lastError": null,
        "dailyBudgetCents": 3300
      }
    ]
  }
]
```
🟪 PROJECTED by MAIRO's real payload functions (not sent):

```json
{
  "adSet": {
    "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
    "campaign_id": "sim_cmp_871675014",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "LINK_CLICKS",
    "status": "PAUSED",
    "targeting": {
      "geo_locations": {
        "cities": [
          {
            "key": "2421836",
            "radius": 20,
            "distance_unit": "mile"
          }
        ]
      },
      "age_min": 28,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/736583a582fe\",\"message\":\"No time for yard work? Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina.\\n\\nFor homeowners in suburban neighborhoods. Tell us what you need to get a quote.\",\"name\":\"Lawn care plans, landscape design\",\"call_to_action\":{\"type\":\"GET_QUOTE\",\"value\":{\"link\":\"https://www.mairo.io/f/736583a582fe\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
MAIRO's lead form (template):

```json
{
  "name": "Greenway Landscaping enquiries",
  "headline": "Get a quote from Greenway Landscaping",
  "description": "Tell us what needs doing and we'll come back with a price.",
  "thankYou": "Thanks — we've got it. Expect a call shortly.",
  "fields": [
    {
      "key": "name",
      "type": "FULL_NAME",
      "label": "Your name",
      "required": true
    },
    {
      "key": "phone",
      "type": "PHONE",
      "label": "Phone",
      "required": true
    },
    {
      "key": "job",
      "type": "SHORT_TEXT",
      "label": "What needs doing?",
      "required": true,
      "placeholder": "e.g. leaking tap in the kitchen"
    },
    {
      "key": "timing",
      "type": "CHOICE",
      "label": "How soon?",
      "required": true,
      "options": [
        "It's an emergency",
        "This week",
        "Next few weeks",
        "Just getting prices"
      ]
    },
    {
      "key": "postcode",
      "type": "ZIP",
      "label": "Postcode",
      "required": true
    }
  ]
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | No time for yard work? Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. | For homeowners in suburban neighborhoods. Tell us what you need to get a quote. | Lawn care plans, landscape design | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | Local | Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. | For homeowners in suburban neighborhoods. Tell us what you need to get a quote. | Lawn care plans and more in Charlotte | Get a quote (GET_QUOTE) | Picture of your work in the area | Tells nearby people this is for them; for service businesses, nearness is often the deciding fact. |
| 3 | How it works | What to expect from lawn care plans, landscape design and seasonal cleanups — in plain words. | For homeowners in suburban neighborhoods. Tell us what you need to get a quote. | Lawn care plans: what to expect | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

Facts MAIRO says would unlock more directions: Standing offers → an ad that leads with your offer; What makes you different → an ad that opens with what makes you different

Image prompts MAIRO would send to the image model (image generation not available here — **no images generated**):

1. An advertising photograph for: Lawn care plans, landscape design and seasonal cleanups. Show the everyday situation where someone needs this, shown honestly, before it's solved. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
2. An advertising photograph for: Lawn care plans, landscape design and seasonal cleanups. Show the product or service in a recognisable everyday local setting. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
3. An advertising photograph for: Lawn care plans, landscape design and seasonal cleanups. Show the product or service clearly. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.

AI ad copy (writeAdCopyOptions): NOT EXECUTED — MAIRO evaluation: no Anthropic API key in this environment, so this request was recorded and not sent.. The customer would see: “MAIRO couldn't write the ad text just now. Try again, or write your own below.”

### 4. Money (MAIRO's own calculator, lib/calc/economics.serviceEconomics)

| Lead → customer | Profit per job | Break-even cost per lead | Leads per job |
|---|---|---|---|
| 20% | $72.00 | $14.40 | 5 |
| 30% | $72.00 | $21.60 | 3.3 |
| 45% | $72.00 | $32.40 | 2.2 |

These figures exist only on MAIRO's public calculator page; the strategy, review and optimizer never compute or use them (see assessment).

### 5. Thirty simulated days through MAIRO's daily review

#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); autopilot) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $17 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Greenway Landscaping — Enquiries" and it's running now. We…; email: MAIRO · “Greenway Landscaping — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $83 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth (PENDING) | none | sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth |
| 7 | One ad generates affordable leads; the other performs poorly. | $217 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead (APPLIED) | POST /simc_landscaping_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead; sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth; email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $317 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth (EXPIRED); Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead (APPLIED); Test a new version of your best ad in "Greenway Landscaping — Enquiries" (PENDING) | POST /simc_landscaping_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $450 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Test a new version of your best ad in "Greenway Landscaping — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $683 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Greenway Landscaping — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Creative #1 in Greenway Landscaping — Enquiries is wearing out. Open MAIR…; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $817 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Greenway Landscaping — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $983 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Leads from "Greenway Landscaping — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Greenway Landscaping — Enquiries have stopped arriving. Someth…; email: MAIRO · Leads from "Greenway Landscaping — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth</summary>

```json
{
  "noticed": "This week each lead cost $116.66 — the most one can cost without losing money is $21.60.",
  "whyItMatters": "A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.",
  "impact": "About $72.31 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per lead (7 days)",
      "value": "$116.66",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a lead can cost",
      "value": "$21.60",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$233.31",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-autopilot-c1",
      "platformCampaignId": "cmxozvl6n0009hp7dkgtpbgul",
      "externalCampaignId": "simc_landscaping_B_autopilot",
      "campaignName": "Greenway Landscaping — Enquiries",
      "fromCents": 3333,
      "toCents": 2300
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $108.32. From Creative #1 it's $27.08.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$108.32",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$27.08",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-autopilot-c1",
      "externalAdId": "simc_landscaping_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Greenway Landscaping — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $116.65. From Creative #1 it's $19.44.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$116.65",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$19.44",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-autopilot-c1",
      "externalAdId": "simc_landscaping_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Greenway Landscaping — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Greenway Landscaping — Enquiries"</summary>

```json
{
  "noticed": "“Lawn care plans, landscape design” brought 6 leads at $19.44 each in the last 7 days. “Lawn care plans and more in Charlotte” brought 1 lead at $116.65 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Lawn care plans, landscape design”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$19.44"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$116.65"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$233.30"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxozvl6m0007hp7dmmk8a49z",
      "basedOnLabel": "Creative #1",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Greenway Landscaping — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxozvl6m0007hp7dmmk8a49z",
      "basedOnLabel": "Creative #1",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Greenway Landscaping — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Greenway Landscaping — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [ATTENTION] Creative #1 in "Greenway Landscaping — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Greenway Landscaping — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [OPPORTUNITY] Test a new version of your best ad in "Greenway Landscaping — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Lawn care plans, landscape design”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Greenway Landscaping — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Greenway Landscaping — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Greenway Landscaping — Enquiries” is approved and running”

```text
“Greenway Landscaping — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $33.33 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-landscaping-b-autopilot-c1

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

It spent $83.32 this week without a single lead; one lead is worth about $21.60 to you. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead”

```text
MAIRO made a change: Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $43.33 — the most one can cost without losing money is $21.60. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Greenway Landscaping — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead”

```text
MAIRO made a change: Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Greenway Landscaping — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $77.77 — the most one can cost without losing money is $21.60. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Leads from Greenway Landscaping — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Greenway Landscaping — Enquiries" have stopped arriving”

```text
Leads from "Greenway Landscaping — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 23331,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 161,
    "cpmCents": 1026,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $233 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $233 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmom003nhp7ddh862lq1",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmom003nhp7ddh862lq1",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-landscaping-b-autopilot-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmok003mhp7diue7ok3p",
      "title": "Leads from \"Greenway Landscaping — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmok003mhp7diue7ok3p",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-landscaping-b-autopilot-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Greenway Landscaping

Advertising spend                     $467
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $156

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $466.62  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $156
Most a lead can cost (break-even)     $22
Likely customers                      0.9
Likely revenue                        $162
Likely profit after advertising       -$402

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            7
You approved                          0
Problems MAIRO caught                 11
Campaigns created on Meta             0
Experiments run                       2
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $467
Your Performance Coach is looking into lead quality ("most leads aren't turning out to be good ones"), so MAIRO suggests holding the budget steady until that's understood — more budget would mostly buy more of the same leads.

Summary
You spent $467 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $17 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Greenway Landscaping — Enquiries" and it's running now. We…; email: MAIRO · “Greenway Landscaping — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $83 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth (PENDING) | none | sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth |
| 7 | One ad generates affordable leads; the other performs poorly. | $217 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead (PENDING) | none | sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth; email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $317 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth (EXPIRED); Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Greenway Landscaping — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $450 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead (EXPIRED); Test a new version of your best ad in "Greenway Landscaping — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $683 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Greenway Landscaping — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Creative #1 in Greenway Landscaping — Enquiries is wearing out. Open MAIR…; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $817 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Greenway Landscaping — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $983 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Leads from "Greenway Landscaping — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Greenway Landscaping — Enquiries have stopped arriving. Someth…; email: MAIRO · Leads from "Greenway Landscaping — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth</summary>

```json
{
  "noticed": "This week each lead cost $116.66 — the most one can cost without losing money is $21.60.",
  "whyItMatters": "A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.",
  "impact": "About $72.31 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per lead (7 days)",
      "value": "$116.66",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a lead can cost",
      "value": "$21.60",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$233.31",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-manual-c1",
      "platformCampaignId": "cmxozvjmd0008ge7dezs1zze9",
      "externalCampaignId": "simc_landscaping_B_manual",
      "campaignName": "Greenway Landscaping — Enquiries",
      "fromCents": 3333,
      "toCents": 2300
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $108.32. From Creative #1 it's $27.08.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$108.32",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$27.08",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-manual-c1",
      "externalAdId": "simc_landscaping_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $116.65. From Creative #1 it's $19.44.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$116.65",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$19.44",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-manual-c1",
      "externalAdId": "simc_landscaping_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Greenway Landscaping — Enquiries"</summary>

```json
{
  "noticed": "“Lawn care plans, landscape design” brought 6 leads at $19.44 each in the last 7 days. “Lawn care plans and more in Charlotte” brought 1 lead at $116.65 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Lawn care plans, landscape design”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$19.44"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$116.65"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$233.30"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-manual-c1",
      "basedOnCampaignAdId": "cmxozvjmc0006ge7d86320mbf",
      "basedOnLabel": "Creative #1",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Greenway Landscaping — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-b-manual-c1",
      "basedOnCampaignAdId": "cmxozvjmc0006ge7d86320mbf",
      "basedOnLabel": "Creative #1",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Greenway Landscaping — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Greenway Landscaping — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [ATTENTION] Creative #1 in "Greenway Landscaping — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Greenway Landscaping — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [OPPORTUNITY] Test a new version of your best ad in "Greenway Landscaping — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Lawn care plans, landscape design”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Greenway Landscaping — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Greenway Landscaping — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Greenway Landscaping — Enquiries” is approved and running”

```text
“Greenway Landscaping — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $33.33 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-landscaping-b-manual-c1

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

It spent $83.32 this week without a single lead; one lead is worth about $21.60 to you. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $43.33 — the most one can cost without losing money is $21.60. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Greenway Landscaping — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Greenway Landscaping — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $77.77 — the most one can cost without losing money is $21.60. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Leads from Greenway Landscaping — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Greenway Landscaping — Enquiries" have stopped arriving”

```text
Leads from "Greenway Landscaping — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 23331,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 161,
    "cpmCents": 1026,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $233 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $233 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmok002zge7dterr4u61",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmok002zge7dterr4u61",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-landscaping-b-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmoh002yge7d8v1jrz4z",
      "title": "Leads from \"Greenway Landscaping — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmoh002yge7d8v1jrz4z",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-landscaping-b-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Greenway Landscaping

Advertising spend                     $467
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $156

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $466.62  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $156
Most a lead can cost (break-even)     $22
Likely customers                      0.9
Likely revenue                        $162
Likely profit after advertising       -$402

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            7
You approved                          0
Problems MAIRO caught                 8
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $373
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising cost more than it brought back this month, so MAIRO suggests easing off while it works out what is not landing rather than spending more on it.

Summary
You spent $467 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant C: diagnostic — leads also as the aggregate offsite_conversion action; manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $17 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | none | none | sms: MAIRO: Meta approved "Greenway Landscaping — Enquiries" and it's running now. We…; email: MAIRO · “Greenway Landscaping — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $83 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth (PENDING) | none | sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth |
| 7 | One ad generates affordable leads; the other performs poorly. | $217 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead (PENDING) | none | sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth; email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $317 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth (EXPIRED); Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Greenway Landscaping — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $450 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead (EXPIRED); Test a new version of your best ad in "Greenway Landscaping — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $683 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Greenway Landscaping — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is …; email: MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Creative #1 in Greenway Landscaping — Enquiries is wearing out. Open MAIR… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $817 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #1 in "Greenway Landscaping — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $983 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Leads from "Greenway Landscaping — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Greenway Landscaping — Enquiries have stopped arriving. Someth…; email: MAIRO · Leads from "Greenway Landscaping — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth</summary>

```json
{
  "noticed": "This week each lead cost $116.66 — the most one can cost without losing money is $21.60.",
  "whyItMatters": "A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.",
  "impact": "About $72.31 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per lead (7 days)",
      "value": "$116.66",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a lead can cost",
      "value": "$21.60",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$233.31",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-c-manual-c1",
      "platformCampaignId": "cmxozvn1b0008ix7dh5o45607",
      "externalCampaignId": "simc_landscaping_C_manual",
      "campaignName": "Greenway Landscaping — Enquiries",
      "fromCents": 3333,
      "toCents": 2300
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Greenway Landscaping — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $108.32. From Creative #1 it's $27.08.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$108.32",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$27.08",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-c-manual-c1",
      "externalAdId": "simc_landscaping_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Greenway Landscaping — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $116.65. From Creative #1 it's $19.44.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$116.65",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$19.44",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-c-manual-c1",
      "externalAdId": "simc_landscaping_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Greenway Landscaping — Enquiries"</summary>

```json
{
  "noticed": "“Lawn care plans, landscape design” brought 6 leads at $19.44 each in the last 7 days. “Lawn care plans and more in Charlotte” brought 1 lead at $116.65 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Lawn care plans, landscape design”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$19.44"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$116.65"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$233.30"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-c-manual-c1",
      "basedOnCampaignAdId": "cmxozvn1a0006ix7ddzb26jlp",
      "basedOnLabel": "Creative #1",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Greenway Landscaping — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-landscaping-c-manual-c1",
      "basedOnCampaignAdId": "cmxozvn1a0006ix7ddzb26jlp",
      "basedOnLabel": "Creative #1",
      "campaignName": "Greenway Landscaping — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Greenway Landscaping — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Greenway Landscaping — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [ATTENTION] Creative #1 in "Greenway Landscaping — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Greenway Landscaping — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.
- [OPPORTUNITY] Test a new version of your best ad in "Greenway Landscaping — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Lawn care plans, landscape design”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Greenway Landscaping — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Greenway Landscaping — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Greenway Landscaping — Enquiries” is approved and running”

```text
“Greenway Landscaping — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $33.33 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-landscaping-c-manual-c1

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

It spent $83.32 this week without a single lead; one lead is worth about $21.60 to you. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $43.33 — the most one can cost without losing money is $21.60. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Greenway Landscaping — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Greenway Landscaping — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth”

```text
"Greenway Landscaping — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $77.77 — the most one can cost without losing money is $21.60. A lead is worth about $21.60 to you: 30% of leads become customers, and each customer leaves $72 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $33.33 to $23 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $21.60.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Greenway Landscaping — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: Leads from Greenway Landscaping — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Greenway Landscaping — Enquiries" have stopped arriving”

```text
Leads from "Greenway Landscaping — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Greenway Landscaping in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 23331,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 161,
    "cpmCents": 1026,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $233 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $233 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmoq002zix7dny748kkb",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmoq002zix7dny748kkb",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-landscaping-c-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmon002yix7dssx3q1l8",
      "title": "Leads from \"Greenway Landscaping — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmon002yix7dssx3q1l8",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-landscaping-c-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Greenway Landscaping

Advertising spend                     $467
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $156

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $466.62  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $156
Most a lead can cost (break-even)     $22
Likely customers                      0.9
Likely revenue                        $162
Likely profit after advertising       -$402

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            7
You approved                          0
Problems MAIRO caught                 8
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $373
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising cost more than it brought back this month, so MAIRO suggests easing off while it works out what is not landing rather than spending more on it.

Summary
You spent $467 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
---

## Harbor Realty Group (Real estate agency) — scenario `real-estate`

🟧 SIMULATED DATA: San Diego, California, 25 mi; $2000/month; goal LEADS; contact: Lead forms; average sale $9000; margin 70%.

### 1. Business understanding

**Questions MAIRO asks this business** (🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)): none — every fact it asks for was already given. It never asks for average sale value, margin, close rate, or what makes a lead qualified.

**Free AI ad plan** (/api/tools/ad-plan): source = `{"by":"templates","why":"failed"}` — the AI plan was unavailable, so the visitor gets MAIRO's template preview:

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) preview — plan:

```json
{
  "plan": {
    "channel": "Meta — Facebook and Instagram, in one campaign",
    "objective": "Leads — a short form inside the ad",
    "optimiseFor": "Leads",
    "destination": "A Meta lead form — people ask for a quote without leaving Facebook or Instagram",
    "audience": "Homeowners thinking of selling and first-time buyers, within a short drive of San Diego, California",
    "exampleBudget": "$66 a day",
    "budgetWhy": "From the monthly amount you gave, spread evenly. You can change it any time, and nothing is spent until you approve it.",
    "why": "Nearness decides who calls a local business, and Meta can show your ad only to people in your area."
  },
  "strategy": {
    "campaign": "One Leads campaign on Facebook and Instagram, optimised for leads.",
    "structure": [
      "One audience: Homeowners thinking of selling and first-time buyers, within a short drive of San Diego, California.",
      "Three ad versions — one per direction below — so the results show which opening works.",
      "People go to: A Meta lead form — people ask for a quote without leaving Facebook or Instagram."
    ],
    "placements": "Advantage+ placements: Meta shows the ad where it's likely to do best across Feeds, Stories and Reels on Facebook and Instagram.",
    "learning": "Meta needs about a week of delivery to learn who responds. MAIRO doesn't judge the ads before then."
  },
  "firstCampaign": {
    "name": "Harbor Realty Group — leads test",
    "objective": "Leads — a short form inside the ad",
    "budget": "$66 a day (about $2,000 a month, as you said)",
    "length": "Two weeks before judging the ads",
    "judgedOn": "What each lead costs"
  },
  "allocation": {
    "daily": 66,
    "monthly": 2000,
    "fromOwner": true,
    "parts": [
      {
        "label": "First test",
        "share": 100,
        "when": "Weeks 1–2",
        "why": "All of it to one campaign and one audience, so Meta learns quickly which of the three ads brings leads. Meta divides it between the ads by results."
      },
      {
        "label": "After the test",
        "share": 0,
        "when": "From week 3",
        "why": "MAIRO looks at what the test showed and may recommend moving part of the budget — to the best ad, or to people who already visited. Every change waits for your approval."
      }
    ]
  },
  "tracking": {
    "events": [
      {
        "name": "Lead",
        "required": true,
        "when": "After an enquiry form has been accepted — on the thank-you page or the form's success message."
      }
    ],
    "status": "A lead form inside the ad reports each lead to Meta by itself, so the first campaign doesn't need a pixel. One on your website still helps later."
  },
  "reasons": [
    {
      "title": "Why this objective",
      "text": "You need people to get in touch, so the campaign is judged on enquiries rather than clicks or likes."
    },
    {
      "title": "Why this audience",
      "text": "People near you are the ones who can become customers, so the ad is shown only within your area."
    },
    {
      "title": "Why this budget",
      "text": "It's the amount you gave. Spread over one campaign, $66 a day is enough for Meta to start learning without splitting it too thin."
    },
    {
      "title": "Why these ads",
      "text": "Each one is written from facts you confirmed, so nothing in it is invented. MAIRO suggests testing “The problem” first. Names the problem in the customer's words, so the people who have it recognise themselves."
    }
  ],
  "assumed": []
}
```
**Strategy after sign-up** — 🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) (`generateStrategy` → plainStrategy):

```json
{
  "v": 1,
  "summary": "A first Facebook and Instagram campaign for Harbor Realty Group, aimed at more leads and enquiries. It starts with one clear message about Helping families buy and sell homes in San Diego; free home valuations, learns who responds, and grows from there.",
  "goal": "LEADS",
  "goalWhy": "The goal you chose at setup.",
  "platforms": [
    "FACEBOOK",
    "INSTAGRAM"
  ],
  "platformsWhy": "Facebook and Instagram together, so Meta can show each ad where it costs least.",
  "dailyBudget": 67,
  "budgetWhy": "$67/day gives room to test two new-customer audiences against each other and still run reminder ads. A lead is worth about $315 to you — a $9,000 job leaves $6,300 before ads, and about 5% of enquiries become customers. MAIRO keeps the cost per lead under that; at $67 a day the campaign needs about 0.2 leads a day to pay for itself.",
  "audience": {
    "summary": "Homeowners thinking of selling and first-time buyers. Housing ads can't be targeted by age or gender (Meta's rules), so they reach all adults in your area and Meta finds who responds.",
    "location": "San Diego, California",
    "ageMin": 18,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: a quick form inside the ad.",
  "product": "Helping families buy and sell homes in San Diego; free home valuations",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "Free home valuation",
  "offerWhy": "The offer you mentioned at setup.",
  "creativeStrategy": "Lead with something useful to a homeowner or buyer — what a home in their area is worth, a listing, local market facts you can stand behind — and make the next step a short form. Describe homes and areas, never the people who should live there. Meta requires property ads to run in its Housing special ad category: no targeting by age, gender or postcode, a location radius of at least 15 miles, and no wording about who is or isn't welcome. MAIRO sets this for you.",
  "concepts": [
    {
      "title": "Free home valuation",
      "description": "A clean image of a local street and one line inviting owners to find out what their home is worth.",
      "format": "image"
    },
    {
      "title": "Just listed",
      "description": "A carousel of a current listing: front, kitchen, garden, price.",
      "format": "carousel"
    },
    {
      "title": "Meet your agent",
      "description": "A short video of your agent introducing Harbor Realty Group and the area you cover.",
      "format": "video"
    }
  ],
  "hooks": [
    "Free home valuation.",
    "Harbor Realty Group: helping families buy and sell homes in San Diego.",
    "Thinking of buying or selling? Start with a conversation."
  ],
  "retargeting": "About 20% of the budget shows reminder ads to people who visited your website or engaged with you on Facebook or Instagram in the last 30 days, leading with Free home valuation.",
  "website": [
    "General advice (MAIRO hasn't read your site yet): make sure the page the ad opens says the same thing as the ad.",
    "Put one clear button near the top — Buy, Book or Call.",
    "Check the page loads quickly on a phone; most people will see your ads there."
  ],
  "split": [
    {
      "label": "New customers",
      "percent": 80,
      "why": "$53.60/day to reach people who don't know you yet. Facebook and Instagram share it automatically — Meta shows each ad where it costs least."
    },
    {
      "label": "Retargeting",
      "percent": 20,
      "why": "$13.40/day for reminder ads to people who visited or engaged."
    }
  ],
  "structure": [
    {
      "level": "Campaign",
      "name": "More leads and enquiries — Helping families buy and sell homes in San Diego; free home valuations",
      "detail": "$67/day on Facebook + Instagram"
    },
    {
      "level": "Ad set",
      "name": "New customers — interests",
      "detail": "San Diego, California, ages 25–65+; interests: from your plan"
    },
    {
      "level": "Ad set",
      "name": "New customers — broad",
      "detail": "San Diego, California, ages 25–65+; Meta finds the people most likely to respond"
    },
    {
      "level": "Ad set",
      "name": "Retargeting",
      "detail": "People who visited or engaged in the last 30 days"
    },
    {
      "level": "Ads",
      "name": "3 ads in each ad set",
      "detail": "One per creative concept, so Meta can favour the one that works"
    }
  ]
}
```
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"services":["Home buying","Home selling","Home valuations"],"contactMethods":["Lead forms"]}`

<details><summary>Exact request MAIRO sent to `claude-opus-5-5` (record-only)</summary>

```text
SYSTEM:
You are MAIRO's advertising strategist. You write a free, first Facebook and Instagram advertising plan for a small business, from the facts given.

Hard rules:
- Use ONLY the facts provided. Never invent prices, discounts, offers, deadlines, reviews, ratings, customer counts, awards, years in business, guarantees, certifications, locations or products.
- No forecasts: never say how many sales, leads, visits or people an ad or budget will bring, and never promise a return.
- Where a fact is missing, write around it — don't fill it in. You may suggest who is likely to buy, but say it plainly as a suggestion.
- Never imply you know personal things about the reader ("Are you struggling with…"). No fake urgency or scarcity. No superlatives you can't prove (best, #1, cheapest). No ALL CAPS. At most one exclamation mark per ad. No hashtags or emoji.
- Write for this business's goal. A sale, an enquiry, a booking, a website visit and brand awareness need different ads.
- Three concepts, each a genuinely different angle (for example: the offer, the problem it solves, who it's for, proof, how it works) — only angles the facts support.
- Headline: under 40 characters if you can, never over 60. Ad text: one to three short sentences, under 300 characters, the point first. Button: exactly one of Shop now, Get a quote, Book now, Learn more, Contact us, Order now, Sign up. Format: exactly one of Single image, Short video, Carousel, Reels video.
- Visual direction: what the picture or video should show, using the business's own photos or video. Describe it; never claim a picture exists.
- Every "why" is one short sentence a business owner would understand.

USER:
The business's goal: Generate more leads.
What they plan to spend on Meta ads: about $2,000 a month. (Don't put this figure in any ad.)
Kind of business: Property and lettings.

The facts — the only things the plan and the ads may state:
Business name: Harbor Realty Group (they told MAIRO)
What you offer: Helping families buy and sell homes in San Diego; free home valuations (they told MAIRO)
Who it's for: Homeowners thinking of selling and first-time buyers (they told MAIRO)
Where you work or sell: San Diego, California (they told MAIRO)
A current offer: Free home valuation (they told MAIRO)
The problem you solve: Not knowing what their home is worth (they told MAIRO)

Write the plan: what makes it appealing, who's likely to buy, what the ads should say, three ad concepts and which to test first.
```
</details>

<details><summary>Exact request MAIRO sent to `claude-sonnet-5` (record-only)</summary>

```text
SYSTEM:
You are MAIRO's advertising strategist. You write a first Meta (Facebook + Instagram) advertising plan for a small business owner who has never run ads.

Rules:
- MAIRO only runs Facebook and Instagram. Never mention TikTok, Google or other networks.
- Be realistic for the budget. Never promise results or quote expected numbers of sales, leads or ROAS.
- Only use facts the business gave or the website showed. Never invent prices, discounts, awards, reviews or claims.
- An offer must come from the business's own words or website; if there is none, return an empty offer and say in offerWhy that the ads lead with the product.
- Website recommendations must be specific to what is known. If the website wasn't read, give practical landing-page basics and say they are general.
- The campaign type must fit the goal.
- Plain English. No jargon like CPM, CTR or ROAS in anything the owner reads.

USER:
Business: Harbor Realty Group
Industry: Real estate agency
Industry guidance (MAIRO): Housing ads can't be targeted by age or gender (Meta's rules), so they reach all adults in your area and Meta finds who responds. Lead with something useful to a homeowner or buyer — what a home in their area is worth, a listing, local market facts you can stand behind — and make the next step a short form. Describe homes and areas, never the people who should live there. Meta policy: Meta requires property ads to run in its Housing special ad category: no targeting by age, gender or postcode, a location radius of at least 15 miles, and no wording about who is or isn't welcome. MAIRO sets this for you.
Goal chosen at setup: LEADS
How customers respond: LEAD_FORM
Budget: about $67/day ($2,000/month)
Website: https://harborrealty.example
What they want to advertise: Helping families buy and sell homes in San Diego; free home valuations
Current offer: Free home valuation
Where their customers are: San Diego, California
Who they want to reach: Homeowners thinking of selling and first-time buyers
Brand voice: not given
Competitors: none given
Notes: none
Purchase tracking (Meta Pixel) set up: no
The owner's economics (calculated by MAIRO, use as given): A lead is worth about $315 to you — a $9,000 job leaves $6,300 before ads, and about 5% of enquiries become customers. MAIRO keeps the cost per lead under that; at $67 a day the campaign needs about 0.2 leads a day to pay for itself.
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (LEADS).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: Special category rules applied; recommendation: There's no approved picture yet

Special ad category chosen: `HOUSING` (expected for this industry: `HOUSING`). Niche MAIRO classifies it as: `real_estate` (Property and lettings).

<details><summary>Form posted to createCampaignAction (planFormEntries)</summary>

```json
{
  "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
  "objective": "LEADS",
  "dailyBudget": "67.00",
  "budgetType": "DAILY",
  "platforms": "META",
  "destinationType": "LEAD_FORM",
  "messageChannel": "MESSENGER",
  "formAuthor": "MAIRO",
  "leadFormDelivery": "META_NATIVE",
  "geoKey": "2421836",
  "geoLabel": "San Diego, California",
  "geoRadius": "25",
  "ageMin": "18",
  "ageMax": "65",
  "genders": "0",
  "specialAdCategory": "HOUSING",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "OFFER",
  "offering": "Helping families buy and sell homes in San Diego; free home valuations. Offer: Free home valuation",
  "targetAudience": "Homeowners thinking of selling and first-time buyers. Housing ads can't be targeted by age or gender (Meta's rules), so they reach all adults in your area and Meta finds who responds."
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /eval-page/leadgen_forms`

```json
{
  "name": "Harbor Realty Group enquiries",
  "privacy_policy": {
    "url": "http://localhost:3200/privacy",
    "link_text": "Privacy policy"
  },
  "questions": [
    {
      "type": "FULL_NAME"
    },
    {
      "type": "PHONE"
    },
    {
      "type": "CUSTOM",
      "key": "intent",
      "label": "Are you buying or selling?",
      "options": [
        {
          "key": "Buying",
          "value": "Buying"
        },
        {
          "key": "Selling",
          "value": "Selling"
        },
        {
          "key": "Renting out",
          "value": "Renting out"
        },
        {
          "key": "Looking to rent",
          "value": "Looking to rent"
        }
      ]
    },
    {
      "type": "CUSTOM",
      "key": "area",
      "label": "Which area?"
    },
    {
      "type": "CUSTOM",
      "key": "timing",
      "label": "When are you looking to move?",
      "options": [
        {
          "key": "Within a month",
          "value": "Within a month"
        },
        {
          "key": "Two to three months",
          "value": "Two to three months"
        },
        {
          "key": "Six months or so",
          "value": "Six months or so"
        },
        {
          "key": "Just looking",
          "value": "Just looking"
        }
      ]
    }
  ],
  "context_card": {
    "title": "Speak to Harbor Realty Group",
    "content": [
      "Tell us what you're looking for and we'll get straight back."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we'll be in touch today.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
  "objective": "OUTCOME_LEADS",
  "status": "PAUSED",
  "special_ad_categories": [
    "HOUSING"
  ],
  "special_ad_category_country": [
    "US"
  ],
  "daily_budget": 6700,
  "bid_strategy": "LOWEST_COST_WITHOUT_CAP"
}
```
- `POST /act_eval/adsets`

```json
{
  "access_token": "[redacted]",
  "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December — audience",
  "campaign_id": "sim_cmp_889303020",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "LEAD_GENERATION",
  "status": "PAUSED",
  "destination_type": "ON_AD",
  "promoted_object": {
    "page_id": "eval-page"
  },
  "targeting": {
    "geo_locations": {
      "cities": [
        {
          "key": "2421836",
          "radius": 25,
          "distance_unit": "mile"
        }
      ]
    },
    "age_min": 18,
    "age_max": 65,
    "targeting_automation": {
      "advantage_audience": 0
    }
  }
}
```
- `POST /act_eval/adimages`

```json
{
  "access_token": "[redacted]",
  "bytes": "iVBORw0KGgoAAAANSUhEUgAABAAAAAYACAIAAABn4K39AAAACXBIWXMAAAABAAAAAQBPJcTWAAAQAElEQVR4nOzXQQ0AIBDAsJOBCQTh3wgu4LEmFbDvZp8FAABEzPcCAADgGQMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACA/biVtgAADttJREFUEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAAIQYAAAACDEAAAAQYgAAACDEAAAAQIgBAACAEAMAAAAhBgAAAEIMAAAAhBgAAAAIMQAAABBiAAAAIMQAAABAiAEAAIAQAwAAACEGAAAAQgwAAACEGAAAAAgxAAAAEGIAAAAgxAAAAECIAQAAgBADAAAAIQYAAABCDAAAwG2/DkgAAAAABP1/3ZAETwgjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAgAAACMCAAAAIwIAAAAjAaeB3jH7Coc2AAAAAElFTkSuQmCC",
  "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December"
}
```
- `POST /act_eval/adcreatives`

```json
{
  "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
  "object_story_spec": {
    "page_id": "eval-page",
    "link_data": {
      "image_hash": "hash890332022",
      "link": "https://www.facebook.com/eval-page",
      "message": "Not knowing what their home is worth? Helping families buy and sell homes in San Diego, California. Free home valuation. Tell us what you're looking for.",
      "name": "Helping families buy and sell homes",
      "call_to_action": {
        "type": "SIGN_UP",
        "value": {
          "lead_gen_form_id": "sim_form_889285019"
        }
      }
    }
  },
  "degrees_of_freedom_spec": {
    "creative_features_spec": {
      "image_touchups": {
        "enroll_status": "OPT_OUT"
      },
      "image_brightness_and_contrast": {
        "enroll_status": "OPT_OUT"
      },
      "image_templates": {
        "enroll_status": "OPT_OUT"
      },
      "video_auto_crop": {
        "enroll_status": "OPT_OUT"
      },
      "text_optimizations": {
        "enroll_status": "OPT_OUT"
      },
      "enhance_cta": {
        "enroll_status": "OPT_OUT"
      },
      "inline_comment": {
        "enroll_status": "OPT_OUT"
      }
    }
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/ads`

```json
{
  "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
  "adset_id": "sim_set_889314021",
  "creative": {
    "creative_id": "sim_cre_890336023"
  },
  "status": "PAUSED",
  "access_token": "[redacted]"
}
```
After launch (MAIRO's lead form + finishHalfBuilt): _Lead form: written by MAIRO from its industry template (ensureLeadForm) and sent with pushFormToMeta._ _SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("The problem"). Real pictures need the image model, unavailable here._ _EVAL NOTE: the hosted form link was switched from the local http://localhost address to the production https://www.mairo.io address MAIRO uses live._

Campaign state afterwards:

```json
[
  {
    "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
    "objective": "LEADS",
    "status": "PENDING_REVIEW",
    "destinationType": "LEAD_FORM",
    "platform": [
      {
        "status": "PENDING_REVIEW",
        "externalCampaignId": "sim_cmp_889303020",
        "externalAdGroupId": "sim_set_889314021",
        "externalAdId": "sim_ad_890337024",
        "lastError": null,
        "dailyBudgetCents": 6700
      }
    ]
  }
]
```
🟪 PROJECTED by MAIRO's real payload functions (not sent):

```json
{
  "adSet": {
    "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
    "campaign_id": "sim_cmp_889303020",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "LINK_CLICKS",
    "status": "PAUSED",
    "targeting": {
      "geo_locations": {
        "cities": [
          {
            "key": "2421836",
            "radius": 25,
            "distance_unit": "mile"
          }
        ]
      },
      "age_min": 18,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/66dea31a9a76\",\"message\":\"Not knowing what their home is worth? Helping families buy and sell homes in San Diego, California.\\n\\nFree home valuation. Tell us what you're looking for.\",\"name\":\"Helping families buy and sell homes\",\"call_to_action\":{\"type\":\"CONTACT_US\",\"value\":{\"link\":\"https://www.mairo.io/f/66dea31a9a76\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
MAIRO's lead form (template):

```json
{
  "name": "Harbor Realty Group enquiries",
  "headline": "Speak to Harbor Realty Group",
  "description": "Tell us what you're looking for and we'll get straight back.",
  "thankYou": "Thanks — we'll be in touch today.",
  "fields": [
    {
      "key": "name",
      "type": "FULL_NAME",
      "label": "Your name",
      "required": true
    },
    {
      "key": "phone",
      "type": "PHONE",
      "label": "Phone",
      "required": true
    },
    {
      "key": "intent",
      "type": "CHOICE",
      "label": "Are you buying or selling?",
      "required": true,
      "options": [
        "Buying",
        "Selling",
        "Renting out",
        "Looking to rent"
      ]
    },
    {
      "key": "area",
      "type": "SHORT_TEXT",
      "label": "Which area?",
      "required": true
    },
    {
      "key": "timing",
      "type": "CHOICE",
      "label": "When are you looking to move?",
      "required": true,
      "options": [
        "Within a month",
        "Two to three months",
        "Six months or so",
        "Just looking"
      ]
    }
  ]
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | Not knowing what their home is worth? Helping families buy and sell homes in San Diego, California. | Free home valuation. Tell us what you're looking for. | Helping families buy and sell homes | Contact us (CONTACT_US) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | The offer | Free home valuation — helping families buy and sell homes in San Diego, California. | For homeowners thinking of selling and first-time buyers. Tell us what you're looking for. | Free home valuation | Contact us (CONTACT_US) | Picture with the offer on it | Puts your real offer first. Strong when the offer is the reason to act now. |
| 3 | How it works | What to expect from helping families buy and sell homes — in plain words. | Free home valuation. Tell us what you're looking for. | What to expect, step by step | Contact us (CONTACT_US) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

Facts MAIRO says would unlock more directions: What makes you different → an ad that opens with what makes you different; What customers want → an ad that shows the result customers want

Image prompts MAIRO would send to the image model (image generation not available here — **no images generated**):

1. An advertising photograph for: Helping families buy and sell homes in San Diego; free home valuations. Show the everyday situation where someone needs this, shown honestly, before it's solved. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
2. An advertising photograph for: Helping families buy and sell homes in San Diego; free home valuations. Show the product or service itself, clean and well lit, with space to read an offer beside it. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
3. An advertising photograph for: Helping families buy and sell homes in San Diego; free home valuations. Show the product or service clearly. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.

AI ad copy (writeAdCopyOptions): NOT EXECUTED — MAIRO evaluation: no Anthropic API key in this environment, so this request was recorded and not sent.. The customer would see: “MAIRO couldn't write the ad text just now. Try again, or write your own below.”

### 4. Money (MAIRO's own calculator, lib/calc/economics.serviceEconomics)

| Lead → customer | Profit per job | Break-even cost per lead | Leads per job |
|---|---|---|---|
| 2% | $6,300.00 | $126.00 | 50 |
| 4% | $6,300.00 | $252.00 | 25 |
| 8% | $6,300.00 | $504.00 | 12.5 |

These figures exist only on MAIRO's public calculator page; the strategy, review and optimizer never compute or use them (see assessment).

### 5. Thirty simulated days through MAIRO's daily review

#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); autopilot) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $33 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Harbor Realty Group — Enquiries" and it's running now. We'…; email: MAIRO · “Harbor Realty Group — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $167 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $433 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead (APPLIED) | POST /simc_real_estate_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead; email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $633 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead (APPLIED); Test a new version of your best ad in "Harbor Realty Group — Enquiries" (PENDING) | POST /simc_real_estate_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $900 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Test a new version of your best ad in "Harbor Realty Group — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1367 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Harbor Realty Group — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Creative #1 in Harbor Realty Group — Enquiries is wearing out. Open MAIRO… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1633 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Harbor Realty Group — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $1967 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Leads from "Harbor Realty Group — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Harbor Realty Group — Enquiries have stopped arriving. Somethi…; email: MAIRO · Leads from "Harbor Realty Group — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $216.68. From Creative #1 it's $54.17.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$216.68",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$54.17",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-autopilot-c1",
      "externalAdId": "simc_real_estate_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Harbor Realty Group — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $233.35. From Creative #1 it's $38.89.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$233.35",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$38.89",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-autopilot-c1",
      "externalAdId": "simc_real_estate_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Harbor Realty Group — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Harbor Realty Group — Enquiries"</summary>

```json
{
  "noticed": "“Helping families buy and sell homes” brought 6 leads at $38.89 each in the last 7 days. “Free home valuation” brought 1 lead at $233.35 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Helping families buy and sell homes”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$38.89"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$233.35"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$466.70"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxozvz0x0007rk7d8raefaf5",
      "basedOnLabel": "Creative #1",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Harbor Realty Group — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxozvz0x0007rk7d8raefaf5",
      "basedOnLabel": "Creative #1",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Harbor Realty Group — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Harbor Realty Group — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [ATTENTION] Creative #1 in "Harbor Realty Group — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Harbor Realty Group — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Helping families buy and sell homes”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Harbor Realty Group — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Harbor Realty Group — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets — MAIRO has a decision ready to switch it off.
- [ATTENTION] Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [INFO] "Harbor Realty Group — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Harbor Realty Group — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Harbor Realty Group — Enquiries” is approved and running”

```text
“Harbor Realty Group — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $66.67 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-real-estate-b-autopilot-c1

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead”

```text
MAIRO made a change: Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Harbor Realty Group — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead”

```text
MAIRO made a change: Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Harbor Realty Group — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: Leads from Harbor Realty Group — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Harbor Realty Group — Enquiries" have stopped arriving”

```text
Leads from "Harbor Realty Group — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 46669,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 322,
    "cpmCents": 2051,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $467 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $467 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmom0039rk7d62snqusi",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmom0039rk7d62snqusi",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-real-estate-b-autopilot-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmok0038rk7dmpbc4fmq",
      "title": "Leads from \"Harbor Realty Group — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmok0038rk7dmpbc4fmq",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-real-estate-b-autopilot-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Harbor Realty Group

Advertising spend                     $933
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $311

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $933.38  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $311
Most a lead can cost (break-even)     $315
Likely customers                      0.2
Likely revenue                        $1,350
Likely profit after advertising       $12

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            5
You approved                          0
Problems MAIRO caught                 8
Campaigns created on Meta             0
Experiments run                       2
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $933
Your Performance Coach is looking into lead quality ("most leads aren't turning out to be good ones"), so MAIRO suggests holding the budget steady until that's understood — more budget would mostly buy more of the same leads.

Summary
You spent $933 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $33 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Harbor Realty Group — Enquiries" and it's running now. We'…; email: MAIRO · “Harbor Realty Group — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $167 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $433 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead (PENDING) | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $633 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Harbor Realty Group — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $900 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead (PENDING); Test a new version of your best ad in "Harbor Realty Group — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1367 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead (EXPIRED); Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Harbor Realty Group — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Creative #1 in Harbor Realty Group — Enquiries is wearing out. Open MAIRO… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1633 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Harbor Realty Group — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $1967 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Leads from "Harbor Realty Group — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Harbor Realty Group — Enquiries have stopped arriving. Somethi…; email: MAIRO · Leads from "Harbor Realty Group — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $216.68. From Creative #1 it's $54.17.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$216.68",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$54.17",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-manual-c1",
      "externalAdId": "simc_real_estate_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $233.35. From Creative #1 it's $38.89.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$233.35",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$38.89",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-manual-c1",
      "externalAdId": "simc_real_estate_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Harbor Realty Group — Enquiries"</summary>

```json
{
  "noticed": "“Helping families buy and sell homes” brought 6 leads at $38.89 each in the last 7 days. “Free home valuation” brought 1 lead at $233.35 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Helping families buy and sell homes”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$38.89"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$233.35"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$466.70"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-manual-c1",
      "basedOnCampaignAdId": "cmxozvxdm0006qb7d19feoay8",
      "basedOnLabel": "Creative #1",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead</summary>

```json
{
  "noticed": "Creative #2 has spent $233.35 this week and brought in no leads, while Creative #1 brought in 4.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$233.35",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "0"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$58.34",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-manual-c1",
      "externalAdId": "simc_real_estate_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Harbor Realty Group — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-b-manual-c1",
      "basedOnCampaignAdId": "cmxozvxdm0006qb7d19feoay8",
      "basedOnLabel": "Creative #1",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Harbor Realty Group — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Harbor Realty Group — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [ATTENTION] Creative #1 in "Harbor Realty Group — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Harbor Realty Group — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Helping families buy and sell homes”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Harbor Realty Group — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Harbor Realty Group — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets — MAIRO has a decision ready to switch it off.
- [ATTENTION] Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [INFO] "Harbor Realty Group — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Harbor Realty Group — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Harbor Realty Group — Enquiries” is approved and running”

```text
“Harbor Realty Group — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $66.67 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-real-estate-b-manual-c1

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Harbor Realty Group — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Harbor Realty Group — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: Leads from Harbor Realty Group — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Harbor Realty Group — Enquiries" have stopped arriving”

```text
Leads from "Harbor Realty Group — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 46669,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 322,
    "cpmCents": 2051,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $467 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $467 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmoj002lqb7d6gh2x5ry",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmoj002lqb7d6gh2x5ry",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-real-estate-b-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmoh002kqb7dq18h8yzb",
      "title": "Leads from \"Harbor Realty Group — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmoh002kqb7dq18h8yzb",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-real-estate-b-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Harbor Realty Group

Advertising spend                     $933
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $311

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $933.38  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $311
Most a lead can cost (break-even)     $315
Likely customers                      0.2
Likely revenue                        $1,350
Likely profit after advertising       $12

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            5
You approved                          0
Problems MAIRO caught                 5
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $933
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising roughly paid for itself. MAIRO suggests holding the budget steady and letting it improve what is running before adding money to it.

Summary
You spent $933 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant C: diagnostic — leads also as the aggregate offsite_conversion action; manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $33 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | none | none | sms: MAIRO: Meta approved "Harbor Realty Group — Enquiries" and it's running now. We'…; email: MAIRO · “Harbor Realty Group — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $167 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $433 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead (PENDING) | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $633 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Harbor Realty Group — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $900 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead (PENDING); Test a new version of your best ad in "Harbor Realty Group — Enquiries" (EXPIRED); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1367 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead (EXPIRED); Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Harbor Realty Group — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Creative #1 in Harbor Realty Group — Enquiries is wearing out. Open MAIRO… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1633 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Creative #1 in "Harbor Realty Group — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $1967 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["offsite_conversion","offsite_conversion.fb_pixel_lead","lead"] | Leads from "Harbor Realty Group — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Leads from Harbor Realty Group — Enquiries have stopped arriving. Somethi…; email: MAIRO · Leads from "Harbor Realty Group — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $216.68. From Creative #1 it's $54.17.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$216.68",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$54.17",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-c-manual-c1",
      "externalAdId": "simc_real_estate_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Harbor Realty Group — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $233.35. From Creative #1 it's $38.89.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$233.35",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "1"
    },
    {
      "label": "Creative #1 leads",
      "value": "6"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$38.89",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-c-manual-c1",
      "externalAdId": "simc_real_estate_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Harbor Realty Group — Enquiries"</summary>

```json
{
  "noticed": "“Helping families buy and sell homes” brought 6 leads at $38.89 each in the last 7 days. “Free home valuation” brought 1 lead at $233.35 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Helping families buy and sell homes”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
  "impact": "No change to what you spend: the new version shares the campaign's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #1: leads this week",
      "value": "6"
    },
    {
      "label": "Creative #1: cost per lead",
      "value": "$38.89"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$233.35"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$466.70"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-c-manual-c1",
      "basedOnCampaignAdId": "cmxozw0uf0006ss7dwf3jjeav",
      "basedOnLabel": "Creative #1",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead</summary>

```json
{
  "noticed": "Creative #2 has spent $233.35 this week and brought in no leads, while Creative #1 brought in 4.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$233.35",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 leads",
      "value": "0"
    },
    {
      "label": "Creative #1 leads",
      "value": "4"
    },
    {
      "label": "Cost per lead, Creative #1",
      "value": "$58.34",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-c-manual-c1",
      "externalAdId": "simc_real_estate_C_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Most of your recent leads weren't a fit</summary>

```json
{
  "noticed": "You marked 6 of your last 9 leads as not a fit or spam.",
  "whyItMatters": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
  "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
  "impact": "Fewer, better leads for the same budget, and a cost per good lead you can trust.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Leads you marked",
      "value": "9"
    },
    {
      "label": "Not a fit or spam",
      "value": "6"
    },
    {
      "label": "Good, booked or won",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Edit your form's questions",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Harbor Realty Group — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "HIGH",
  "evidence": [
    {
      "label": "Clicks per 100 people, last 3 days",
      "value": "0.65",
      "advancedLabel": "CTR (3d)"
    },
    {
      "label": "Clicks per 100 people, the 4 days before",
      "value": "1.32",
      "advancedLabel": "CTR (prior 4d)"
    },
    {
      "label": "Times each person saw it, this week",
      "value": "3.6",
      "advancedLabel": "Frequency (7d)"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-real-estate-c-manual-c1",
      "basedOnCampaignAdId": "cmxozw0uf0006ss7dwf3jjeav",
      "basedOnLabel": "Creative #1",
      "campaignName": "Harbor Realty Group — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Leads from "Harbor Realty Group — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
  "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Leads, last 7 days",
      "value": "0"
    },
    {
      "label": "Leads expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Check your form and leads",
      "href": "/dashboard/leads"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Leads from "Harbor Realty Group — Enquiries" have stopped arriving — Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [ATTENTION] Creative #1 in "Harbor Realty Group — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [OPPORTUNITY] Test a new version of your best ad in "Harbor Realty Group — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Helping families buy and sell homes”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Harbor Realty Group — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Harbor Realty Group — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets — MAIRO has a decision ready to switch it off.
- [ATTENTION] Creative #2 in "Harbor Realty Group — Enquiries" has spent $233.35 without a lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Harbor Realty Group — Enquiries" costs 4× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [INFO] "Harbor Realty Group — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Harbor Realty Group — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Harbor Realty Group — Enquiries” is approved and running”

```text
“Harbor Realty Group — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $66.67 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-real-estate-c-manual-c1

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Harbor Realty Group — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Most of your recent leads weren't a fit”

```text
Most of your recent leads weren't a fit

You marked 6 of your last 9 leads as not a fit or spam. A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind. Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Harbor Realty Group — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: Leads from Harbor Realty Group — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Leads from "Harbor Realty Group — Enquiries" have stopped arriving”

```text
Leads from "Harbor Realty Group — Enquiries" have stopped arriving

145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys. Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Harbor Realty Group in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "lead",
  "glance": {
    "spendCents": 46669,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "lead",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 322,
    "cpmCents": 2051,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $467 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "advanced": "This was a tougher week for your campaigns. You spent $467 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: most of your recent leads weren't a fit.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmoq002lss7dggznunhr",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmoq002lss7dggznunhr",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-real-estate-c-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "decision:cmxotvmoo002kss7di4y9awi9",
      "title": "Leads from \"Harbor Realty Group — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no lead was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 leads on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When clicks carry on and leads stop at once, something is usually broken — the form, the page, or the connection that reports leads — and the budget is being spent without being able to see what it buys.",
      "recommendation": "Fill in your form yourself from the ad link now. If it works, check Tracking for the connection to Meta. MAIRO won't raise spend on this campaign until leads show again.",
      "decisionId": "cmxotvmoo002kss7di4y9awi9",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-real-estate-c-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Harbor Realty Group

Advertising spend                     $933
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $311

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $933.38  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $311
Most a lead can cost (break-even)     $315
Likely customers                      0.2
Likely revenue                        $1,350
Likely profit after advertising       $12

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            5
You approved                          0
Problems MAIRO caught                 5
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $933
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising roughly paid for itself. MAIRO suggests holding the budget steady and letting it improve what is running before adding money to it.

Summary
You spent $933 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
---

## Does MAIRO adapt by industry?

| Business | Strategy source | Campaign type | Objective sent to Meta | Ad set optimises for (projected) | Destination | Special ad category | Lead-form questions | Ad angles | Review |
|---|---|---|---|---|---|---|---|---|---|
| Miami Junk Removal | fallback | LEAD_FORM | OUTCOME_LEADS | LINK_CLICKS | LEAD_FORM | none | Your name, Phone, What needs doing?, How soon?, Postcode | The problem, Local, How it works | IMPROVEMENTS |
| Summit Roofing Co | fallback | LEAD_FORM | OUTCOME_LEADS | LINK_CLICKS | LEAD_FORM | none | Your name, Phone, What needs doing?, How soon?, Postcode | The problem, The offer, How it works | IMPROVEMENTS |
| Greenway Landscaping | fallback | LEAD_FORM | OUTCOME_LEADS | LINK_CLICKS | LEAD_FORM | none | Your name, Phone, What needs doing?, How soon?, Postcode | The problem, Local, How it works | IMPROVEMENTS |
| Harbor Realty Group | fallback | LEAD_FORM | OUTCOME_LEADS | LINK_CLICKS | LEAD_FORM | HOUSING (needs HOUSING) | Your name, Phone, Are you buying or selling?, Which area?, When are you looking to move? | The problem, The offer, How it works | IMPROVEMENTS |

## Raw outputs

Everything above is quoted from the JSON files in `evals/runs/instant-forms-2026-12-15/` (one folder per scenario: 01 free plan, 02 strategy, 03 campaign plan, 04 creatives, 05 money, 06 build, 07 after launch, sim/08 thirty days). Screenshots of each review and launch screen are beside them.
