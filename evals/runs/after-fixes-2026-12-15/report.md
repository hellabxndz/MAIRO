# MAIRO intelligence evaluation — founder's report

Run `after-fixes-2026-12-15` · code `c87aa19f53` (+ uncommitted changes) · Meta Graph API v25.0 · started 2026-12-15T16:18:51Z

**AI models MAIRO is configured with:** `claude-sonnet-5` (agentModel), `claude-opus-5-5` (planModel).

**AI mode: NOT EXECUTED.** No Anthropic API key was available to this evaluation. Every AI step ran MAIRO's real code; its exact request to the model was recorded and answered "not available", so the output shown is MAIRO's own production fallback (what a customer sees when the AI is down). No AI output in this report is invented. Re-run with `ANTHROPIC_API_KEY` set to grade the AI itself.

Legend:

- 🟦 REAL AI OUTPUT
- 🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)
- 🟧 SIMULATED DATA
- 🟪 PROJECTED by MAIRO's real payload functions (not sent)
- ⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta)

Nothing in this evaluation reached Meta, spent money, published an ad, or messaged a real person. Businesses and performance are simulated; the database is local.

## Re-test after fixing the top two bugs

Same scenarios, same simulated data and the same harness as `evals/runs/baseline-2026-12-15` (graded there: **32/100**). Only MAIRO's code changed. Still no AI key, so AI steps are again MAIRO's fallback.

### What was fixed

1. **Hosted lead-form campaigns now get their ad set and ad.** `src/lib/campaigns/launch.ts` passed the form's address as `url`; `resolveDestination` reads a hosted form from `formUrl`. Now it passes `formUrl` (still tagged with the campaign, `?c=<campaign id>`).
2. **The daily review can see leads.** `resultsFor("LEADS")` (`src/lib/protection/rules.ts`) read Meta's `conversions` only. It now uses Meta's lead count first (`lead`, `onsite_conversion.lead_grouped`, `offsite_conversion.fb_pixel_lead`), then the leads MAIRO's own hosted form received (new campaign-level `formLeads`, filled by `src/lib/decisions/gather.ts`), then other conversions. The Coach's "Meta isn't counting your form's leads" check keeps comparing against Meta's own number (`metaReportedLeads`), so it still works.

Regression suite: `npm run check:lead-campaigns` (in the audit; fails on the old code). Audit 115/115, Meta contract 19/19.

### Before → after, from the raw outputs

| | Baseline | After fixes |
|---|---|---|
| Lead-form builds that got an ad set and ad (junk removal, roofing, landscaping, real estate) | 0 of 4 — "MAIRO hasn't written one for this business yet" | **4 of 4** (lead form → image → creative → ad, all PAUSED) |
| Variant B — pixel reports leads by Meta's documented types, manual | 0 recommendations in 30 days | Day 7: pause the ad costing 4× per lead; day 10: 6× + test a new version of the winner |
| Variant B — Autopilot | nothing | Day 7 and 10: paused the weaker ad on Meta and emailed the owner; new creative held for approval |
| Variant A — hosted form, no pixel: what MAIRO Intelligence notices | only "spending less than its budget" | adds "Cost per lead is rising" and "Fewer visitors … are getting in touch" |
| Variant A — recommendations | 0 | still 0 (see below) |

### Still open (unchanged by these fixes)

- **Without a pixel or Meta's instant form, MAIRO can't tell which ad a hosted-form lead came from**, so it can't recommend pausing one ad over another. That is priority 3 in the baseline list: build lead campaigns on Meta's instant form (`OUTCOME_LEADS` / `LEAD_GENERATION`) by default, or on a verified Lead pixel event.
- Every campaign is still sent as `OUTCOME_TRAFFIC` / `LINK_CLICKS` without a pixel.
- Rising cost per lead, junk leads, creative fatigue and tracking loss still produce no recommendation or alert to the owner (Intelligence now notices the first two in variant A, but it stays on the insights page).
- No economics (job value, margin, close rate, break-even cost per lead) anywhere in the journey; no HOUSING category for real estate.

Not re-graded as a whole: the fixes move **Meta campaign configuration** (builds now complete), **Reliability** and **Optimization intelligence** (it can act on reported leads) up, but the ceiling is still set by the open items above.

---

## Lumen Threads (Clothing) — scenario `ecommerce-clothing`

🟧 SIMULATED DATA: United States, national; $5000/month; goal SALES; contact: Online store; average sale $85; margin 55%.

### 1. Business understanding

**Questions MAIRO asks this business** (🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)): none — every fact it asks for was already given. It never asks for average sale value, margin, close rate, or what makes a lead qualified.

**Free AI ad plan** (/api/tools/ad-plan): source = `{"by":"templates","why":"failed"}` — the AI plan was unavailable, so the visitor gets MAIRO's template preview:

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) preview — plan:

```json
{
  "plan": {
    "channel": "Meta — Facebook and Instagram, in one campaign",
    "objective": "Sales — purchases on your website",
    "optimiseFor": "Purchases",
    "destination": "https://lumenthreads.example",
    "audience": "Women 25-45 who prefer sustainable fashion, where you sell: United States",
    "exampleBudget": "$164 a day",
    "budgetWhy": "From the monthly amount you gave, spread evenly. You can change it any time, and nothing is spent until you approve it.",
    "why": "Meta is where most small shops start: it can find buyers from what people do on Facebook and Instagram, and it reports each purchase back."
  },
  "strategy": {
    "campaign": "One Sales campaign on Facebook and Instagram, optimised for purchases.",
    "structure": [
      "One audience: Women 25-45 who prefer sustainable fashion, where you sell: United States.",
      "Three ad versions — one per direction below — so the results show which opening works.",
      "People go to: https://lumenthreads.example."
    ],
    "placements": "Advantage+ placements: Meta shows the ad where it's likely to do best across Feeds, Stories and Reels on Facebook and Instagram.",
    "learning": "Meta needs about a week of delivery to learn who responds. MAIRO doesn't judge the ads before then."
  },
  "firstCampaign": {
    "name": "Lumen Threads — sales test",
    "objective": "Sales — purchases on your website",
    "budget": "$164 a day (about $5,000 a month, as you said)",
    "length": "Two weeks before judging the ads",
    "judgedOn": "What each purchase costs"
  },
  "allocation": {
    "daily": 164,
    "monthly": 5000,
    "fromOwner": true,
    "parts": [
      {
        "label": "First test",
        "share": 100,
        "when": "Weeks 1–2",
        "why": "All of it to one campaign and one audience, so Meta learns quickly which of the three ads brings purchases. Meta divides it between the ads by results."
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
        "name": "Purchase",
        "required": true,
        "when": "On the order confirmation (thank-you) page, once per order."
      }
    ],
    "status": "Your website wasn't read, so MAIRO checks your tracking during setup."
  },
  "reasons": [
    {
      "title": "Why this objective",
      "text": "You sell online, so the campaign is told to find people likely to buy — not just people likely to click."
    },
    {
      "title": "Why this audience",
      "text": "Starting broad within where you sell lets Meta find buyers from behaviour, which usually beats guessing interests on day one."
    },
    {
      "title": "Why this budget",
      "text": "It's the amount you gave. Spread over one campaign, $164 a day is enough for Meta to start learning without splitting it too thin."
    },
    {
      "title": "Why these ads",
      "text": "Each one is written from facts you confirmed, so nothing in it is invented. MAIRO suggests testing “Who it's for” first. Speaks to one kind of customer directly, so the right people stop and the wrong ones scroll on."
    }
  ],
  "assumed": []
}
```
**Strategy after sign-up** — 🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) (`generateStrategy` → plainStrategy):

```json
{
  "v": 1,
  "summary": "A first Facebook and Instagram campaign for Lumen Threads, aimed at more online sales. It starts with one clear message about Sustainable linen shirts and dresses, learns who responds, and grows from there.",
  "goal": "SALES",
  "goalWhy": "The goal you chose at setup.",
  "platforms": [
    "FACEBOOK",
    "INSTAGRAM"
  ],
  "platformsWhy": "Facebook and Instagram together, so Meta can show each ad where it costs least.",
  "dailyBudget": 167,
  "budgetWhy": "$167/day gives room to test two new-customer audiences against each other and still run reminder ads.",
  "audience": {
    "summary": "Women 25-45 who prefer sustainable fashion",
    "location": "United States",
    "ageMin": 25,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "SALES_WEBSITE",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: purchases on your website.",
  "product": "Sustainable linen shirts and dresses",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show the product or service clearly in the first second, say who it's for, and end with one simple next step. MAIRO tests a few versions and keeps the one people respond to.",
  "concepts": [
    {
      "title": "The product up close",
      "description": "A clear photo or short video of Sustainable linen shirts and dresses, with one line on why it's worth it.",
      "format": "image"
    },
    {
      "title": "Before and after",
      "description": "Show the problem your customer has, then how things look once you've helped.",
      "format": "video"
    },
    {
      "title": "Real customers",
      "description": "A customer's own words or photo — only real ones, with their permission.",
      "format": "image"
    }
  ],
  "hooks": [
    "Looking for sustainable linen shirts and dresses in United States?",
    "Here's why people choose Lumen Threads.",
    "See what Lumen Threads can do for you."
  ],
  "retargeting": "About 20% of the budget shows reminder ads to people who visited your website or engaged with you on Facebook or Instagram in the last 30 days, leading with Sustainable linen shirts and dresses.",
  "website": [
    "General advice (MAIRO hasn't read your site yet): make sure the page the ad opens says the same thing as the ad.",
    "Put one clear button near the top — Buy, Book or Call.",
    "Check the page loads quickly on a phone; most people will see your ads there."
  ],
  "split": [
    {
      "label": "New customers",
      "percent": 80,
      "why": "$133.60/day to reach people who don't know you yet. Facebook and Instagram share it automatically — Meta shows each ad where it costs least."
    },
    {
      "label": "Retargeting",
      "percent": 20,
      "why": "$33.40/day for reminder ads to people who visited or engaged."
    }
  ],
  "structure": [
    {
      "level": "Campaign",
      "name": "More online sales — Sustainable linen shirts and dresses",
      "detail": "$167/day on Facebook + Instagram"
    },
    {
      "level": "Ad set",
      "name": "New customers — interests",
      "detail": "United States, ages 25–65+; interests: from your plan"
    },
    {
      "level": "Ad set",
      "name": "New customers — broad",
      "detail": "United States, ages 25–65+; Meta finds the people most likely to respond"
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"averageTransactionUsd":85,"marginPercent":55,"services":["Linen shirts","Linen dresses"],"contactMethods":["Online store"]}`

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
The business's goal: More online sales.
What they plan to spend on Meta ads: about $5,000 a month. (Don't put this figure in any ad.)
Kind of business: Online shop.

The facts — the only things the plan and the ads may state:
Business name: Lumen Threads (they told MAIRO)
What you offer: Sustainable linen shirts and dresses (they told MAIRO)
Who it's for: Women 25-45 who prefer sustainable fashion (they told MAIRO)
Where you work or sell: United States (they told MAIRO)
The problem you solve: Fast fashion that falls apart (they told MAIRO)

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
Business: Lumen Threads
Industry: Clothing
Goal chosen at setup: SALES
How customers respond: WEBSITE
Budget: about $167/day ($5,000/month)
Website: https://lumenthreads.example
What they want to advertise: Sustainable linen shirts and dresses
Current offer: none given
Where their customers are: United States
Who they want to reach: Women 25-45 who prefer sustainable fashion
Brand voice: not given
Competitors: none given
Notes: none
Purchase tracking (Meta Pixel) set up: no
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (SALES).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: There's no approved picture yet

Special ad category chosen: `none` (expected for this industry: `none`). Niche MAIRO classifies it as: `ecommerce` (Online shop).

<details><summary>Form posted to createCampaignAction (planFormEntries)</summary>

```json
{
  "name": "Sustainable linen shirts and dresses — Sales, December",
  "objective": "SALES",
  "dailyBudget": "167.00",
  "budgetType": "DAILY",
  "platforms": "META",
  "destinationType": "WEBSITE",
  "destinationValue": "https://lumenthreads.example",
  "messageChannel": "MESSENGER",
  "formAuthor": "MAIRO",
  "geoKey": "US",
  "geoLabel": "United States",
  "geoRadius": "10",
  "ageMin": "25",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "PRODUCT",
  "offering": "Sustainable linen shirts and dresses",
  "targetAudience": "Women 25-45 who prefer sustainable fashion"
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Sustainable linen shirts and dresses — Sales, December",
  "objective": "OUTCOME_TRAFFIC",
  "status": "PAUSED",
  "special_ad_categories": [],
  "daily_budget": 16700,
  "bid_strategy": "LOWEST_COST_WITHOUT_CAP"
}
```
- `POST /act_eval/adsets`

```json
{
  "access_token": "[redacted]",
  "name": "Sustainable linen shirts and dresses — Sales, December — audience",
  "campaign_id": "sim_cmp_543066001",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "LINK_CLICKS",
  "status": "PAUSED",
  "targeting": {
    "geo_locations": {
      "cities": [
        {
          "key": "US",
          "radius": 10,
          "distance_unit": "mile"
        }
      ]
    },
    "age_min": 25,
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
  "name": "Sustainable linen shirts and dresses — Sales, December"
}
```
- `POST /act_eval/adcreatives`

```json
{
  "name": "Sustainable linen shirts and dresses — Sales, December",
  "object_story_spec": {
    "page_id": "eval-page",
    "link_data": {
      "image_hash": "hash544000003",
      "link": "https://lumenthreads.example/",
      "message": "Fast fashion that falls apart? Sustainable linen shirts and dresses. Sustainable linen shirts and dresses.",
      "name": "Sustainable linen shirts and dresses",
      "call_to_action": {
        "type": "SHOP_NOW",
        "value": {
          "link": "https://lumenthreads.example/"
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
  "name": "Sustainable linen shirts and dresses — Sales, December",
  "adset_id": "sim_set_543087002",
  "creative": {
    "creative_id": "sim_cre_544003004"
  },
  "status": "PAUSED",
  "access_token": "[redacted]"
}
```
After launch (MAIRO's lead form + finishHalfBuilt): _SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("The problem"). Real pictures need the image model, unavailable here._

Campaign state afterwards:

```json
[
  {
    "name": "Sustainable linen shirts and dresses — Sales, December",
    "objective": "SALES",
    "status": "PENDING_REVIEW",
    "destinationType": "WEBSITE",
    "platform": [
      {
        "status": "PENDING_REVIEW",
        "externalCampaignId": "sim_cmp_543066001",
        "externalAdGroupId": "sim_set_543087002",
        "externalAdId": "sim_ad_544005005",
        "lastError": null,
        "dailyBudgetCents": 16700
      }
    ]
  }
]
```
🟪 PROJECTED by MAIRO's real payload functions (not sent):

```json
{
  "adSet": {
    "name": "Sustainable linen shirts and dresses — Sales, December",
    "campaign_id": "sim_cmp_543066001",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "LINK_CLICKS",
    "status": "PAUSED",
    "targeting": {
      "geo_locations": {
        "cities": [
          {
            "key": "US",
            "radius": 10,
            "distance_unit": "mile"
          }
        ]
      },
      "age_min": 25,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Sustainable linen shirts and dresses — Sales, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://lumenthreads.example/\",\"message\":\"Fast fashion that falls apart? Sustainable linen shirts and dresses.\\n\\nSustainable linen shirts and dresses.\",\"name\":\"Sustainable linen shirts and dresses\",\"call_to_action\":{\"type\":\"SHOP_NOW\",\"value\":{\"link\":\"https://lumenthreads.example/\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | Fast fashion that falls apart? Sustainable linen shirts and dresses. | Sustainable linen shirts and dresses. | Sustainable linen shirts and dresses | Shop now (SHOP_NOW) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | Who it's for | For women 25-45 who prefer sustainable fashion: sustainable linen shirts and dresses. | Sustainable linen shirts and dresses. | Sustainable linen shirts and dresses | Shop now (SHOP_NOW) | Picture or video aimed at that customer | Speaks to one kind of customer directly, so the right people stop and the wrong ones scroll on. |
| 3 | How it works | How sustainable linen shirts and dresses works — in plain words. | Sustainable linen shirts and dresses. | Sustainable linen shirts and dresses | Shop now (SHOP_NOW) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

Facts MAIRO says would unlock more directions: Standing offers → an ad that leads with your offer; What makes you different → an ad that opens with what makes you different

Image prompts MAIRO would send to the image model (image generation not available here — **no images generated**):

1. An advertising photograph for: Sustainable linen shirts and dresses. Show the everyday situation where someone needs this, shown honestly, before it's solved. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
2. An advertising photograph for: Sustainable linen shirts and dresses. Show the product or service in the setting where its intended customer would use it. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
3. An advertising photograph for: Sustainable linen shirts and dresses. Show the product or service clearly. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.

AI ad copy (writeAdCopyOptions): NOT EXECUTED — MAIRO evaluation: no Anthropic API key in this environment, so this request was recorded and not sent.. The customer would see: “MAIRO couldn't write the ad text just now. Try again, or write your own below.”

### 4. Money (MAIRO's own calculator, lib/calc/economics.serviceEconomics)

| Lead → customer | Profit per job | Break-even cost per lead | Leads per job |
|---|---|---|---|
| 2% | $46.75 | $0.94 | 50 |
| 3% | $46.75 | $1.40 | 33.3 |
| 4% | $46.75 | $1.87 | 25 |

These figures exist only on MAIRO's public calculator page; the strategy, review and optimizer never compute or use them (see assessment).

---

## Coastal Air HVAC (HVAC) — scenario `hvac`

🟧 SIMULATED DATA: Tampa, Florida, 30 mi; $2500/month; goal LEADS; contact: Phone calls; average sale $450; margin 45%.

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
    "audience": "Homeowners in Tampa Bay, within a short drive of Tampa, Florida",
    "exampleBudget": "$82 a day",
    "budgetWhy": "From the monthly amount you gave, spread evenly. You can change it any time, and nothing is spent until you approve it.",
    "why": "Nearness decides who calls a local business, and Meta can show your ad only to people in your area."
  },
  "strategy": {
    "campaign": "One Leads campaign on Facebook and Instagram, optimised for leads.",
    "structure": [
      "One audience: Homeowners in Tampa Bay, within a short drive of Tampa, Florida.",
      "Three ad versions — one per direction below — so the results show which opening works.",
      "People go to: A Meta lead form — people ask for a quote without leaving Facebook or Instagram."
    ],
    "placements": "Advantage+ placements: Meta shows the ad where it's likely to do best across Feeds, Stories and Reels on Facebook and Instagram.",
    "learning": "Meta needs about a week of delivery to learn who responds. MAIRO doesn't judge the ads before then."
  },
  "firstCampaign": {
    "name": "Coastal Air HVAC — leads test",
    "objective": "Leads — a short form inside the ad",
    "budget": "$82 a day (about $2,500 a month, as you said)",
    "length": "Two weeks before judging the ads",
    "judgedOn": "What each lead costs"
  },
  "allocation": {
    "daily": 82,
    "monthly": 2500,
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
      "text": "It's the amount you gave. Spread over one campaign, $82 a day is enough for Meta to start learning without splitting it too thin."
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
  "summary": "A first Facebook and Instagram campaign for Coastal Air HVAC, aimed at more leads and enquiries. It starts with one clear message about AC repair, AC replacement and maintenance plans for homes, learns who responds, and grows from there.",
  "goal": "LEADS",
  "goalWhy": "The goal you chose at setup.",
  "platforms": [
    "FACEBOOK",
    "INSTAGRAM"
  ],
  "platformsWhy": "Facebook and Instagram together, so Meta can show each ad where it costs least.",
  "dailyBudget": 83,
  "budgetWhy": "$83/day gives room to test two new-customer audiences against each other and still run reminder ads.",
  "audience": {
    "summary": "Homeowners in Tampa Bay",
    "location": "Tampa, Florida",
    "ageMin": 25,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "CALLS",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: people tap to ring you.",
  "product": "AC repair, AC replacement and maintenance plans for homes",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show the product or service clearly in the first second, say who it's for, and end with one simple next step. MAIRO tests a few versions and keeps the one people respond to.",
  "concepts": [
    {
      "title": "The product up close",
      "description": "A clear photo or short video of AC repair, AC replacement and maintenance plans for homes, with one line on why it's worth it.",
      "format": "image"
    },
    {
      "title": "Before and after",
      "description": "Show the problem your customer has, then how things look once you've helped.",
      "format": "video"
    },
    {
      "title": "Real customers",
      "description": "A customer's own words or photo — only real ones, with their permission.",
      "format": "image"
    }
  ],
  "hooks": [
    "Looking for ac repair, ac replacement and maintenance plans for homes in Tampa, Florida?",
    "Here's why people choose Coastal Air HVAC.",
    "See what Coastal Air HVAC can do for you."
  ],
  "retargeting": "About 20% of the budget shows reminder ads to people who visited your website or engaged with you on Facebook or Instagram in the last 30 days, leading with AC repair, AC replacement and maintenance plans for homes.",
  "website": [
    "General advice (MAIRO hasn't read your site yet): make sure the page the ad opens says the same thing as the ad.",
    "Put one clear button near the top — Buy, Book or Call.",
    "Check the page loads quickly on a phone; most people will see your ads there."
  ],
  "split": [
    {
      "label": "New customers",
      "percent": 80,
      "why": "$66.40/day to reach people who don't know you yet. Facebook and Instagram share it automatically — Meta shows each ad where it costs least."
    },
    {
      "label": "Retargeting",
      "percent": 20,
      "why": "$16.60/day for reminder ads to people who visited or engaged."
    }
  ],
  "structure": [
    {
      "level": "Campaign",
      "name": "More leads and enquiries — AC repair, AC replacement and maintenance plans for homes",
      "detail": "$83/day on Facebook + Instagram"
    },
    {
      "level": "Ad set",
      "name": "New customers — interests",
      "detail": "Tampa, Florida, ages 25–65+; interests: from your plan"
    },
    {
      "level": "Ad set",
      "name": "New customers — broad",
      "detail": "Tampa, Florida, ages 25–65+; Meta finds the people most likely to respond"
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"averageTransactionUsd":450,"marginPercent":45,"services":["AC repair","AC replacement","Maintenance plans"],"contactMethods":["Phone calls"]}`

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
What they plan to spend on Meta ads: about $2,500 a month. (Don't put this figure in any ad.)
Kind of business: Trades and home services.

The facts — the only things the plan and the ads may state:
Business name: Coastal Air HVAC (they told MAIRO)
What you offer: AC repair, AC replacement and maintenance plans for homes (they told MAIRO)
Who it's for: Homeowners in Tampa Bay (they told MAIRO)
Where you work or sell: Tampa, Florida (they told MAIRO)
The problem you solve: AC breaks down in the heat (they told MAIRO)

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
Business: Coastal Air HVAC
Industry: HVAC
Goal chosen at setup: LEADS
How customers respond: PHONE_CALL
Budget: about $83/day ($2,500/month)
Website: https://coastalair.example
What they want to advertise: AC repair, AC replacement and maintenance plans for homes
Current offer: none given
Where their customers are: Tampa, Florida
Who they want to reach: Homeowners in Tampa Bay
Brand voice: not given
Competitors: none given
Notes: none
Purchase tracking (Meta Pixel) set up: no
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
  "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December",
  "objective": "LEADS",
  "dailyBudget": "83.00",
  "budgetType": "DAILY",
  "platforms": "META",
  "destinationType": "PHONE_CALL",
  "destinationValue": "+18135550199",
  "messageChannel": "MESSENGER",
  "formAuthor": "MAIRO",
  "geoKey": "2421836",
  "geoLabel": "Tampa, Florida",
  "geoRadius": "30",
  "ageMin": "25",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "SERVICE",
  "offering": "AC repair, AC replacement and maintenance plans for homes",
  "targetAudience": "Homeowners in Tampa Bay"
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December",
  "objective": "OUTCOME_TRAFFIC",
  "status": "PAUSED",
  "special_ad_categories": [],
  "daily_budget": 8300,
  "bid_strategy": "LOWEST_COST_WITHOUT_CAP"
}
```
- `POST /act_eval/adsets`

```json
{
  "access_token": "[redacted]",
  "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December — audience",
  "campaign_id": "sim_cmp_553859006",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "LINK_CLICKS",
  "status": "PAUSED",
  "targeting": {
    "geo_locations": {
      "cities": [
        {
          "key": "2421836",
          "radius": 30,
          "distance_unit": "mile"
        }
      ]
    },
    "age_min": 25,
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
  "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December"
}
```
- `POST /act_eval/adcreatives`

```json
{
  "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December",
  "object_story_spec": {
    "page_id": "eval-page",
    "link_data": {
      "image_hash": "hash554759008",
      "link": "https://www.facebook.com/eval-page",
      "message": "AC breaks down in the heat? AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. AC repair, AC replacement and maintenance plans for homes in Tampa, Florida.",
      "name": "AC repair, AC replacement",
      "call_to_action": {
        "type": "CALL_NOW",
        "value": {
          "link": "tel:+18135550199"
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
  "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December",
  "adset_id": "sim_set_553869007",
  "creative": {
    "creative_id": "sim_cre_554762009"
  },
  "status": "PAUSED",
  "access_token": "[redacted]"
}
```
After launch (MAIRO's lead form + finishHalfBuilt): _SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("The problem"). Real pictures need the image model, unavailable here._

Campaign state afterwards:

```json
[
  {
    "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December",
    "objective": "LEADS",
    "status": "PENDING_REVIEW",
    "destinationType": "PHONE_CALL",
    "platform": [
      {
        "status": "PENDING_REVIEW",
        "externalCampaignId": "sim_cmp_553859006",
        "externalAdGroupId": "sim_set_553869007",
        "externalAdId": "sim_ad_554764010",
        "lastError": null,
        "dailyBudgetCents": 8300
      }
    ]
  }
]
```
🟪 PROJECTED by MAIRO's real payload functions (not sent):

```json
{
  "adSet": {
    "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December",
    "campaign_id": "sim_cmp_553859006",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "LINK_CLICKS",
    "status": "PAUSED",
    "targeting": {
      "geo_locations": {
        "cities": [
          {
            "key": "2421836",
            "radius": 30,
            "distance_unit": "mile"
          }
        ]
      },
      "age_min": 25,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.facebook.com/eval-page\",\"message\":\"AC breaks down in the heat? AC repair, AC replacement and maintenance plans for homes in Tampa, Florida.\\n\\nAC repair, AC replacement and maintenance plans for homes in Tampa, Florida.\",\"name\":\"AC repair, AC replacement\",\"call_to_action\":{\"type\":\"CALL_NOW\",\"value\":{\"link\":\"tel:+18135550199\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | AC breaks down in the heat? AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. | AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. | AC repair, AC replacement | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | Local | AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. | AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. | AC repair, AC replacement | Get a quote (GET_QUOTE) | Picture of your work in the area | Tells nearby people this is for them; for service businesses, nearness is often the deciding fact. |
| 3 | How it works | How AC repair, AC replacement and maintenance plans for homes works — in plain words. | AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. | AC repair, AC replacement | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

Facts MAIRO says would unlock more directions: Standing offers → an ad that leads with your offer; What makes you different → an ad that opens with what makes you different

Image prompts MAIRO would send to the image model (image generation not available here — **no images generated**):

1. An advertising photograph for: AC repair, AC replacement and maintenance plans for homes. Show the everyday situation where someone needs this, shown honestly, before it's solved. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
2. An advertising photograph for: AC repair, AC replacement and maintenance plans for homes. Show the product or service in a recognisable everyday local setting. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
3. An advertising photograph for: AC repair, AC replacement and maintenance plans for homes. Show the product or service clearly. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.

AI ad copy (writeAdCopyOptions): NOT EXECUTED — MAIRO evaluation: no Anthropic API key in this environment, so this request was recorded and not sent.. The customer would see: “MAIRO couldn't write the ad text just now. Try again, or write your own below.”

### 4. Money (MAIRO's own calculator, lib/calc/economics.serviceEconomics)

| Lead → customer | Profit per job | Break-even cost per lead | Leads per job |
|---|---|---|---|
| 30% | $202.50 | $60.75 | 3.3 |
| 45% | $202.50 | $91.13 | 2.2 |
| 60% | $202.50 | $121.50 | 1.7 |

These figures exist only on MAIRO's public calculator page; the strategy, review and optimizer never compute or use them (see assessment).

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
  "budgetWhy": "$50/day is enough to reach new customers and remind people who already showed interest, in two ad sets.",
  "audience": {
    "summary": "Homeowners, landlords, property managers and local businesses within 25 miles of Miami",
    "location": "Miami, Florida",
    "ageMin": 25,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: a quick form inside the ad.",
  "product": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show the product or service clearly in the first second, say who it's for, and end with one simple next step. MAIRO tests a few versions and keeps the one people respond to.",
  "concepts": [
    {
      "title": "The product up close",
      "description": "A clear photo or short video of Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal, with one line on why it's worth it.",
      "format": "image"
    },
    {
      "title": "Before and after",
      "description": "Show the problem your customer has, then how things look once you've helped.",
      "format": "video"
    },
    {
      "title": "Real customers",
      "description": "A customer's own words or photo — only real ones, with their permission.",
      "format": "image"
    }
  ],
  "hooks": [
    "Looking for junk removal in miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida?",
    "Here's why people choose Miami Junk Removal.",
    "See what Miami Junk Removal can do for you."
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"averageTransactionUsd":350,"marginPercent":50,"services":["Furniture removal","Appliance removal","Garage cleanouts","Residential junk removal"],"contactMethods":["Phone calls","Lead forms"]}`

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
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (LEADS).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: There's no approved picture yet

Special ad category chosen: `none` (expected for this industry: `none`). Niche MAIRO classifies it as: `general` (General business).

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
  "geoKey": "2421836",
  "geoLabel": "Miami, Florida",
  "geoRadius": "25",
  "ageMin": "25",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "SERVICE",
  "offering": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal",
  "targetAudience": "Homeowners, landlords, property managers and local businesses within 25 miles of Miami"
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
  "objective": "OUTCOME_TRAFFIC",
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
  "campaign_id": "sim_cmp_564709011",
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
    "age_min": 25,
    "age_max": 65,
    "targeting_automation": {
      "advantage_audience": 0
    }
  }
}
```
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
      "type": "EMAIL"
    },
    {
      "type": "PHONE"
    },
    {
      "type": "CUSTOM",
      "key": "message",
      "label": "How can we help?"
    }
  ],
  "context_card": {
    "title": "Get in touch with Miami Junk Removal",
    "content": [
      "Leave your details and we'll come straight back to you."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we'll be in touch shortly.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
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
      "image_hash": "hash565612014",
      "link": "https://www.mairo.io/f/81cec3e55bc2?c=cmxowpr4s0010ea7dvrb6hzll",
      "message": "Old furniture, appliances and clutter that are hard to get rid of? Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida. Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida.",
      "name": "Junk removal in Miami",
      "call_to_action": {
        "type": "GET_QUOTE",
        "value": {
          "link": "https://www.mairo.io/f/81cec3e55bc2?c=cmxowpr4s0010ea7dvrb6hzll"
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
  "adset_id": "sim_set_564716012",
  "creative": {
    "creative_id": "sim_cre_565614015"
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
        "externalCampaignId": "sim_cmp_564709011",
        "externalAdGroupId": "sim_set_564716012",
        "externalAdId": "sim_ad_565616016",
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
    "campaign_id": "sim_cmp_564709011",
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
      "age_min": 25,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal — Enquiries, ",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/81cec3e55bc2\",\"message\":\"Old furniture, appliances and clutter that are hard to get rid of? Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida.\\n\\nJunk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida.\",\"name\":\"Junk removal in Miami\",\"call_to_action\":{\"type\":\"GET_QUOTE\",\"value\":{\"link\":\"https://www.mairo.io/f/81cec3e55bc2\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
MAIRO's lead form (template):

```json
{
  "name": "Miami Junk Removal enquiries",
  "headline": "Get in touch with Miami Junk Removal",
  "description": "Leave your details and we'll come straight back to you.",
  "thankYou": "Thanks — we'll be in touch shortly.",
  "fields": [
    {
      "key": "name",
      "type": "FULL_NAME",
      "label": "Your name",
      "required": true
    },
    {
      "key": "email",
      "type": "EMAIL",
      "label": "Email",
      "required": true
    },
    {
      "key": "phone",
      "type": "PHONE",
      "label": "Phone",
      "required": true
    },
    {
      "key": "message",
      "type": "LONG_TEXT",
      "label": "How can we help?",
      "required": false
    }
  ]
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | Old furniture, appliances and clutter that are hard to get rid of? Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida. | Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida. | Junk removal in Miami | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | Local | Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida. | Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida. | Junk removal in Miami | Get a quote (GET_QUOTE) | Picture of your work in the area | Tells nearby people this is for them; for service businesses, nearness is often the deciding fact. |
| 3 | How it works | How junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal works — in plain words. | Junk removal in Miami: furniture removal, appliance removal, garage cleanouts and residential junk removal in Miami, Florida. | Junk removal in Miami | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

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

#### SIMULATED 30 days (variant A: hosted form, no pixel — Meta sees clicks only; manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $25 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as [] | none | none | none |
| 3 | Ads have impressions and clicks but no leads. | $125 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as [] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $325 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as [] | none | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $475 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as [] | none | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $675 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as [] | none | none | none |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1025 spent, 647 clicks, 12 leads in MAIRO's inbox; Meta reports leads as [] | none | none | none |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1225 spent, 723 clicks, 13 leads in MAIRO's inbox; Meta reports leads as [] | none | none | none |
| 30 | Month end: evaluate the month and plan the next. | $1475 spent, 828 clicks, 13 leads in MAIRO's inbox; Meta reports leads as [] | none | none | none |

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [ATTENTION] Fewer visitors from "Miami Junk Removal — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Miami Junk Removal — Enquiries" — Creative #1 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets.
- [INFO] "Miami Junk Removal — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Miami Junk Removal — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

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
    "clicks": 143,
    "ctr": 0.006285714285714286,
    "cpcCents": 245,
    "cpmCents": 1538,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a mixed week for your campaigns. You spent $350 and got 0 leads.",
    "advanced": "This was a mixed week for your campaigns. You spent $350 and got 0 leads.",
    "ai": false
  },
  "attention": []
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Miami Junk Removal

Advertising spend                     $700
Revenue from advertising              not reported
Return on ad spend                    not reported
Results                               not reported
Cost per result                       not reported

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

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            0
You approved                          0
Problems MAIRO caught                 0
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $700
The platforms have not reported what your advertising returned, so MAIRO suggests holding steady rather than guessing.

Summary
You spent $700. The platforms have not reported results against it yet. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); autopilot) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $25 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 3 | Ads have impressions and clicks but no leads. | $125 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $325 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead (APPLIED) | POST /simc_junk_removal_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead; email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $475 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead (APPLIED); Test a new version of your best ad in "Miami Junk Removal — Enquiries" (PENDING) | POST /simc_junk_removal_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $675 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Test a new version of your best ad in "Miami Junk Removal — Enquiries" (EXPIRED) | none | none |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1025 spent, 647 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1225 spent, 723 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 30 | Month end: evaluate the month and plan the next. | $1475 spent, 828 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |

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
  "noticed": "“Junk removal in Miami” brought 6 leads at $29.17 each in the last 7 days. “Junk removal in Miami” brought 1 lead at $175 each.",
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
      "basedOnCampaignAdId": "cmxowpvlu00060y7d9bwjvnzl",
      "basedOnLabel": "Creative #1",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [OPPORTUNITY] Test a new version of your best ad in "Miami Junk Removal — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Junk removal in Miami”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Miami Junk Removal — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Miami Junk Removal — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets.
- [ATTENTION] Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [INFO] "Miami Junk Removal — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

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
    "clicks": 143,
    "ctr": 0.006285714285714286,
    "cpcCents": 245,
    "cpmCents": 1538,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a mixed week for your campaigns. You spent $350 and got 0 leads.",
    "advanced": "This was a mixed week for your campaigns. You spent $350 and got 0 leads.",
    "ai": false
  },
  "attention": []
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

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            0
You approved                          0
Problems MAIRO caught                 2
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
You spent $700 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $25 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 3 | Ads have impressions and clicks but no leads. | $125 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $325 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead (PENDING) | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $475 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Miami Junk Removal — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $675 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead (EXPIRED); Test a new version of your best ad in "Miami Junk Removal — Enquiries" (EXPIRED) | none | none |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1025 spent, 647 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $1225 spent, 723 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 30 | Month end: evaluate the month and plan the next. | $1475 spent, 828 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |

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
  "noticed": "“Junk removal in Miami” brought 6 leads at $29.17 each in the last 7 days. “Junk removal in Miami” brought 1 lead at $175 each.",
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
      "basedOnCampaignAdId": "cmxowpu7e0005zq7d6t505s15",
      "basedOnLabel": "Creative #1",
      "campaignName": "Miami Junk Removal — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [OPPORTUNITY] Test a new version of your best ad in "Miami Junk Removal — Enquiries" — Add a new version written by MAIRO from Creative #1 (“Junk removal in Miami”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [ATTENTION] Fewer visitors from "Miami Junk Removal — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Miami Junk Removal — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets.
- [ATTENTION] Creative #2 in "Miami Junk Removal — Enquiries" costs 6× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Miami Junk Removal — Enquiries" costs 4× as much per lead — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [INFO] "Miami Junk Removal — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.

Every message MAIRO composed for the owner (captured, not sent):

- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Miami Junk Removal — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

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
    "clicks": 143,
    "ctr": 0.006285714285714286,
    "cpcCents": 245,
    "cpmCents": 1538,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a mixed week for your campaigns. You spent $350 and got 0 leads.",
    "advanced": "This was a mixed week for your campaigns. You spent $350 and got 0 leads.",
    "ai": false
  },
  "attention": []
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

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            0
You approved                          0
Problems MAIRO caught                 0
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $700
The platforms have not reported what your advertising returned, so MAIRO suggests holding steady rather than guessing.

Summary
You spent $700 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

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
  "budgetWhy": "$33/day is enough to reach new customers and remind people who already showed interest, in two ad sets.",
  "audience": {
    "summary": "Homeowners in suburban neighborhoods",
    "location": "Charlotte, North Carolina",
    "ageMin": 25,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: a quick form inside the ad.",
  "product": "Lawn care plans, landscape design and seasonal cleanups",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show the product or service clearly in the first second, say who it's for, and end with one simple next step. MAIRO tests a few versions and keeps the one people respond to.",
  "concepts": [
    {
      "title": "The product up close",
      "description": "A clear photo or short video of Lawn care plans, landscape design and seasonal cleanups, with one line on why it's worth it.",
      "format": "image"
    },
    {
      "title": "Before and after",
      "description": "Show the problem your customer has, then how things look once you've helped.",
      "format": "video"
    },
    {
      "title": "Real customers",
      "description": "A customer's own words or photo — only real ones, with their permission.",
      "format": "image"
    }
  ],
  "hooks": [
    "Looking for lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina?",
    "Here's why people choose Greenway Landscaping.",
    "See what Greenway Landscaping can do for you."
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"averageTransactionUsd":180,"marginPercent":40,"services":["Lawn care","Landscape design","Seasonal cleanups"],"contactMethods":["Lead forms"]}`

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
  "geoKey": "2421836",
  "geoLabel": "Charlotte, North Carolina",
  "geoRadius": "20",
  "ageMin": "25",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "SERVICE",
  "offering": "Lawn care plans, landscape design and seasonal cleanups",
  "targetAudience": "Homeowners in suburban neighborhoods"
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
  "objective": "OUTCOME_TRAFFIC",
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
  "campaign_id": "sim_cmp_580981017",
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
    "age_min": 25,
    "age_max": 65,
    "targeting_automation": {
      "advantage_audience": 0
    }
  }
}
```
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
      "type": "EMAIL"
    },
    {
      "type": "PHONE"
    },
    {
      "type": "CUSTOM",
      "key": "message",
      "label": "How can we help?"
    }
  ],
  "context_card": {
    "title": "Get in touch with Greenway Landscaping",
    "content": [
      "Leave your details and we'll come straight back to you."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we'll be in touch shortly.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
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
      "image_hash": "hash581973020",
      "link": "https://www.mairo.io/f/f95853e07237?c=cmxowq3oq001eea7dsoa0tm3r",
      "message": "No time for yard work? Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina.",
      "name": "Lawn care plans, landscape design",
      "call_to_action": {
        "type": "GET_QUOTE",
        "value": {
          "link": "https://www.mairo.io/f/f95853e07237?c=cmxowq3oq001eea7dsoa0tm3r"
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
  "adset_id": "sim_set_580990018",
  "creative": {
    "creative_id": "sim_cre_581975021"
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
        "externalCampaignId": "sim_cmp_580981017",
        "externalAdGroupId": "sim_set_580990018",
        "externalAdId": "sim_ad_581976022",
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
    "campaign_id": "sim_cmp_580981017",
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
      "age_min": 25,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Lawn care plans, landscape design and seasonal cleanups — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/f95853e07237\",\"message\":\"No time for yard work? Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina.\\n\\nLawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina.\",\"name\":\"Lawn care plans, landscape design\",\"call_to_action\":{\"type\":\"GET_QUOTE\",\"value\":{\"link\":\"https://www.mairo.io/f/f95853e07237\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
MAIRO's lead form (template):

```json
{
  "name": "Greenway Landscaping enquiries",
  "headline": "Get in touch with Greenway Landscaping",
  "description": "Leave your details and we'll come straight back to you.",
  "thankYou": "Thanks — we'll be in touch shortly.",
  "fields": [
    {
      "key": "name",
      "type": "FULL_NAME",
      "label": "Your name",
      "required": true
    },
    {
      "key": "email",
      "type": "EMAIL",
      "label": "Email",
      "required": true
    },
    {
      "key": "phone",
      "type": "PHONE",
      "label": "Phone",
      "required": true
    },
    {
      "key": "message",
      "type": "LONG_TEXT",
      "label": "How can we help?",
      "required": false
    }
  ]
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | No time for yard work? Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. | Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. | Lawn care plans, landscape design | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | Local | Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. | Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. | Lawn care plans, landscape design | Get a quote (GET_QUOTE) | Picture of your work in the area | Tells nearby people this is for them; for service businesses, nearness is often the deciding fact. |
| 3 | How it works | How lawn care plans, landscape design and seasonal cleanups works — in plain words. | Lawn care plans, landscape design and seasonal cleanups in Charlotte, North Carolina. | Lawn care plans, landscape design | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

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

---

## Glow Aesthetics Med Spa (Med spa) — scenario `med-spa`

🟧 SIMULATED DATA: Scottsdale, Arizona, 15 mi; $4000/month; goal LEADS; contact: Online booking; average sale $550; margin 60%.

### 1. Business understanding

**Questions MAIRO asks this business** (🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code)): none — every fact it asks for was already given. It never asks for average sale value, margin, close rate, or what makes a lead qualified.

**Free AI ad plan** (/api/tools/ad-plan): source = `{"by":"templates","why":"failed"}` — the AI plan was unavailable, so the visitor gets MAIRO's template preview:

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) preview — plan:

```json
{
  "plan": {
    "channel": "Meta — Facebook and Instagram, in one campaign",
    "objective": "Bookings — appointments booked on your website",
    "optimiseFor": "Booked appointments",
    "destination": "Your booking page (https://glowaesthetics.example)",
    "audience": "Women 28-55 interested in skincare, within a short drive of Scottsdale, Arizona",
    "exampleBudget": "$132 a day",
    "budgetWhy": "From the monthly amount you gave, spread evenly. You can change it any time, and nothing is spent until you approve it.",
    "why": "Nearness decides who calls a local business, and Meta can show your ad only to people in your area."
  },
  "strategy": {
    "campaign": "One Bookings campaign on Facebook and Instagram, optimised for booked appointments.",
    "structure": [
      "One audience: Women 28-55 interested in skincare, within a short drive of Scottsdale, Arizona.",
      "Three ad versions — one per direction below — so the results show which opening works.",
      "People go to: Your booking page (https://glowaesthetics.example)."
    ],
    "placements": "Advantage+ placements: Meta shows the ad where it's likely to do best across Feeds, Stories and Reels on Facebook and Instagram.",
    "learning": "Meta needs about a week of delivery to learn who responds. MAIRO doesn't judge the ads before then."
  },
  "firstCampaign": {
    "name": "Glow Aesthetics Med Spa — bookings test",
    "objective": "Bookings — appointments booked on your website",
    "budget": "$132 a day (about $4,000 a month, as you said)",
    "length": "Two weeks before judging the ads",
    "judgedOn": "What each booked appointment costs"
  },
  "allocation": {
    "daily": 132,
    "monthly": 4000,
    "fromOwner": true,
    "parts": [
      {
        "label": "First test",
        "share": 100,
        "when": "Weeks 1–2",
        "why": "All of it to one campaign and one audience, so Meta learns quickly which of the three ads brings booked appointments. Meta divides it between the ads by results."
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
        "name": "Schedule",
        "required": true,
        "when": "When a booking is confirmed — the booking tool's confirmation page, or its own Meta integration."
      },
      {
        "name": "Lead",
        "required": false,
        "when": "After an enquiry form has been accepted — on the thank-you page or the form's success message."
      }
    ],
    "status": "Your website wasn't read, so MAIRO checks your tracking during setup."
  },
  "reasons": [
    {
      "title": "Why this objective",
      "text": "Booked appointments are what you need, so the campaign is judged on bookings rather than clicks or likes."
    },
    {
      "title": "Why this audience",
      "text": "People near you are the ones who can become customers, so the ad is shown only within your area."
    },
    {
      "title": "Why this budget",
      "text": "It's the amount you gave. Spread over one campaign, $132 a day is enough for Meta to start learning without splitting it too thin."
    },
    {
      "title": "Why these ads",
      "text": "Each one is written from facts you confirmed, so nothing in it is invented. MAIRO suggests testing “Local” first. Tells nearby people this is for them; for service businesses, nearness is often the deciding fact."
    }
  ],
  "assumed": []
}
```
**Strategy after sign-up** — 🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) (`generateStrategy` → plainStrategy):

```json
{
  "v": 1,
  "summary": "A first Facebook and Instagram campaign for Glow Aesthetics Med Spa, aimed at more leads and enquiries. It starts with one clear message about Botox, dermal fillers, laser hair removal and HydraFacials, learns who responds, and grows from there.",
  "goal": "LEADS",
  "goalWhy": "The goal you chose at setup.",
  "platforms": [
    "FACEBOOK",
    "INSTAGRAM"
  ],
  "platformsWhy": "Facebook and Instagram together, so Meta can show each ad where it costs least.",
  "dailyBudget": 133,
  "budgetWhy": "$133/day gives room to test two new-customer audiences against each other and still run reminder ads.",
  "audience": {
    "summary": "Women 28-55 interested in skincare",
    "location": "Scottsdale, Arizona",
    "ageMin": 25,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEADS_WEBSITE",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: enquiries on your website.",
  "product": "Botox, dermal fillers, laser hair removal and HydraFacials",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show the product or service clearly in the first second, say who it's for, and end with one simple next step. MAIRO tests a few versions and keeps the one people respond to.",
  "concepts": [
    {
      "title": "The product up close",
      "description": "A clear photo or short video of Botox, dermal fillers, laser hair removal and HydraFacials, with one line on why it's worth it.",
      "format": "image"
    },
    {
      "title": "Before and after",
      "description": "Show the problem your customer has, then how things look once you've helped.",
      "format": "video"
    },
    {
      "title": "Real customers",
      "description": "A customer's own words or photo — only real ones, with their permission.",
      "format": "image"
    }
  ],
  "hooks": [
    "Looking for botox, dermal fillers, laser hair removal and hydrafacials in Scottsdale, Arizona?",
    "Here's why people choose Glow Aesthetics Med Spa.",
    "See what Glow Aesthetics Med Spa can do for you."
  ],
  "retargeting": "About 20% of the budget shows reminder ads to people who visited your website or engaged with you on Facebook or Instagram in the last 30 days, leading with Botox, dermal fillers, laser hair removal and HydraFacials.",
  "website": [
    "General advice (MAIRO hasn't read your site yet): make sure the page the ad opens says the same thing as the ad.",
    "Put one clear button near the top — Buy, Book or Call.",
    "Check the page loads quickly on a phone; most people will see your ads there."
  ],
  "split": [
    {
      "label": "New customers",
      "percent": 80,
      "why": "$106.40/day to reach people who don't know you yet. Facebook and Instagram share it automatically — Meta shows each ad where it costs least."
    },
    {
      "label": "Retargeting",
      "percent": 20,
      "why": "$26.60/day for reminder ads to people who visited or engaged."
    }
  ],
  "structure": [
    {
      "level": "Campaign",
      "name": "More leads and enquiries — Botox, dermal fillers, laser hair removal and HydraFacials",
      "detail": "$133/day on Facebook + Instagram"
    },
    {
      "level": "Ad set",
      "name": "New customers — interests",
      "detail": "Scottsdale, Arizona, ages 25–65+; interests: from your plan"
    },
    {
      "level": "Ad set",
      "name": "New customers — broad",
      "detail": "Scottsdale, Arizona, ages 25–65+; Meta finds the people most likely to respond"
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"averageTransactionUsd":550,"marginPercent":60,"services":["Botox","Fillers","Laser hair removal","HydraFacial"],"contactMethods":["Online booking"]}`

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
The business's goal: Get more bookings.
What they plan to spend on Meta ads: about $4,000 a month. (Don't put this figure in any ad.)
Kind of business: Salon, barber or spa.

The facts — the only things the plan and the ads may state:
Business name: Glow Aesthetics Med Spa (they told MAIRO)
What you offer: Botox, dermal fillers, laser hair removal and HydraFacials (they told MAIRO)
Who it's for: Women 28-55 interested in skincare (they told MAIRO)
Where you work or sell: Scottsdale, Arizona (they told MAIRO)
The problem you solve: Fine lines and uneven skin (they told MAIRO)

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
Business: Glow Aesthetics Med Spa
Industry: Med spa
Goal chosen at setup: LEADS
How customers respond: WEBSITE
Budget: about $133/day ($4,000/month)
Website: https://glowaesthetics.example
What they want to advertise: Botox, dermal fillers, laser hair removal and HydraFacials
Current offer: none given
Where their customers are: Scottsdale, Arizona
Who they want to reach: Women 28-55 interested in skincare
Brand voice: not given
Competitors: none given
Notes: none
Purchase tracking (Meta Pixel) set up: no
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (LEADS).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: Your website lead tracking could not be verified; recommendation: There's no approved picture yet

Special ad category chosen: `none` (expected for this industry: `none`). Niche MAIRO classifies it as: `beauty` (Salon, barber or spa).

<details><summary>Form posted to createCampaignAction (planFormEntries)</summary>

```json
{
  "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
  "objective": "LEADS",
  "dailyBudget": "133.00",
  "budgetType": "DAILY",
  "platforms": "META",
  "destinationType": "WEBSITE",
  "destinationValue": "https://glowaesthetics.example",
  "messageChannel": "MESSENGER",
  "formAuthor": "MAIRO",
  "geoKey": "2421836",
  "geoLabel": "Scottsdale, Arizona",
  "geoRadius": "15",
  "ageMin": "25",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "SERVICE",
  "offering": "Botox, dermal fillers, laser hair removal and HydraFacials",
  "targetAudience": "Women 28-55 interested in skincare"
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
  "objective": "OUTCOME_TRAFFIC",
  "status": "PAUSED",
  "special_ad_categories": [],
  "daily_budget": 13300,
  "bid_strategy": "LOWEST_COST_WITHOUT_CAP"
}
```
- `POST /act_eval/adsets`

```json
{
  "access_token": "[redacted]",
  "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December — audience",
  "campaign_id": "sim_cmp_591876023",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "LINK_CLICKS",
  "status": "PAUSED",
  "targeting": {
    "geo_locations": {
      "cities": [
        {
          "key": "2421836",
          "radius": 15,
          "distance_unit": "mile"
        }
      ]
    },
    "age_min": 25,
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
  "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December"
}
```
- `POST /act_eval/adcreatives`

```json
{
  "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
  "object_story_spec": {
    "page_id": "eval-page",
    "link_data": {
      "image_hash": "hash592890025",
      "link": "https://glowaesthetics.example/",
      "message": "Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona.",
      "name": "Botox, dermal fillers",
      "call_to_action": {
        "type": "BOOK_TRAVEL",
        "value": {
          "link": "https://glowaesthetics.example/"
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
  "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
  "adset_id": "sim_set_591885024",
  "creative": {
    "creative_id": "sim_cre_592892026"
  },
  "status": "PAUSED",
  "access_token": "[redacted]"
}
```
After launch (MAIRO's lead form + finishHalfBuilt): _SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("Local"). Real pictures need the image model, unavailable here._

Campaign state afterwards:

```json
[
  {
    "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
    "objective": "LEADS",
    "status": "PENDING_REVIEW",
    "destinationType": "WEBSITE",
    "platform": [
      {
        "status": "PENDING_REVIEW",
        "externalCampaignId": "sim_cmp_591876023",
        "externalAdGroupId": "sim_set_591885024",
        "externalAdId": "sim_ad_592898027",
        "lastError": null,
        "dailyBudgetCents": 13300
      }
    ]
  }
]
```
🟪 PROJECTED by MAIRO's real payload functions (not sent):

```json
{
  "adSet": {
    "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
    "campaign_id": "sim_cmp_591876023",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "LINK_CLICKS",
    "status": "PAUSED",
    "targeting": {
      "geo_locations": {
        "cities": [
          {
            "key": "2421836",
            "radius": 15,
            "distance_unit": "mile"
          }
        ]
      },
      "age_min": 25,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://glowaesthetics.example/\",\"message\":\"Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona.\\n\\nBotox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona.\",\"name\":\"Botox, dermal fillers\",\"call_to_action\":{\"type\":\"BOOK_TRAVEL\",\"value\":{\"link\":\"https://glowaesthetics.example/\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | Local | Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. | Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. | Botox, dermal fillers | Book now (BOOK_TRAVEL) | Picture of your work in the area | Tells nearby people this is for them; for service businesses, nearness is often the deciding fact. |
| 2 | The problem | Fine lines and uneven skin? Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. | Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. | Botox, dermal fillers | Book now (BOOK_TRAVEL) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 3 | How it works | How botox, dermal fillers, laser hair removal and HydraFacials works — in plain words. | Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. | Botox, dermal fillers | Book now (BOOK_TRAVEL) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

Facts MAIRO says would unlock more directions: Standing offers → an ad that leads with your offer; What makes you different → an ad that opens with what makes you different

Image prompts MAIRO would send to the image model (image generation not available here — **no images generated**):

1. An advertising photograph for: Botox, dermal fillers, laser hair removal and HydraFacials. Show the product or service in a recognisable everyday local setting. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
2. An advertising photograph for: Botox, dermal fillers, laser hair removal and HydraFacials. Show the everyday situation where someone needs this, shown honestly, before it's solved. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.
3. An advertising photograph for: Botox, dermal fillers, laser hair removal and HydraFacials. Show the product or service clearly. Photographic, natural light, uncluttered. No text, words, prices or logos in the image. If people appear they are anonymous and not presented as customers, reviewers or staff. No before-and-after claims.

AI ad copy (writeAdCopyOptions): NOT EXECUTED — MAIRO evaluation: no Anthropic API key in this environment, so this request was recorded and not sent.. The customer would see: “MAIRO couldn't write the ad text just now. Try again, or write your own below.”

### 4. Money (MAIRO's own calculator, lib/calc/economics.serviceEconomics)

| Lead → customer | Profit per job | Break-even cost per lead | Leads per job |
|---|---|---|---|
| 25% | $330.00 | $82.50 | 4 |
| 40% | $330.00 | $132.00 | 2.5 |
| 55% | $330.00 | $181.50 | 1.8 |

These figures exist only on MAIRO's public calculator page; the strategy, review and optimizer never compute or use them (see assessment).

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
  "budgetWhy": "$67/day gives room to test two new-customer audiences against each other and still run reminder ads.",
  "audience": {
    "summary": "Homeowners thinking of selling and first-time buyers",
    "location": "San Diego, California",
    "ageMin": 25,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: a quick form inside the ad.",
  "product": "Helping families buy and sell homes in San Diego; free home valuations",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "Free home valuation",
  "offerWhy": "The offer you mentioned at setup.",
  "creativeStrategy": "Show the product or service clearly in the first second, say who it's for, and end with one simple next step. MAIRO tests a few versions and keeps the one people respond to.",
  "concepts": [
    {
      "title": "The product up close",
      "description": "A clear photo or short video of Helping families buy and sell homes in San Diego; free home valuations, with one line on why it's worth it.",
      "format": "image"
    },
    {
      "title": "Before and after",
      "description": "Show the problem your customer has, then how things look once you've helped.",
      "format": "video"
    },
    {
      "title": "Real customers",
      "description": "A customer's own words or photo — only real ones, with their permission.",
      "format": "image"
    }
  ],
  "hooks": [
    "Looking for helping families buy and sell homes in san diego; free home valuations in San Diego, California?",
    "Here's why people choose Harbor Realty Group.",
    "Free home valuation — for a limited time."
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"averageTransactionUsd":9000,"marginPercent":70,"services":["Home buying","Home selling","Home valuations"],"contactMethods":["Lead forms"]}`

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
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (LEADS).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: There's no approved picture yet

Special ad category chosen: `none` (expected for this industry: `HOUSING`). Niche MAIRO classifies it as: `professional` (Professional services).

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
  "geoKey": "2421836",
  "geoLabel": "San Diego, California",
  "geoRadius": "25",
  "ageMin": "25",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "OFFER",
  "offering": "Helping families buy and sell homes in San Diego; free home valuations. Offer: Free home valuation",
  "targetAudience": "Homeowners thinking of selling and first-time buyers"
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
  "objective": "OUTCOME_TRAFFIC",
  "status": "PAUSED",
  "special_ad_categories": [],
  "daily_budget": 6700,
  "bid_strategy": "LOWEST_COST_WITHOUT_CAP"
}
```
- `POST /act_eval/adsets`

```json
{
  "access_token": "[redacted]",
  "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December — audience",
  "campaign_id": "sim_cmp_602879028",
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
    "age_min": 25,
    "age_max": 65,
    "targeting_automation": {
      "advantage_audience": 0
    }
  }
}
```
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
      "type": "EMAIL"
    },
    {
      "type": "PHONE"
    },
    {
      "type": "CUSTOM",
      "key": "message",
      "label": "How can we help?"
    }
  ],
  "context_card": {
    "title": "Get in touch with Harbor Realty Group",
    "content": [
      "Leave your details and we'll come straight back to you."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we'll be in touch shortly.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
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
      "image_hash": "hash603900031",
      "link": "https://www.mairo.io/f/264bbb8d127e?c=cmxowqkl30025ea7davzt0yuw",
      "message": "Not knowing what their home is worth? Helping families buy and sell homes in San Diego; free home valuations in San Diego, California. Free home valuation.",
      "name": "Helping families buy and sell homes in",
      "call_to_action": {
        "type": "GET_QUOTE",
        "value": {
          "link": "https://www.mairo.io/f/264bbb8d127e?c=cmxowqkl30025ea7davzt0yuw"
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
  "adset_id": "sim_set_602889029",
  "creative": {
    "creative_id": "sim_cre_603903032"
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
        "externalCampaignId": "sim_cmp_602879028",
        "externalAdGroupId": "sim_set_602889029",
        "externalAdId": "sim_ad_603905033",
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
    "campaign_id": "sim_cmp_602879028",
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
      "age_min": 25,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Helping families buy and sell homes in San Diego; free home valuations — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/264bbb8d127e\",\"message\":\"Not knowing what their home is worth? Helping families buy and sell homes in San Diego; free home valuations in San Diego, California.\\n\\nFree home valuation.\",\"name\":\"Helping families buy and sell homes in\",\"call_to_action\":{\"type\":\"GET_QUOTE\",\"value\":{\"link\":\"https://www.mairo.io/f/264bbb8d127e\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
MAIRO's lead form (template):

```json
{
  "name": "Harbor Realty Group enquiries",
  "headline": "Get in touch with Harbor Realty Group",
  "description": "Leave your details and we'll come straight back to you.",
  "thankYou": "Thanks — we'll be in touch shortly.",
  "fields": [
    {
      "key": "name",
      "type": "FULL_NAME",
      "label": "Your name",
      "required": true
    },
    {
      "key": "email",
      "type": "EMAIL",
      "label": "Email",
      "required": true
    },
    {
      "key": "phone",
      "type": "PHONE",
      "label": "Phone",
      "required": true
    },
    {
      "key": "message",
      "type": "LONG_TEXT",
      "label": "How can we help?",
      "required": false
    }
  ]
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | Not knowing what their home is worth? Helping families buy and sell homes in San Diego; free home valuations in San Diego, California. | Free home valuation. | Helping families buy and sell homes in | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | The offer | Free home valuation — helping families buy and sell homes in San Diego; free home valuations in San Diego, California. | Helping families buy and sell homes in San Diego; free home valuations in San Diego, California. | Helping families buy and sell homes in | Get a quote (GET_QUOTE) | Picture with the offer on it | Puts your real offer first. Strong when the offer is the reason to act now. |
| 3 | How it works | How helping families buy and sell homes in San Diego; free home valuations works — in plain words. | Free home valuation. | Helping families buy and sell homes in | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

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
  "budgetWhy": "$100/day gives room to test two new-customer audiences against each other and still run reminder ads.",
  "audience": {
    "summary": "Homeowners with roofs over 15 years old",
    "location": "Dallas, Texas",
    "ageMin": 25,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: a quick form inside the ad.",
  "product": "Roof replacement, roof repair and storm damage inspections",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "Free roof inspection",
  "offerWhy": "The offer you mentioned at setup.",
  "creativeStrategy": "Show the product or service clearly in the first second, say who it's for, and end with one simple next step. MAIRO tests a few versions and keeps the one people respond to.",
  "concepts": [
    {
      "title": "The product up close",
      "description": "A clear photo or short video of Roof replacement, roof repair and storm damage inspections, with one line on why it's worth it.",
      "format": "image"
    },
    {
      "title": "Before and after",
      "description": "Show the problem your customer has, then how things look once you've helped.",
      "format": "video"
    },
    {
      "title": "Real customers",
      "description": "A customer's own words or photo — only real ones, with their permission.",
      "format": "image"
    }
  ],
  "hooks": [
    "Looking for roof replacement, roof repair and storm damage inspections in Dallas, Texas?",
    "Here's why people choose Summit Roofing Co.",
    "Free roof inspection — for a limited time."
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"averageTransactionUsd":12000,"marginPercent":30,"services":["Roof replacement","Roof repair","Storm damage inspections"],"contactMethods":["Lead forms","Phone calls"]}`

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
  "geoKey": "2421836",
  "geoLabel": "Dallas, Texas",
  "geoRadius": "40",
  "ageMin": "25",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "OFFER",
  "offering": "Roof replacement, roof repair and storm damage inspections. Offer: Free roof inspection",
  "targetAudience": "Homeowners with roofs over 15 years old"
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
  "objective": "OUTCOME_TRAFFIC",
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
  "campaign_id": "sim_cmp_613656034",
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
    "age_min": 25,
    "age_max": 65,
    "targeting_automation": {
      "advantage_audience": 0
    }
  }
}
```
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
      "type": "EMAIL"
    },
    {
      "type": "PHONE"
    },
    {
      "type": "CUSTOM",
      "key": "message",
      "label": "How can we help?"
    }
  ],
  "context_card": {
    "title": "Get in touch with Summit Roofing Co",
    "content": [
      "Leave your details and we'll come straight back to you."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we'll be in touch shortly.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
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
      "image_hash": "hash614589037",
      "link": "https://www.mairo.io/f/e51e34b5ec2c?c=cmxowqswg002jea7ds5lflmu3",
      "message": "Leaks and storm damage? Roof replacement, roof repair and storm damage inspections in Dallas, Texas. Free roof inspection.",
      "name": "Roof replacement",
      "call_to_action": {
        "type": "GET_QUOTE",
        "value": {
          "link": "https://www.mairo.io/f/e51e34b5ec2c?c=cmxowqswg002jea7ds5lflmu3"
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
  "adset_id": "sim_set_613665035",
  "creative": {
    "creative_id": "sim_cre_614592038"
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
        "externalCampaignId": "sim_cmp_613656034",
        "externalAdGroupId": "sim_set_613665035",
        "externalAdId": "sim_ad_614593039",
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
    "campaign_id": "sim_cmp_613656034",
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
      "age_min": 25,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Roof replacement, roof repair and storm damage inspections — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/e51e34b5ec2c\",\"message\":\"Leaks and storm damage? Roof replacement, roof repair and storm damage inspections in Dallas, Texas.\\n\\nFree roof inspection.\",\"name\":\"Roof replacement\",\"call_to_action\":{\"type\":\"GET_QUOTE\",\"value\":{\"link\":\"https://www.mairo.io/f/e51e34b5ec2c\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
MAIRO's lead form (template):

```json
{
  "name": "Summit Roofing Co enquiries",
  "headline": "Get in touch with Summit Roofing Co",
  "description": "Leave your details and we'll come straight back to you.",
  "thankYou": "Thanks — we'll be in touch shortly.",
  "fields": [
    {
      "key": "name",
      "type": "FULL_NAME",
      "label": "Your name",
      "required": true
    },
    {
      "key": "email",
      "type": "EMAIL",
      "label": "Email",
      "required": true
    },
    {
      "key": "phone",
      "type": "PHONE",
      "label": "Phone",
      "required": true
    },
    {
      "key": "message",
      "type": "LONG_TEXT",
      "label": "How can we help?",
      "required": false
    }
  ]
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | Leaks and storm damage? Roof replacement, roof repair and storm damage inspections in Dallas, Texas. | Free roof inspection. | Roof replacement | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | The offer | Free roof inspection — roof replacement, roof repair and storm damage inspections in Dallas, Texas. | Roof replacement, roof repair and storm damage inspections in Dallas, Texas. | Roof replacement | Get a quote (GET_QUOTE) | Picture with the offer on it | Puts your real offer first. Strong when the offer is the reason to act now. |
| 3 | How it works | How roof replacement, roof repair and storm damage inspections works — in plain words. | Free roof inspection. | Roof replacement | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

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

---

## Does MAIRO adapt by industry?

| Business | Strategy source | Campaign type | Objective sent to Meta | Ad set optimises for (projected) | Destination | Special ad category | Lead-form questions | Ad angles | Review |
|---|---|---|---|---|---|---|---|---|---|
| Lumen Threads | fallback | SALES_WEBSITE | OUTCOME_TRAFFIC | LINK_CLICKS | WEBSITE | none | — | The problem, Who it's for, How it works | IMPROVEMENTS |
| Coastal Air HVAC | fallback | CALLS | OUTCOME_TRAFFIC | LINK_CLICKS | PHONE_CALL | none | — | The problem, Local, How it works | IMPROVEMENTS |
| Miami Junk Removal | fallback | LEAD_FORM | OUTCOME_TRAFFIC | LINK_CLICKS | LEAD_FORM | none | Your name, Email, Phone, How can we help? | The problem, Local, How it works | IMPROVEMENTS |
| Greenway Landscaping | fallback | LEAD_FORM | OUTCOME_TRAFFIC | LINK_CLICKS | LEAD_FORM | none | Your name, Email, Phone, How can we help? | The problem, Local, How it works | IMPROVEMENTS |
| Glow Aesthetics Med Spa | fallback | LEADS_WEBSITE | OUTCOME_TRAFFIC | LINK_CLICKS | WEBSITE | none | — | Local, The problem, How it works | IMPROVEMENTS |
| Harbor Realty Group | fallback | LEAD_FORM | OUTCOME_TRAFFIC | LINK_CLICKS | LEAD_FORM | none (needs HOUSING) | Your name, Email, Phone, How can we help? | The problem, The offer, How it works | IMPROVEMENTS |
| Summit Roofing Co | fallback | LEAD_FORM | OUTCOME_TRAFFIC | LINK_CLICKS | LEAD_FORM | none | Your name, Email, Phone, How can we help? | The problem, The offer, How it works | IMPROVEMENTS |

## Raw outputs

Everything above is quoted from the JSON files in `evals/runs/after-fixes-2026-12-15/` (one folder per scenario: 01 free plan, 02 strategy, 03 campaign plan, 04 creatives, 05 money, 06 build, 07 after launch, sim/08 thirty days). Screenshots of each review and launch screen are beside them.
