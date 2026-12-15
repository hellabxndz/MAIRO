# MAIRO intelligence evaluation — founder's report

Run `call-ads-2026-12-15` · code `d6270527a4` · Meta Graph API v25.0 · started 2026-12-15T22:35:56Z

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

**Call ads now optimize for calls. The overall score is 68/100 (890 / 13 = 68.5, rounded down); Meta campaign configuration moves from 70 to 75.**

This run repeats HVAC, the call business, on the same scenario and synthetic data. Previously its campaign went to Meta as `OUTCOME_TRAFFIC` with `LINK_CLICKS`, so Meta looked for people who tap, not people who phone. MAIRO also couldn't see calls, so the optimizer and the reports treated a ringing phone as "0 leads".

## What Meta receives now (recorded payloads)

The configuration follows Meta's call ads guide (developers.facebook.com/docs/marketing-api/guides/call-ads) and its objective mapping table (`OUTCOME_LEADS` | `PHONE_CALL` | `QUALITY_CALL` | `page_id`, reference/ad-campaign-group#odax-mapping).

- **Campaign:** `objective: OUTCOME_LEADS`, `PAUSED`.
- **Ad set:** `destination_type: PHONE_CALL`, `optimization_goal: QUALITY_CALL` ("optimize for people who are likely to call the advertiser"), `promoted_object: { page_id }`, `billing_event: IMPRESSIONS`, ages 28–65, `PAUSED`.
- **Creative:** a `CALL_NOW` button with `tel:<the business's number>`, with the link set to the Page.

## The simulated month (calls reported as Meta reports them: `click_to_call_native_call_placed`)

| Day | Manual | Autopilot |
|---|---|---|
| 7 | "Creative #2 … costs 4× as much per call" → switch it off | switched off, owner emailed |
| 14 | "costing more per call than a call is worth" ($81, from the owner's numbers), email + text | budget cut within the ceiling, owner emailed |
| 21 | creative fatigue, text | same |
| 30 | "Calls … have stopped arriving", with advice to ring the number and check the Page's hours; email + text | same |

- **Weekly report:** "This was a tougher week… 0 leads, after 3 the week before", with the stopped calls listed. The headline line still says "leads" at the account level.
- **Monthly profit estimate:** now produced from calls. Before this run it was missing.

The day-14 junk-lead event doesn't apply: a call goes to the business's phone, so there is no lead for the owner to mark.

## Also new

- **Pre-launch review:** blocks a phone number from another country. Meta says the number must be from the same country as the audience.
- **Optimizer:** a delivered window with no call action now counts as zero calls rather than unknown.
- **Checks:** `check:call-ads` (9 checks) builds a call campaign through MAIRO's launch and the daily review. The Meta contract check also covers the call ad set.

## Scorecard change

| Area | Before | Now | Why |
|---|---|---|---|
| Meta campaign configuration | 70 | **75** | 5 of 7 businesses now optimise for their real result: four instant-form lead ads and the call ad. The med spa (booking website) and the clothing shop still buy clicks because neither has a pixel. The review now points the med spa at a form. Nothing has been validated on a real ad account. |

## Not verified

- **Meta's acceptance of the call ad set.** The mapping table lists `page_id` as the promoted object, but the guide's own example omits it. If Meta refuses it on a real account, the fix is one line in `metaAdSetBody`.
- **Call counts in your country.** `click_to_call_native_call_placed` is "only available in select countries". Elsewhere MAIRO falls back to Meta's estimated `click_to_call_call_confirm`.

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
  "budgetWhy": "$83/day gives room to test two new-customer audiences against each other and still run reminder ads. A lead is worth about $81 to you — a $450 job leaves $202.50 before ads, and about 40% of enquiries become customers. MAIRO keeps the cost per lead under that; at $83 a day the campaign needs about 1 lead a day to pay for itself.",
  "audience": {
    "summary": "Homeowners in Tampa Bay. Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch.",
    "location": "Tampa, Florida",
    "ageMin": 28,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "CALLS",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: people tap to ring you.",
  "product": "AC repair, AC replacement and maintenance plans for homes",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.",
  "concepts": [
    {
      "title": "The problem, gone",
      "description": "A real before-and-after from one of your own aC repair jobs in Tampa, Florida, with one line on how quickly it was done.",
      "format": "image"
    },
    {
      "title": "How it works",
      "description": "Three short steps — tell us what needs doing, we come out, it's done — over a short video of your team at work.",
      "format": "video"
    },
    {
      "title": "Who we help",
      "description": "A carousel: one card per service (AC repair, AC replacement and maintenance plans for homes), each with a photo of that job.",
      "format": "carousel"
    }
  ],
  "hooks": [
    "Need aC repair in Tampa, Florida?",
    "Tell us what needs doing — Coastal Air HVAC comes to you.",
    "Ask Coastal Air HVAC for a quote."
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"services":["AC repair","AC replacement","Maintenance plans"],"contactMethods":["Phone calls"]}`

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
Industry guidance (MAIRO): Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch. Show your own work — a real job, your team or your van — not stock photos. Lead with the problem the customer is staring at, say you cover their area, and make the next step one tap: call or a short quote form. Real before-and-after photos of your own jobs are the strongest proof you have.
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
The owner's economics (calculated by MAIRO, use as given): A lead is worth about $81 to you — a $450 job leaves $202.50 before ads, and about 40% of enquiries become customers. MAIRO keeps the cost per lead under that; at $83 a day the campaign needs about 1 lead a day to pay for itself.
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
  "ageMin": "28",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "SERVICE",
  "offering": "AC repair, AC replacement and maintenance plans for homes",
  "targetAudience": "Homeowners in Tampa Bay. Home services are bought by homeowners, landlords and property managers, so the ads start at 28 within your service area; Meta narrows it from who actually gets in touch."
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
  "objective": "OUTCOME_LEADS",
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
  "campaign_id": "sim_cmp_166918001",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "QUALITY_CALL",
  "status": "PAUSED",
  "destination_type": "PHONE_CALL",
  "promoted_object": {
    "page_id": "eval-page"
  },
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
      "image_hash": "hash168021003",
      "link": "https://www.facebook.com/eval-page",
      "message": "AC breaks down in the heat? AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. For homeowners in Tampa Bay. Tell us what you need to get a quote.",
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
  "adset_id": "sim_set_166934002",
  "creative": {
    "creative_id": "sim_cre_168024004"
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
        "externalCampaignId": "sim_cmp_166918001",
        "externalAdGroupId": "sim_set_166934002",
        "externalAdId": "sim_ad_168032005",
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
    "campaign_id": "sim_cmp_166918001",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "QUALITY_CALL",
    "status": "PAUSED",
    "destination_type": "PHONE_CALL",
    "promoted_object": "{\"page_id\":\"eval-page\"}",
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
      "age_min": 28,
      "age_max": 65,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "AC repair, AC replacement and maintenance plans for homes — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.facebook.com/eval-page\",\"message\":\"AC breaks down in the heat? AC repair, AC replacement and maintenance plans for homes in Tampa, Florida.\\n\\nFor homeowners in Tampa Bay. Tell us what you need to get a quote.\",\"name\":\"AC repair, AC replacement\",\"call_to_action\":{\"type\":\"CALL_NOW\",\"value\":{\"link\":\"tel:+18135550199\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | AC breaks down in the heat? AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. | For homeowners in Tampa Bay. Tell us what you need to get a quote. | AC repair, AC replacement | Get a quote (GET_QUOTE) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | Local | AC repair, AC replacement and maintenance plans for homes in Tampa, Florida. | For homeowners in Tampa Bay. Tell us what you need to get a quote. | AC repair and more in Tampa | Get a quote (GET_QUOTE) | Picture of your work in the area | Tells nearby people this is for them; for service businesses, nearness is often the deciding fact. |
| 3 | How it works | What to expect from AC repair, AC replacement and maintenance plans for homes — in plain words. | For homeowners in Tampa Bay. Tell us what you need to get a quote. | AC repair: what to expect | Get a quote (GET_QUOTE) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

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

### 5. Thirty simulated days through MAIRO's daily review

#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); autopilot) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $42 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | none | none | sms: MAIRO: Meta approved "Coastal Air HVAC — Enquiries" and it's running now. We'll …; email: MAIRO · “Coastal Air HVAC — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $208 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $542 spent, 236 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call (APPLIED) | POST /simc_hvac_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call |
| 10 | Cost per lead begins increasing. | $792 spent, 347 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call (APPLIED); Test a new version of your best ad in "Coastal Air HVAC — Enquiries" (PENDING) | POST /simc_hvac_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $1125 spent, 479 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Test a new version of your best ad in "Coastal Air HVAC — Enquiries" (EXPIRED); "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth (APPLIED) | POST /simc_hvac_B_autopilot {"access_token":"[redacted]","daily_budget":5800} | email: MAIRO · MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1708 spent, 671 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Creative #1 in "Coastal Air HVAC — Enquiries" is wearing out (PENDING) | POST /simc_hvac_B_autopilot {"access_token":"[redacted]","daily_budget":4100} | email: MAIRO · MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth; sms: MAIRO: Creative #1 in Coastal Air HVAC — Enquiries is wearing out. Open MAIRO to… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $2042 spent, 751 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Creative #1 in "Coastal Air HVAC — Enquiries" is wearing out (EXPIRED) | POST /simc_hvac_B_autopilot {"access_token":"[redacted]","daily_budget":2900} | email: MAIRO · MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth |
| 30 | Month end: evaluate the month and plan the next. | $2458 spent, 856 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Calls from "Coastal Air HVAC — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Calls from Coastal Air HVAC — Enquiries have stopped arriving. Something …; email: MAIRO · Calls from "Coastal Air HVAC — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call</summary>

```json
{
  "noticed": "Each call from Creative #2 costs $270.82. From Creative #1 it's $67.71.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in calls more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in calls. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$270.82",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 calls",
      "value": "1"
    },
    {
      "label": "Creative #1 calls",
      "value": "4"
    },
    {
      "label": "Cost per call, Creative #1",
      "value": "$67.71",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-hvac-b-autopilot-c1",
      "externalAdId": "simc_hvac_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Coastal Air HVAC — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Coastal Air HVAC — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call</summary>

```json
{
  "noticed": "Each call from Creative #2 costs $291.65. From Creative #1 it's $48.61.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in calls more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in calls. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$291.65",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 calls",
      "value": "1"
    },
    {
      "label": "Creative #1 calls",
      "value": "6"
    },
    {
      "label": "Cost per call, Creative #1",
      "value": "$48.61",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-hvac-b-autopilot-c1",
      "externalAdId": "simc_hvac_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Coastal Air HVAC — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Coastal Air HVAC — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Coastal Air HVAC — Enquiries"</summary>

```json
{
  "noticed": "“AC repair, AC replacement” brought 6 leads at $48.61 each in the last 7 days. “AC repair and more in Tampa” brought 1 lead at $291.65 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“AC repair, AC replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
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
      "value": "$48.61"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$291.65"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$583.30"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-hvac-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxpa6ar20007a17d10jlosm7",
      "basedOnLabel": "Creative #1",
      "campaignName": "Coastal Air HVAC — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth</summary>

```json
{
  "noticed": "This week each call cost $291.66 — the most one can cost without losing money is $81.",
  "whyItMatters": "A call is worth about $81 to you: 40% of calls become customers, and each customer leaves $202.50 before advertising. Above that, every call loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $41 to $29 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.",
  "impact": "About $84 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per call (7 days)",
      "value": "$291.66",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a call can cost",
      "value": "$81",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$583.31",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-hvac-b-autopilot-c1",
      "platformCampaignId": "cmxpa6ar40009a17de0s67bns",
      "externalCampaignId": "simc_hvac_B_autopilot",
      "campaignName": "Coastal Air HVAC — Enquiries",
      "fromCents": 4100,
      "toCents": 2900
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Coastal Air HVAC — Enquiries — daily budget",
      "before": "$41/day",
      "after": "$29/day",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Coastal Air HVAC — Enquiries" is wearing out</summary>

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
      "mairoCampaignId": "zz-eval-sim-hvac-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxpa6ar20007a17d10jlosm7",
      "basedOnLabel": "Creative #1",
      "campaignName": "Coastal Air HVAC — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Calls from "Coastal Air HVAC — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no call was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When people keep tapping and the calls stop, the number, the line or the Page's call settings are usually the problem — and the budget keeps paying for taps that can't reach you.",
  "recommendation": "Ring the number on your ad yourself now and check it gets through — and that your Facebook Page's opening hours are right, since Meta shows call ads when you say you answer. MAIRO won't raise spend on this campaign until calls come in again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Calls, last 7 days",
      "value": "0"
    },
    {
      "label": "Calls expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Open the campaign",
      "href": "/dashboard/campaigns/zz-eval-sim-hvac-b-autopilot-c1"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Calls from "Coastal Air HVAC — Enquiries" have stopped arriving — Ring the number on your ad yourself now and check it gets through — and that your Facebook Page's opening hours are right, since Meta shows call ads when you say you answer. MAIRO won't raise spend on this campaign until calls come in again.
- [INFO] "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth — Lower the daily budget from $41 to $29 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.
- [INFO] "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth — Lower the daily budget from $58 to $41 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.
- [ATTENTION] Creative #1 in "Coastal Air HVAC — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Coastal Air HVAC — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [INFO] "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth — Lower the daily budget from $83.33 to $58 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.
- [OPPORTUNITY] Test a new version of your best ad in "Coastal Air HVAC — Enquiries" — Add a new version written by MAIRO from Creative #1 (“AC repair, AC replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [URGENT] "Coastal Air HVAC — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [ATTENTION] Fewer visitors from "Coastal Air HVAC — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Coastal Air HVAC — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets.
- [ATTENTION] Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Coastal Air HVAC — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Coastal Air HVAC — Enquiries” is approved and running”

```text
“Coastal Air HVAC — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $83.33 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-hvac-b-autopilot-c1

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call”

```text
MAIRO made a change: Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call”

```text
MAIRO made a change: Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth”

```text
MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth

Lower the daily budget from $83.33 to $58 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth”

```text
MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth

Lower the daily budget from $58 to $41 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Coastal Air HVAC — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth”

```text
MAIRO made a change: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth

Lower the daily budget from $41 to $29 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Calls from Coastal Air HVAC — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Calls from "Coastal Air HVAC — Enquiries" have stopped arriving”

```text
Calls from "Coastal Air HVAC — Enquiries" have stopped arriving

145 people clicked this week and no call was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When people keep tapping and the calls stop, the number, the line or the Page's call settings are usually the problem — and the budget keeps paying for taps that can't reach you. Ring the number on your ad yourself now and check it gets through — and that your Facebook Page's opening hours are right, since Meta shows call ads when you say you answer. MAIRO won't raise spend on this campaign until calls come in again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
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
    "spendCents": 58331,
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
    "cpcCents": 402,
    "cpmCents": 2564,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $583 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: calls from \"Coastal Air HVAC — Enquiries\" have stopped arriving. MAIRO made 1 change during the week.",
    "advanced": "This was a tougher week for your campaigns. You spent $583 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: calls from \"Coastal Air HVAC — Enquiries\" have stopped arriving. MAIRO made 1 change during the week.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmow002ra17dzlh23p3d",
      "title": "Calls from \"Coastal Air HVAC — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no call was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 calls on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When people keep tapping and the calls stop, the number, the line or the Page's call settings are usually the problem — and the budget keeps paying for taps that can't reach you.",
      "recommendation": "Ring the number on your ad yourself now and check it gets through — and that your Facebook Page's opening hours are right, since Meta shows call ads when you say you answer. MAIRO won't raise spend on this campaign until calls come in again.",
      "decisionId": "cmxotvmow002ra17dzlh23p3d",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-hvac-b-autopilot-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Coastal Air HVAC

Advertising spend                     $1,167
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $389

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $1,167  (Meta)
Leads reported                        3  (Meta)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $389
Most a lead can cost (break-even)     $81
Likely customers                      1.2
Likely revenue                        $540
Likely profit after advertising       -$924

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    2
Recommendations MAIRO made            4
You approved                          0
Problems MAIRO caught                 7
Campaigns created on Meta             0
Experiments run                       3
Performance reports completed         4
Best platform                         not enough data

Recommended next month                $933
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising cost more than it brought back this month, so MAIRO suggests easing off while it works out what is not landing rather than spending more on it.

Summary
You spent $1,167 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made 2 changes, each recorded with the numbers behind it.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $42 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | none | none | sms: MAIRO: Meta approved "Coastal Air HVAC — Enquiries" and it's running now. We'll …; email: MAIRO · “Coastal Air HVAC — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $208 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $542 spent, 236 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call (PENDING) | none | none |
| 10 | Cost per lead begins increasing. | $792 spent, 347 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call (EXPIRED); Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call (PENDING); Test a new version of your best ad in "Coastal Air HVAC — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $1125 spent, 479 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call (EXPIRED); Test a new version of your best ad in "Coastal Air HVAC — Enquiries" (EXPIRED); "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth (PENDING) | none | sms: MAIRO: Coastal Air HVAC — Enquiries is costing more per call than a call is wort…; email: MAIRO · "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $1708 spent, 671 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth (EXPIRED); Creative #1 in "Coastal Air HVAC — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Coastal Air HVAC — Enquiries is costing more per call than a call is wort…; email: MAIRO · "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth; sms: MAIRO: Creative #1 in Coastal Air HVAC — Enquiries is wearing out. Open MAIRO to… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $2042 spent, 751 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Creative #1 in "Coastal Air HVAC — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $2458 spent, 856 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["click_to_call_native_call_placed"] | Calls from "Coastal Air HVAC — Enquiries" have stopped arriving (PENDING) | none | sms: MAIRO: Calls from Coastal Air HVAC — Enquiries have stopped arriving. Something …; email: MAIRO · Calls from "Coastal Air HVAC — Enquiries" have stopped arriving |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call</summary>

```json
{
  "noticed": "Each call from Creative #2 costs $270.82. From Creative #1 it's $67.71.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in calls more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in calls. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$270.82",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 calls",
      "value": "1"
    },
    {
      "label": "Creative #1 calls",
      "value": "4"
    },
    {
      "label": "Cost per call, Creative #1",
      "value": "$67.71",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-hvac-b-manual-c1",
      "externalAdId": "simc_hvac_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Coastal Air HVAC — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call</summary>

```json
{
  "noticed": "Each call from Creative #2 costs $291.65. From Creative #1 it's $48.61.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in calls more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in calls. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$291.65",
      "advancedLabel": "Creative #2 spend (7d)"
    },
    {
      "label": "Creative #2 calls",
      "value": "1"
    },
    {
      "label": "Creative #1 calls",
      "value": "6"
    },
    {
      "label": "Cost per call, Creative #1",
      "value": "$48.61",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-hvac-b-manual-c1",
      "externalAdId": "simc_hvac_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Coastal Air HVAC — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Coastal Air HVAC — Enquiries"</summary>

```json
{
  "noticed": "“AC repair, AC replacement” brought 6 leads at $48.61 each in the last 7 days. “AC repair and more in Tampa” brought 1 lead at $291.65 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“AC repair, AC replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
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
      "value": "$48.61"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$291.65"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$583.30"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-hvac-b-manual-c1",
      "basedOnCampaignAdId": "cmxpa693t00068r7de3ui7e3b",
      "basedOnLabel": "Creative #1",
      "campaignName": "Coastal Air HVAC — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth</summary>

```json
{
  "noticed": "This week each call cost $291.66 — the most one can cost without losing money is $81.",
  "whyItMatters": "A call is worth about $81 to you: 40% of calls become customers, and each customer leaves $202.50 before advertising. Above that, every call loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $83.33 to $58 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.",
  "impact": "About $177.31 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per call (7 days)",
      "value": "$291.66",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a call can cost",
      "value": "$81",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$583.31",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-hvac-b-manual-c1",
      "platformCampaignId": "cmxpa693v00088r7dubevyl4l",
      "externalCampaignId": "simc_hvac_B_manual",
      "campaignName": "Coastal Air HVAC — Enquiries",
      "fromCents": 8333,
      "toCents": 5800
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #1 in "Coastal Air HVAC — Enquiries" is wearing out</summary>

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
      "mairoCampaignId": "zz-eval-sim-hvac-b-manual-c1",
      "basedOnCampaignAdId": "cmxpa693t00068r7de3ui7e3b",
      "basedOnLabel": "Creative #1",
      "campaignName": "Coastal Air HVAC — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Calls from "Coastal Air HVAC — Enquiries" have stopped arriving</summary>

```json
{
  "noticed": "145 people clicked this week and no call was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
  "whyItMatters": "When people keep tapping and the calls stop, the number, the line or the Page's call settings are usually the problem — and the budget keeps paying for taps that can't reach you.",
  "recommendation": "Ring the number on your ad yourself now and check it gets through — and that your Facebook Page's opening hours are right, since Meta shows call ads when you say you answer. MAIRO won't raise spend on this campaign until calls come in again.",
  "impact": "Finding a broken form or connection the same day saves the rest of the week's budget.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Clicks, last 7 days",
      "value": "145"
    },
    {
      "label": "Calls, last 7 days",
      "value": "0"
    },
    {
      "label": "Calls expected at the usual rate",
      "value": "3"
    }
  ],
  "changes": [
    {
      "type": "guide",
      "label": "Open the campaign",
      "href": "/dashboard/campaigns/zz-eval-sim-hvac-b-manual-c1"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [INFO] Calls from "Coastal Air HVAC — Enquiries" have stopped arriving — Ring the number on your ad yourself now and check it gets through — and that your Facebook Page's opening hours are right, since Meta shows call ads when you say you answer. MAIRO won't raise spend on this campaign until calls come in again.
- [INFO] "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth — Lower the daily budget from $83.33 to $58 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.
- [INFO] "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth — Lower the daily budget from $83.33 to $58 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.
- [ATTENTION] Creative #1 in "Coastal Air HVAC — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Coastal Air HVAC — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [INFO] "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth — Lower the daily budget from $83.33 to $58 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.
- [OPPORTUNITY] Test a new version of your best ad in "Coastal Air HVAC — Enquiries" — Add a new version written by MAIRO from Creative #1 (“AC repair, AC replacement”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.
- [URGENT] "Coastal Air HVAC — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.
- [ATTENTION] Fewer visitors from "Coastal Air HVAC — Enquiries" are getting in touch — Have MAIRO analyze the landing page, and check it on your own phone.
- [ATTENTION] Cost per lead is rising on "Coastal Air HVAC — Enquiries" — Creative #2 is taking 50% of the budget but bringing 0% of the leads. Reduce what it gets.
- [ATTENTION] Creative #2 in "Coastal Air HVAC — Enquiries" costs 6× as much per call — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.
- [ATTENTION] Creative #2 in "Coastal Air HVAC — Enquiries" costs 4× as much per call — Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Coastal Air HVAC — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Coastal Air HVAC — Enquiries” is approved and running”

```text
“Coastal Air HVAC — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $83.33 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-hvac-b-manual-c1

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Coastal Air HVAC — Enquiries is costing more per call than a call is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth”

```text
"Coastal Air HVAC — Enquiries" is costing more per call than a call is worth

This week each call cost $145.83 — the most one can cost without losing money is $81. A call is worth about $81 to you: 40% of calls become customers, and each customer leaves $202.50 before advertising. Above that, every call loses money, however good the campaign looks on Meta. Lower the daily budget from $83.33 to $58 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Coastal Air HVAC — Enquiries is costing more per call than a call is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Coastal Air HVAC — Enquiries" is costing more per call than a call is worth”

```text
"Coastal Air HVAC — Enquiries" is costing more per call than a call is worth

This week each call cost $194.44 — the most one can cost without losing money is $81. A call is worth about $81 to you: 40% of calls become customers, and each customer leaves $202.50 before advertising. Above that, every call loses money, however good the campaign looks on Meta. Lower the daily budget from $83.33 to $58 while the weaker ads are replaced and the form is tightened — then raise it again once calls cost under $81.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Coastal Air HVAC — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
- **SMS** 

```text
MAIRO: Calls from Coastal Air HVAC — Enquiries have stopped arriving. Something may be broken — open MAIRO to check.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · Calls from "Coastal Air HVAC — Enquiries" have stopped arriving”

```text
Calls from "Coastal Air HVAC — Enquiries" have stopped arriving

145 people clicked this week and no call was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due. When people keep tapping and the calls stop, the number, the line or the Page's call settings are usually the problem — and the budget keeps paying for taps that can't reach you. Ring the number on your ad yourself now and check it gets through — and that your Facebook Page's opening hours are right, since Meta shows call ads when you say you answer. MAIRO won't raise spend on this campaign until calls come in again.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Coastal Air HVAC in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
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
    "spendCents": 58331,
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
    "cpcCents": 402,
    "cpmCents": 2564,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $583 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: calls from \"Coastal Air HVAC — Enquiries\" have stopped arriving.",
    "advanced": "This was a tougher week for your campaigns. You spent $583 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: calls from \"Coastal Air HVAC — Enquiries\" have stopped arriving.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "decision:cmxotvmol00268r7dphmjvxbz",
      "title": "Calls from \"Coastal Air HVAC — Enquiries\" have stopped arriving",
      "happened": "145 people clicked this week and no call was recorded. At this campaign's usual rate (13 from 668 clicks over the three weeks before) about 3 were due.",
      "happenedAdvanced": "0 calls on 145 clicks (7d); baseline 13/668 clicks (21d) → 2.8 expected.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "When people keep tapping and the calls stop, the number, the line or the Page's call settings are usually the problem — and the budget keeps paying for taps that can't reach you.",
      "recommendation": "Ring the number on your ad yourself now and check it gets through — and that your Facebook Page's opening hours are right, since Meta shows call ads when you say you answer. MAIRO won't raise spend on this campaign until calls come in again.",
      "decisionId": "cmxotvmol00268r7dphmjvxbz",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-hvac-b-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Coastal Air HVAC

Advertising spend                     $1,167
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $389

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $1,167  (Meta)
Leads reported                        3  (Meta)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $389
Most a lead can cost (break-even)     $81
Likely customers                      1.2
Likely revenue                        $540
Likely profit after advertising       -$924

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            4
You approved                          0
Problems MAIRO caught                 5
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4
Best platform                         not enough data

Recommended next month                $933
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising cost more than it brought back this month, so MAIRO suggests easing off while it works out what is not landing rather than spending more on it.

Summary
You spent $1,167 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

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
| Coastal Air HVAC | fallback | CALLS | OUTCOME_LEADS | QUALITY_CALL | PHONE_CALL | none | — | The problem, Local, How it works | IMPROVEMENTS |

## Raw outputs

Everything above is quoted from the JSON files in `evals/runs/call-ads-2026-12-15/` (one folder per scenario: 01 free plan, 02 strategy, 03 campaign plan, 04 creatives, 05 money, 06 build, 07 after launch, sim/08 thirty days). Screenshots of each review and launch screen are beside them.
