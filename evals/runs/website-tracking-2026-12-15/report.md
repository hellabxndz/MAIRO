# MAIRO intelligence evaluation — founder's report

Run `website-tracking-2026-12-15` · code `93ce62d98a` · Meta Graph API v25.0 · started 2026-12-15T23:57:07Z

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

**The med spa and the clothing shop are fixed. Overall: 69/100 (baseline 32); Meta campaign configuration moves from 75 to 85.**

This run repeats the two businesses that sell or take enquiries on their own website, on the same scenario data. Neither had a Meta pixel, so Meta had nothing to optimize a booking or a sale towards. Both were built as `OUTCOME_TRAFFIC` / `LINK_CLICKS`, and both would have gone live paying for clicks.

## Med spa: a form instead of an untracked website

MAIRO's strategy now writes:

> "Your website doesn't report enquiries to Meta yet, so a campaign sending people there could only be optimized for clicks. A quick form counts every enquiry, so Meta looks for people who will actually get in touch. Once tracking works on your site, you can send people there instead."

The recorded build:
- Instant form created on the Page.
- `OUTCOME_LEADS`, ad set `LEAD_GENERATION` / `ON_AD` with the Page.
- Ages 25–55, 15-mile radius, `PAUSED`.

The review keeps Meta's cosmetic-treatment guidance. Over the simulated month:
- Day 7: the expensive ad is paused.
- Day 14: "costing more per lead than a lead is worth" ($132 break-even), and the junk-lead alert.
- Day 21: fatigue.
- Day 30: the leads-not-qualified alert is still open. The leads-stopped alert did not fire for the med spa this run.

## Shop: never live as clicks, rebuilt for purchases when tracking works

- **At build (no pixel):** `OUTCOME_TRAFFIC` / `LINK_CLICKS`, created switched off. Meta can't optimize for a sale it can't see. The purchase gate holds it from going live, and the review now tells the owner it will be rebuilt.
- **On the day tracking works** (simulated: pixel active, purchases with value verified, launch approved), MAIRO's real go-live sent to Meta:
  1. `POST /act/campaigns` with `objective: OUTCOME_SALES`
  2. `POST /act/adsets` with `optimization_goal: OFFSITE_CONVERSIONS` and `promoted_object: { pixel_id, custom_event_type: PURCHASE }`
  3. the image, creative and ad, `PAUSED`
  4. the old click campaign, `status: DELETED`
  5. the new ad, ad set and campaign switched to `ACTIVE`
- **Recorded in MAIRO Activity** as "Rebuilt as a sales campaign", with the reason.
- **Safeguards:** a failed rebuild keeps the original and holds the launch, and a campaign that has been live is never replaced (`check:website-tracking`, 6 checks).

## Scorecard change

| Area | Before | Now | Why |
|---|---|---|---|
| Meta campaign configuration | 75 | **85** | All 7 businesses now run on, or wait for, a configuration that optimizes for their real result: four instant-form lead ads, the med spa's form, the call ad, and the shop's sales campaign once tracking works. Not higher because nothing has been validated on a real ad account. |

All other areas are unchanged. Overall = 900 / 13 = **69.2 → 69 / 100**.

## Limits

- The 30-day simulation is built for lead businesses. For the shop it reports purchases as 0 and sends a "first enquiry" email, which are artifacts of the simulation, not MAIRO's behaviour. The `.example` website "won't open" for the same reason.
- The shop's pixel and purchases are simulated.
- The AI still wasn't graded (no Anthropic key), and Meta acceptance is unverified, as in the earlier runs.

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
  "budgetWhy": "$133/day gives room to test two new-customer audiences against each other and still run reminder ads. A lead is worth about $132 to you — a $550 job leaves $330 before ads, and about 40% of enquiries become customers. MAIRO keeps the cost per lead under that; at $133 a day the campaign needs about 1 lead a day to pay for itself.",
  "audience": {
    "summary": "Women 28-55 interested in skincare. Aesthetic treatments are mostly booked by adults 25–55 near the clinic; Meta widens from who books.",
    "location": "Scottsdale, Arizona",
    "ageMin": 25,
    "ageMax": 55,
    "interests": []
  },
  "campaignType": "LEAD_FORM",
  "campaignTypeWhy": "Your website doesn't report enquiries to Meta yet, so a campaign sending people there could only be optimized for clicks. A quick form counts every enquiry, so Meta looks for people who will actually get in touch. Once tracking works on your site, you can send people there instead.",
  "product": "Botox, dermal fillers, laser hair removal and HydraFacials",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show the clinic, the practitioner and how a visit feels — calm, professional, real. Explain what a treatment involves rather than promising a result, and make booking the next step. Meta restricts ads for cosmetic treatments: no before-and-after images that imply a guaranteed result, nothing that points at a person's body or flaws (\"Tired of wrinkles?\"), and prescription treatments such as Botox promoted only as a service of your clinic, to people 18+. Show the experience, the practitioner and the place.",
  "concepts": [
    {
      "title": "Meet the practitioner",
      "description": "A short video of your practitioner explaining what a first visit at Glow Aesthetics Med Spa involves.",
      "format": "video"
    },
    {
      "title": "Treatment explained",
      "description": "One treatment you offer (Botox), what it is and how long it takes — no before-and-after.",
      "format": "image"
    },
    {
      "title": "Inside the clinic",
      "description": "A carousel of the treatment rooms, the team and the welcome — what a client sees.",
      "format": "carousel"
    }
  ],
  "hooks": [
    "Botox in Scottsdale, Arizona at Glow Aesthetics Med Spa.",
    "What to expect at your first visit to Glow Aesthetics Med Spa.",
    "Book a consultation at Glow Aesthetics Med Spa."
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"services":["Botox","Fillers","Laser hair removal","HydraFacial"],"contactMethods":["Online booking"]}`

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
Industry guidance (MAIRO): Aesthetic treatments are mostly booked by adults 25–55 near the clinic; Meta widens from who books. Show the clinic, the practitioner and how a visit feels — calm, professional, real. Explain what a treatment involves rather than promising a result, and make booking the next step. Meta policy: Meta restricts ads for cosmetic treatments: no before-and-after images that imply a guaranteed result, nothing that points at a person's body or flaws ("Tired of wrinkles?"), and prescription treatments such as Botox promoted only as a service of your clinic, to people 18+. Show the experience, the practitioner and the place.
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
Website tracking isn't working yet: for leads, use a quick form (LEAD_FORM) rather than the website — Meta can't see website enquiries without it.
The owner's economics (calculated by MAIRO, use as given): A lead is worth about $132 to you — a $550 job leaves $330 before ads, and about 40% of enquiries become customers. MAIRO keeps the cost per lead under that; at $133 a day the campaign needs about 1 lead a day to pay for itself.
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (LEADS).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: Meta has extra rules for this kind of business; recommendation: There's no approved picture yet

Special ad category chosen: `none` (expected for this industry: `none`). Niche MAIRO classifies it as: `beauty` (Salon, barber or spa).

<details><summary>Form posted to createCampaignAction (planFormEntries)</summary>

```json
{
  "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
  "objective": "LEADS",
  "dailyBudget": "133.00",
  "budgetType": "DAILY",
  "platforms": "META",
  "destinationType": "LEAD_FORM",
  "messageChannel": "MESSENGER",
  "formAuthor": "MAIRO",
  "leadFormDelivery": "META_NATIVE",
  "geoKey": "2421836",
  "geoLabel": "Scottsdale, Arizona",
  "geoRadius": "15",
  "ageMin": "25",
  "ageMax": "55",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "SERVICE",
  "offering": "Botox, dermal fillers, laser hair removal and HydraFacials",
  "targetAudience": "Women 28-55 interested in skincare. Aesthetic treatments are mostly booked by adults 25–55 near the clinic; Meta widens from who books."
}
```
</details>

**Build through the real app:** built → `/dashboard/campaigns`; steps: signed in → review shown → built → /dashboard/campaigns; page errors: 0

⬜ RECORDED REQUEST to the stand-in for Meta (nothing reached Meta) — every write MAIRO sent:

- `POST /eval-page/leadgen_forms`

```json
{
  "name": "Glow Aesthetics Med Spa enquiries",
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
      "key": "service",
      "label": "What are you booking?"
    },
    {
      "type": "CUSTOM",
      "key": "timing",
      "label": "When suits you?",
      "options": [
        {
          "key": "This week",
          "value": "This week"
        },
        {
          "key": "Next week",
          "value": "Next week"
        },
        {
          "key": "Later this month",
          "value": "Later this month"
        },
        {
          "key": "I'm flexible",
          "value": "I'm flexible"
        }
      ]
    }
  ],
  "context_card": {
    "title": "Book an appointment at Glow Aesthetics Med Spa",
    "content": [
      "Tell us what you're after and we'll find you a slot."
    ],
    "button_text": "Continue",
    "style": "PARAGRAPH_STYLE"
  },
  "thank_you_page": {
    "title": "Thanks",
    "body": "Thanks — we'll message you with times.",
    "button_type": "NONE"
  },
  "access_token": "[redacted]"
}
```
- `POST /act_eval/campaigns`

```json
{
  "access_token": "[redacted]",
  "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
  "objective": "OUTCOME_LEADS",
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
  "campaign_id": "sim_cmp_045823002",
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
          "radius": 15,
          "distance_unit": "mile"
        }
      ]
    },
    "age_min": 25,
    "age_max": 55,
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
      "image_hash": "hash047014004",
      "link": "https://www.facebook.com/eval-page",
      "message": "Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. For women 28-55 interested in skincare. Pick a time that suits you.",
      "name": "Botox and more in Scottsdale",
      "call_to_action": {
        "type": "SIGN_UP",
        "value": {
          "lead_gen_form_id": "sim_form_045787001"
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
  "adset_id": "sim_set_045840003",
  "creative": {
    "creative_id": "sim_cre_047018005"
  },
  "status": "PAUSED",
  "access_token": "[redacted]"
}
```
After launch (MAIRO's lead form + finishHalfBuilt): _SIMULATED: owner approved one placeholder picture carrying MAIRO's suggested-ad words ("Local"). Real pictures need the image model, unavailable here._ _EVAL NOTE: the hosted form link was switched from the local http://localhost address to the production https://www.mairo.io address MAIRO uses live._

Campaign state afterwards:

```json
[
  {
    "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
    "objective": "LEADS",
    "status": "PENDING_REVIEW",
    "destinationType": "LEAD_FORM",
    "platform": [
      {
        "status": "PENDING_REVIEW",
        "externalCampaignId": "sim_cmp_045823002",
        "externalAdGroupId": "sim_set_045840003",
        "externalAdId": "sim_ad_047019006",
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
    "campaign_id": "sim_cmp_045823002",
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
      "age_max": 55,
      "targeting_automation": {
        "advantage_audience": 0
      }
    }
  },
  "adCreative": {
    "name": "Botox, dermal fillers, laser hair removal and HydraFacials — Enquiries, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://www.mairo.io/f/00d9b3ba3ace\",\"message\":\"Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona.\\n\\nFor women 28-55 interested in skincare. Pick a time that suits you.\",\"name\":\"Botox and more in Scottsdale\",\"call_to_action\":{\"type\":\"BOOK_TRAVEL\",\"value\":{\"link\":\"https://www.mairo.io/f/00d9b3ba3ace\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | Local | Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. | For women 28-55 interested in skincare. Pick a time that suits you. | Botox and more in Scottsdale | Book now (BOOK_TRAVEL) | Picture of your work in the area | Tells nearby people this is for them; for service businesses, nearness is often the deciding fact. |
| 2 | The problem | Fine lines and uneven skin? Botox, dermal fillers, laser hair removal and HydraFacials in Scottsdale, Arizona. | For women 28-55 interested in skincare. Pick a time that suits you. | Botox, dermal fillers | Book now (BOOK_TRAVEL) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 3 | How it works | What to expect from botox, dermal fillers, laser hair removal and HydraFacials — in plain words. | For women 28-55 interested in skincare. Pick a time that suits you. | Botox: what to expect | Book now (BOOK_TRAVEL) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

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

### 5. Thirty simulated days through MAIRO's daily review

#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); autopilot) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $67 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Glow Aesthetics Med Spa — Enquiries" and it's running now.…; email: MAIRO · “Glow Aesthetics Med Spa — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $333 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $867 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 4× as much per lead (APPLIED) | POST /simc_med_spa_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 4× as much per lead; email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $1267 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 6× as much per lead (APPLIED); Test a new version of your best ad in "Glow Aesthetics Med Spa — Enquiries" (PENDING) | POST /simc_med_spa_B_autopilot_ad1 {"access_token":"[redacted]","status":"PAUSED"} | email: MAIRO · MAIRO made a change: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 6× as much per lead |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $1800 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Test a new version of your best ad in "Glow Aesthetics Med Spa — Enquiries" (EXPIRED); "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth (APPLIED); Most of your recent leads weren't a fit (PENDING) | POST /simc_med_spa_B_autopilot {"access_token":"[redacted]","daily_budget":9300} | email: MAIRO · MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $2733 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Glow Aesthetics Med Spa — Enquiries" is wearing out (PENDING) | POST /simc_med_spa_B_autopilot {"access_token":"[redacted]","daily_budget":6500} | email: MAIRO · MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth; sms: MAIRO: Creative #1 in Glow Aesthetics Med Spa — Enquiries is wearing out. Open M…; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $3267 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Glow Aesthetics Med Spa — Enquiries" is wearing out (EXPIRED) | POST /simc_med_spa_B_autopilot {"access_token":"[redacted]","daily_budget":4600} | email: MAIRO · MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth |
| 30 | Month end: evaluate the month and plan the next. | $3933 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $433.32. From Creative #1 it's $108.33.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$433.32",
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
      "value": "$108.33",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-med-spa-b-autopilot-c1",
      "externalAdId": "simc_med_spa_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Glow Aesthetics Med Spa — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $466.66. From Creative #1 it's $77.78.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$466.66",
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
      "value": "$77.78",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-med-spa-b-autopilot-c1",
      "externalAdId": "simc_med_spa_B_autopilot_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries"
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Creative #2 in Glow Aesthetics Med Spa — Enquiries",
      "before": "Running",
      "after": "Paused",
      "ok": true,
      "error": null
    }
  ]
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Glow Aesthetics Med Spa — Enquiries"</summary>

```json
{
  "noticed": "“Botox and more in Scottsdale” brought 6 leads at $77.78 each in the last 7 days. “Botox, dermal fillers” brought 1 lead at $466.66 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Botox and more in Scottsdale”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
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
      "value": "$77.78"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$466.66"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$933.32"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-med-spa-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxpd2w2s0007nw7dbyd5p2cd",
      "basedOnLabel": "Creative #1",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth</summary>

```json
{
  "noticed": "This week each lead cost $466.66 — the most one can cost without losing money is $132.",
  "whyItMatters": "A lead is worth about $132 to you: 40% of leads become customers, and each customer leaves $330 before advertising. Above that, every lead loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $65 to $46 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132.",
  "impact": "About $133 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per lead (7 days)",
      "value": "$466.66",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a lead can cost",
      "value": "$132",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$933.31",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-med-spa-b-autopilot-c1",
      "platformCampaignId": "cmxpd2w2t0009nw7d7yn3n7d7",
      "externalCampaignId": "simc_med_spa_B_autopilot",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries",
      "fromCents": 6500,
      "toCents": 4600
    }
  ],
  "automationAction": null,
  "result": [
    {
      "label": "Glow Aesthetics Med Spa — Enquiries — daily budget",
      "before": "$65/day",
      "after": "$46/day",
      "ok": true,
      "error": null
    }
  ]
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

<details><summary>MAIRO's exact recommendation: Creative #1 in "Glow Aesthetics Med Spa — Enquiries" is wearing out</summary>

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
      "mairoCampaignId": "zz-eval-sim-med-spa-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxpd2w2s0007nw7dbyd5p2cd",
      "basedOnLabel": "Creative #1",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries"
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
- [ATTENTION] Website enquiries aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Glow Aesthetics Med Spa — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $65 to $46 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132.
- [ATTENTION] Website enquiries aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Glow Aesthetics Med Spa — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $93 to $65 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132.
- [ATTENTION] Website enquiries aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [ATTENTION] Creative #1 in "Glow Aesthetics Med Spa — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Glow Aesthetics Med Spa — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Glow Aesthetics Med Spa — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Glow Aesthetics Med Spa — Enquiries” is approved and running”

```text
“Glow Aesthetics Med Spa — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $133.33 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-med-spa-b-autopilot-c1

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 4× as much per lead”

```text
MAIRO made a change: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 4× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Glow Aesthetics Med Spa — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 6× as much per lead”

```text
MAIRO made a change: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 6× as much per lead

Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth”

```text
MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth

Lower the daily budget from $133.33 to $93 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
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
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth”

```text
MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth

Lower the daily budget from $93 to $65 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Glow Aesthetics Med Spa — Enquiries is wearing out. Open MAIRO to refresh the ad.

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
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth”

```text
MAIRO made a change: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth

Lower the daily budget from $65 to $46 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132. Every change is in MAIRO Activity, with the reason.

See what changed: http://localhost:3200/dashboard/activity

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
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
    "spendCents": 93331,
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
    "cpcCents": 644,
    "cpmCents": 4102,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $933 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: \"Glow Aesthetics Med Spa — Enquiries\" sends people to a page that won't open. MAIRO made 1 change during the week.",
    "advanced": "This was a tougher week for your campaigns. You spent $933 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: \"Glow Aesthetics Med Spa — Enquiries\" sends people to a page that won't open. MAIRO made 1 change during the week.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "cmxotvmqc004cnw7dapkka9m6",
      "title": "\"Glow Aesthetics Med Spa — Enquiries\" sends people to a page that won't open",
      "happened": "MAIRO tried to open the page and couldn't: The page didn't answer. It may be down, or blocking automated checks.",
      "happenedAdvanced": "Probe failed (unreachable).",
      "metric": "Landing page",
      "before": null,
      "now": "Unreachable",
      "interpretation": "Most people who click an ad on Facebook or Instagram are on a phone. Every click that lands on a broken page is paid for and wasted.",
      "recommendation": "Check the link — pause the campaign if the page stays down.",
      "decisionId": null,
      "action": {
        "label": "Analyze website",
        "href": "/dashboard/business"
      },
      "campaignId": "zz-eval-sim-med-spa-b-autopilot-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "cmxotvmqf004dnw7dagyrofq7",
      "title": "Website enquiries aren't being tracked",
      "happened": "1 campaign send people to your website, but there's no Meta pixel set up to record what they do there.",
      "happenedAdvanced": "No TrackingPixel for this account.",
      "metric": "Pixel events",
      "before": null,
      "now": "No pixel",
      "interpretation": "Without tracking, Meta can't tell which clicks became customers — so it can't find more of them, and results here stay blank.",
      "recommendation": "Finish tracking setup — MAIRO walks you through it.",
      "decisionId": null,
      "action": {
        "label": "Check tracking",
        "href": "/dashboard/tracking"
      },
      "campaignId": null,
      "severity": "ATTENTION"
    },
    {
      "insightId": "decision:cmxotvmoo003ynw7dx9holqqr",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmoo003ynw7dx9holqqr",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-med-spa-b-autopilot-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Glow Aesthetics Med Spa

Advertising spend                     $1,867
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $622

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $1,867  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $622
Most a lead can cost (break-even)     $132
Likely customers                      1.2
Likely revenue                        $660
Likely profit after advertising       -$1,471

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    2
Recommendations MAIRO made            6
You approved                          0
Problems MAIRO caught                 16
Campaigns created on Meta             0
Experiments run                       3
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $1,867
Your Performance Coach is looking into lead quality ("most leads aren't turning out to be good ones"), so MAIRO suggests holding the budget steady until that's understood — more budget would mostly buy more of the same leads.

Summary
You spent $1,867 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made 2 changes, each recorded with the numbers behind it.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $67 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Glow Aesthetics Med Spa — Enquiries" and it's running now.…; email: MAIRO · “Glow Aesthetics Med Spa — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $333 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $867 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 4× as much per lead (PENDING) | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $1267 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 4× as much per lead (EXPIRED); Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 6× as much per lead (PENDING); Test a new version of your best ad in "Glow Aesthetics Med Spa — Enquiries" (PENDING) | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $1800 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 6× as much per lead (EXPIRED); Test a new version of your best ad in "Glow Aesthetics Med Spa — Enquiries" (EXPIRED); "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth (PENDING); Most of your recent leads weren't a fit (PENDING) | none | sms: MAIRO: Glow Aesthetics Med Spa — Enquiries is costing more per lead than a lead …; email: MAIRO · "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $2733 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth (EXPIRED); Most of your recent leads weren't a fit (EXPIRED); Creative #1 in "Glow Aesthetics Med Spa — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Glow Aesthetics Med Spa — Enquiries is costing more per lead than a lead …; email: MAIRO · "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth; sms: MAIRO: most of your recent leads weren't a fit. Open MAIRO for the fix.  Reply S…; email: MAIRO · Most of your recent leads weren't a fit; sms: MAIRO: Creative #1 in Glow Aesthetics Med Spa — Enquiries is wearing out. Open M… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $3267 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Glow Aesthetics Med Spa — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $3933 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |

<details><summary>MAIRO's exact recommendation: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 4× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $433.32. From Creative #1 it's $108.33.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$433.32",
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
      "value": "$108.33",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-med-spa-b-manual-c1",
      "externalAdId": "simc_med_spa_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Creative #2 in "Glow Aesthetics Med Spa — Enquiries" costs 6× as much per lead</summary>

```json
{
  "noticed": "Each lead from Creative #2 costs $466.66. From Creative #1 it's $77.78.",
  "whyItMatters": "Every dollar Creative #2 spends is a dollar Creative #1 could have spent bringing in leads more cheaply.",
  "recommendation": "Switch off Creative #2. Meta moves its share of the budget to the other ads in the campaign by itself, so nothing else needs changing.",
  "impact": "More of this campaign's budget goes to the ads that are bringing in leads. You can switch Creative #2 back on at any time.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Creative #2 spent",
      "value": "$466.66",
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
      "value": "$77.78",
      "advancedLabel": "Creative #1 CPA"
    }
  ],
  "changes": [
    {
      "type": "pause-ad",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-med-spa-b-manual-c1",
      "externalAdId": "simc_med_spa_B_manual_ad1",
      "adLabel": "Creative #2",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: Test a new version of your best ad in "Glow Aesthetics Med Spa — Enquiries"</summary>

```json
{
  "noticed": "“Botox and more in Scottsdale” brought 6 leads at $77.78 each in the last 7 days. “Botox, dermal fillers” brought 1 lead at $466.66 each.",
  "whyItMatters": "The winning ad will wear out as the same people see it again. A new version of what's already working is the most likely way to find the next winner.",
  "recommendation": "Add a new version written by MAIRO from Creative #1 (“Botox and more in Scottsdale”): a different opening line on the same idea and picture. It runs beside the winner, and Meta favours whichever does better.",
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
      "value": "$77.78"
    },
    {
      "label": "Creative #2: cost per lead",
      "value": "$466.66"
    },
    {
      "label": "Spent on these ads this week",
      "value": "$933.32"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-med-spa-b-manual-c1",
      "basedOnCampaignAdId": "cmxpd2tq50006mn7dvuzpm2f1",
      "basedOnLabel": "Creative #1",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

<details><summary>MAIRO's exact recommendation: "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth</summary>

```json
{
  "noticed": "This week each lead cost $466.66 — the most one can cost without losing money is $132.",
  "whyItMatters": "A lead is worth about $132 to you: 40% of leads become customers, and each customer leaves $330 before advertising. Above that, every lead loses money, however good the campaign looks on Meta.",
  "recommendation": "Lower the daily budget from $133.33 to $93 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132.",
  "impact": "About $282.31 a week less spent at a loss.",
  "risk": "LOW",
  "confidence": "MEDIUM",
  "evidence": [
    {
      "label": "Cost per lead (7 days)",
      "value": "$466.66",
      "advancedLabel": "CPA (7d)"
    },
    {
      "label": "Most a lead can cost",
      "value": "$132",
      "advancedLabel": "Break-even CPA (your numbers)"
    },
    {
      "label": "Spent this week",
      "value": "$933.31",
      "advancedLabel": "Spend (7d)"
    }
  ],
  "changes": [
    {
      "type": "set-budget",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-med-spa-b-manual-c1",
      "platformCampaignId": "cmxpd2tq60008mn7dihesemg1",
      "externalCampaignId": "simc_med_spa_B_manual",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries",
      "fromCents": 13333,
      "toCents": 9300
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

<details><summary>MAIRO's exact recommendation: Creative #1 in "Glow Aesthetics Med Spa — Enquiries" is wearing out</summary>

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
      "mairoCampaignId": "zz-eval-sim-med-spa-b-manual-c1",
      "basedOnCampaignAdId": "cmxpd2tq50006mn7dvuzpm2f1",
      "basedOnLabel": "Creative #1",
      "campaignName": "Glow Aesthetics Med Spa — Enquiries"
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
- [ATTENTION] Website enquiries aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Glow Aesthetics Med Spa — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $133.33 to $93 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132.
- [ATTENTION] Website enquiries aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Glow Aesthetics Med Spa — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [INFO] Most of your recent leads weren't a fit — Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.
- [INFO] "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth — Lower the daily budget from $133.33 to $93 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132.
- [ATTENTION] Website enquiries aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [ATTENTION] Creative #1 in "Glow Aesthetics Med Spa — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Glow Aesthetics Med Spa — Enquiries" is over your cost-per-lead target — Hold the budget, and look at which ad is driving the cost before spending more.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Glow Aesthetics Med Spa — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Glow Aesthetics Med Spa — Enquiries” is approved and running”

```text
“Glow Aesthetics Med Spa — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $133.33 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-med-spa-b-manual-c1

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Glow Aesthetics Med Spa — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Glow Aesthetics Med Spa — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth”

```text
"Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $233.33 — the most one can cost without losing money is $132. A lead is worth about $132 to you: 40% of leads become customers, and each customer leaves $330 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $133.33 to $93 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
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
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Glow Aesthetics Med Spa — Enquiries is costing more per lead than a lead is worth. Open MAIRO to approve the fix.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · "Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth”

```text
"Glow Aesthetics Med Spa — Enquiries" is costing more per lead than a lead is worth

This week each lead cost $311.10 — the most one can cost without losing money is $132. A lead is worth about $132 to you: 40% of leads become customers, and each customer leaves $330 before advertising. Above that, every lead loses money, however good the campaign looks on Meta. Lower the daily budget from $133.33 to $93 while the weaker ads are replaced and the form is tightened — then raise it again once leads cost under $132.

See the fix: http://localhost:3200/dashboard/decisions

— MAIRO
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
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
You're getting this because you manage Glow Aesthetics Med Spa in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Glow Aesthetics Med Spa — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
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
    "spendCents": 93331,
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
    "cpcCents": 644,
    "cpmCents": 4102,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a tougher week for your campaigns. You spent $933 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: \"Glow Aesthetics Med Spa — Enquiries\" sends people to a page that won't open.",
    "advanced": "This was a tougher week for your campaigns. You spent $933 and got 0 leads, after 3 the week before. MAIRO also spotted something worth a look: \"Glow Aesthetics Med Spa — Enquiries\" sends people to a page that won't open.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "cmxotvmp80037mn7d7cpqluhh",
      "title": "\"Glow Aesthetics Med Spa — Enquiries\" sends people to a page that won't open",
      "happened": "MAIRO tried to open the page and couldn't: The page didn't answer. It may be down, or blocking automated checks.",
      "happenedAdvanced": "Probe failed (unreachable).",
      "metric": "Landing page",
      "before": null,
      "now": "Unreachable",
      "interpretation": "Most people who click an ad on Facebook or Instagram are on a phone. Every click that lands on a broken page is paid for and wasted.",
      "recommendation": "Check the link — pause the campaign if the page stays down.",
      "decisionId": null,
      "action": {
        "label": "Analyze website",
        "href": "/dashboard/business"
      },
      "campaignId": "zz-eval-sim-med-spa-b-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "cmxotvmpb0038mn7dhjfpwua7",
      "title": "Website enquiries aren't being tracked",
      "happened": "1 campaign send people to your website, but there's no Meta pixel set up to record what they do there.",
      "happenedAdvanced": "No TrackingPixel for this account.",
      "metric": "Pixel events",
      "before": null,
      "now": "No pixel",
      "interpretation": "Without tracking, Meta can't tell which clicks became customers — so it can't find more of them, and results here stay blank.",
      "recommendation": "Finish tracking setup — MAIRO walks you through it.",
      "decisionId": null,
      "action": {
        "label": "Check tracking",
        "href": "/dashboard/tracking"
      },
      "campaignId": null,
      "severity": "ATTENTION"
    },
    {
      "insightId": "decision:cmxotvmos0033mn7dtx3n5ws0",
      "title": "Most of your recent leads weren't a fit",
      "happened": "You marked 6 of your last 9 leads as not a fit or spam.",
      "happenedAdvanced": "6/9 marked leads LOST or SPAM (30 days); 3 good.",
      "metric": null,
      "before": null,
      "now": null,
      "interpretation": "A lead that can't become a customer costs the same as one that can. Cheap leads that go nowhere are the most expensive kind.",
      "recommendation": "Add two qualifying questions to your form — what the job is and when they need it — so people who aren't ready filter themselves out, and say your service area and starting price in the ad. MAIRO won't raise spend until more of your leads are good.",
      "decisionId": "cmxotvmos0033mn7dtx3n5ws0",
      "action": {
        "label": "See the fix",
        "href": "/dashboard/decisions"
      },
      "campaignId": "zz-eval-sim-med-spa-b-manual-c1",
      "severity": "URGENT"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Glow Aesthetics Med Spa

Advertising spend                     $1,867
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $622

Your results (leads and appointments — your campaigns aim for enquiries)
Advertising spend                     $1,867  (Meta)
Leads reported                        3  (MAIRO counted)
Qualified leads                       not known
Booked appointments                   not known
Confirmed customers                   not known
Cost per qualified lead               not known
Customer acquisition cost             not known
Verified sales revenue                not known
Return on ad spend                    not known

Did it make money? (ESTIMATE from your own numbers — no sales confirmed)
Cost per lead                         $622
Most a lead can cost (break-even)     $132
Likely customers                      1.2
Likely revenue                        $660
Likely profit after advertising       -$1,471

What MAIRO did
Ads running this month                0
Campaigns paused                      0
Changes MAIRO made                    0
Recommendations MAIRO made            6
You approved                          0
Problems MAIRO caught                 13
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $1,493
By your own numbers (an estimate: what a customer is worth × how many enquiries become one — no sales were confirmed), your advertising cost more than it brought back this month, so MAIRO suggests easing off while it works out what is not landing rather than spending more on it.

Summary
You spent $1,867 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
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
  "budgetWhy": "$167/day gives room to test two new-customer audiences against each other and still run reminder ads. A sale leaves you about $46.75 before ads, so that's the most one can cost (a return of 1.82× breaks even). MAIRO judges the campaign against it.",
  "audience": {
    "summary": "Women 25-45 who prefer sustainable fashion. For an online shop Meta's own audience finding works best: a broad audience, and the purchases your pixel reports teach it who buys.",
    "location": "United States",
    "ageMin": 18,
    "ageMax": 65,
    "interests": []
  },
  "campaignType": "SALES_WEBSITE",
  "campaignTypeWhy": "Fits the goal and how your customers get in touch: purchases on your website.",
  "product": "Sustainable linen shirts and dresses",
  "productWhy": "What you told MAIRO you want to advertise.",
  "offer": "",
  "offerWhy": "No offer yet — the ads lead with the product itself.",
  "creativeStrategy": "Show the product being worn or used by real people, close enough to see the quality, with the price or the reason to buy in the first line. Short videos and carousels of the range usually beat a single studio shot.",
  "concepts": [
    {
      "title": "On real people",
      "description": "A short video of sustainable linen shirts and dresses being worn or used — movement, fabric, fit.",
      "format": "video"
    },
    {
      "title": "The range",
      "description": "A carousel with one product per card and its price.",
      "format": "carousel"
    },
    {
      "title": "Why it's different",
      "description": "One close-up image with a single line on what makes Lumen Threads's products different — only what's true.",
      "format": "image"
    }
  ],
  "hooks": [
    "Sustainable linen shirts and dresses — Lumen Threads.",
    "See the new sustainable linen shirts and dresses.",
    "Shop sustainable linen shirts and dresses online at Lumen Threads."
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
**Facts this business gave that MAIRO's onboarding has no place for** (never reach the strategy): `{"services":["Linen shirts","Linen dresses"],"contactMethods":["Online store"]}`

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
Industry guidance (MAIRO): For an online shop Meta's own audience finding works best: a broad audience, and the purchases your pixel reports teach it who buys. Show the product being worn or used by real people, close enough to see the quality, with the price or the reason to buy in the first line. Short videos and carousels of the range usually beat a single studio shot.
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
Website tracking isn't working yet: for leads, use a quick form (LEAD_FORM) rather than the website — Meta can't see website enquiries without it.
The owner's economics (calculated by MAIRO, use as given): A sale leaves you about $46.75 before ads, so that's the most one can cost (a return of 1.82× breaks even). MAIRO judges the campaign against it.
The website has not been read.

Write this business's first MAIRO Advertising Plan. Keep the goal they chose (SALES).
```
</details>

### 2. The campaign MAIRO configures

Review result (MAIRO's review rules): **IMPROVEMENTS** — recommendation: Your website purchase tracking could not be verified; recommendation: There's no approved picture yet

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
  "ageMin": "18",
  "ageMax": "65",
  "genders": "0",
  "startTimeZone": "America/New_York",
  "adSource": "CREATIVE",
  "promotes": "PRODUCT",
  "offering": "Sustainable linen shirts and dresses",
  "targetAudience": "Women 25-45 who prefer sustainable fashion. For an online shop Meta's own audience finding works best: a broad audience, and the purchases your pixel reports teach it who buys."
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
  "campaign_id": "sim_cmp_063244007",
  "billing_event": "IMPRESSIONS",
  "optimization_goal": "LINK_CLICKS",
  "status": "PAUSED",
  "targeting": {
    "geo_locations": {
      "countries": [
        "US"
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
      "image_hash": "hash064379009",
      "link": "https://lumenthreads.example/",
      "message": "Fast fashion that falls apart? Sustainable linen shirts and dresses. For women 25-45 who prefer sustainable fashion. Shop the range at lumenthreads.example.",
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
  "adset_id": "sim_set_063259008",
  "creative": {
    "creative_id": "sim_cre_064382010"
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
        "externalCampaignId": "sim_cmp_063244007",
        "externalAdGroupId": "sim_set_063259008",
        "externalAdId": "sim_ad_064385011",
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
    "campaign_id": "sim_cmp_063244007",
    "billing_event": "IMPRESSIONS",
    "optimization_goal": "LINK_CLICKS",
    "status": "PAUSED",
    "targeting": {
      "geo_locations": {
        "countries": [
          "US"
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
    "name": "Sustainable linen shirts and dresses — Sales, December",
    "object_story_spec": "{\"page_id\":\"eval-page\",\"link_data\":{\"image_hash\":\"SIM_IMAGE_HASH\",\"link\":\"https://lumenthreads.example/\",\"message\":\"Fast fashion that falls apart? Sustainable linen shirts and dresses.\\n\\nFor women 25-45 who prefer sustainable fashion. Shop the range at lumenthreads.example.\",\"name\":\"Sustainable linen shirts and dresses\",\"call_to_action\":{\"type\":\"SHOP_NOW\",\"value\":{\"link\":\"https://lumenthreads.example/\"}}}}",
    "degrees_of_freedom_spec": "{\"creative_features_spec\":{\"image_touchups\":{\"enroll_status\":\"OPT_OUT\"},\"image_brightness_and_contrast\":{\"enroll_status\":\"OPT_OUT\"},\"image_templates\":{\"enroll_status\":\"OPT_OUT\"},\"video_auto_crop\":{\"enroll_status\":\"OPT_OUT\"},\"text_optimizations\":{\"enroll_status\":\"OPT_OUT\"},\"enhance_cta\":{\"enroll_status\":\"OPT_OUT\"},\"inline_comment\":{\"enroll_status\":\"OPT_OUT\"}}}"
  }
}
```
### 3. Creatives

🟨 MAIRO PRODUCTION FALLBACK / TEMPLATE (deterministic code) — suggested-ad directions (MAIRO templates from confirmed facts; no AI):

| # | Angle | Hook | Body | Headline | Button | Format | Why MAIRO thinks it works |
|---|---|---|---|---|---|---|---|
| 1 | The problem | Fast fashion that falls apart? Sustainable linen shirts and dresses. | For women 25-45 who prefer sustainable fashion. Shop the range at lumenthreads.example. | Sustainable linen shirts and dresses | Shop now (SHOP_NOW) | Picture or short video | Names the problem in the customer's words, so the people who have it recognise themselves. |
| 2 | Who it's for | For women 25-45 who prefer sustainable fashion: sustainable linen shirts and dresses. | Shop the range at lumenthreads.example. | For women 25-45 | Shop now (SHOP_NOW) | Picture or video aimed at that customer | Speaks to one kind of customer directly, so the right people stop and the wrong ones scroll on. |
| 3 | How it works | What to expect from sustainable linen shirts and dresses — in plain words. | For women 25-45 who prefer sustainable fashion. Shop the range at lumenthreads.example. | What to expect, step by step | Shop now (SHOP_NOW) | Carousel or 15–30 second video | For people who don't know how it works yet; pairs well with a short video or a carousel. |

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

### 5. Thirty simulated days through MAIRO's daily review

#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); autopilot) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $83 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Lumen Threads — Enquiries" and it's running now. We'll tex…; email: MAIRO · “Lumen Threads — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $417 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $1083 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $1583 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $2250 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $3417 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Lumen Threads — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Creative #1 in Lumen Threads — Enquiries is wearing out. Open MAIRO to re… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $4083 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Lumen Threads — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $4917 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |

<details><summary>MAIRO's exact recommendation: Creative #1 in "Lumen Threads — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "MEDIUM",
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
    },
    {
      "label": "Data check",
      "value": "No Meta Pixel is measuring purchases on your website, so the purchase figures behind this are incomplete.",
      "advancedLabel": "Conversion data"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-ecommerce-clothing-b-autopilot-c1",
      "basedOnCampaignAdId": "cmxpd39wg0007xw7dafuck1aq",
      "basedOnLabel": "Creative #1",
      "campaignName": "Lumen Threads — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [ATTENTION] Creative #1 in "Lumen Threads — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [INFO] "Lumen Threads — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.
- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Lumen Threads — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Lumen Threads — Enquiries” is approved and running”

```text
“Lumen Threads — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $166.67 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-ecommerce-clothing-b-autopilot-c1

— MAIRO
You're getting this because you manage Lumen Threads in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Lumen Threads — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Lumen Threads in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Lumen Threads — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "purchase",
  "glance": {
    "spendCents": 116669,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "purchase",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 805,
    "cpmCents": 5128,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a mixed week for your campaigns. You spent $1,167 and got 0 purchases. MAIRO also spotted something worth a look: \"Lumen Threads — Enquiries\" sends people to a page that won't open.",
    "advanced": "This was a mixed week for your campaigns. You spent $1,167 and got 0 purchases. MAIRO also spotted something worth a look: \"Lumen Threads — Enquiries\" sends people to a page that won't open.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "cmxotvmpz002zxw7d1fhybfsq",
      "title": "\"Lumen Threads — Enquiries\" sends people to a page that won't open",
      "happened": "MAIRO tried to open the page and couldn't: The page didn't answer. It may be down, or blocking automated checks.",
      "happenedAdvanced": "Probe failed (unreachable).",
      "metric": "Landing page",
      "before": null,
      "now": "Unreachable",
      "interpretation": "Most people who click an ad on Facebook or Instagram are on a phone. Every click that lands on a broken page is paid for and wasted.",
      "recommendation": "Check the link — pause the campaign if the page stays down.",
      "decisionId": null,
      "action": {
        "label": "Analyze website",
        "href": "/dashboard/business"
      },
      "campaignId": "zz-eval-sim-ecommerce-clothing-b-autopilot-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "cmxotvmq10030xw7dmv3etftz",
      "title": "Sales aren't being tracked",
      "happened": "1 campaign send people to your website, but there's no Meta pixel set up to record what they do there.",
      "happenedAdvanced": "No TrackingPixel for this account.",
      "metric": "Pixel events",
      "before": null,
      "now": "No pixel",
      "interpretation": "Without tracking, Meta can't tell which clicks became customers — so it can't find more of them, and results here stay blank.",
      "recommendation": "Finish tracking setup — MAIRO walks you through it.",
      "decisionId": null,
      "action": {
        "label": "Check tracking",
        "href": "/dashboard/tracking"
      },
      "campaignId": null,
      "severity": "ATTENTION"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Lumen Threads

Advertising spend                     $2,333
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $778

Your results (leads and appointments — enquiries are coming in through your forms)
Advertising spend                     $2,333  (Meta)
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
Recommendations MAIRO made            1
You approved                          0
Problems MAIRO caught                 9
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $2,333
Your Performance Coach is looking into lead quality ("most leads aren't turning out to be good ones"), so MAIRO suggests holding the budget steady until that's understood — more budget would mostly buy more of the same leads.

Summary
You spent $2,333 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

Figures come from the advertising platforms' own reporting and may differ
slightly from what they show in their dashboards. A reported lead or
conversion is not revenue, and ad results are not profit. Leads, bookings
and customers are what you marked; sales values are what you or your store
recorded. MAIRO cannot promise sales, leads or a particular return.
```
#### SIMULATED 30 days (variant B: hosted form + pixel reporting leads to Meta (documented action types); manual) through MAIRO's real daily review. Meta = recording stand-in; messages captured, not sent.

| Day | Scenario | Fed (cumulative, SIMULATED) | MAIRO's decisions (status) | Changes sent to Meta | Messages to owner |
|---|---|---|---|---|---|
| 1 | Campaign launched; insufficient performance data. | $83 spent, 6 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | sms: MAIRO: Meta approved "Lumen Threads — Enquiries" and it's running now. We'll tex…; email: MAIRO · “Lumen Threads — Enquiries” is approved and running |
| 3 | Ads have impressions and clicks but no leads. | $417 spent, 80 clicks, 0 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 7 | One ad generates affordable leads; the other performs poorly. | $1083 spent, 236 clicks, 5 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | email: MAIRO · Your first enquiry from your ads |
| 10 | Cost per lead begins increasing. | $1583 spent, 347 clicks, 7 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 14 | The customer reports that most leads are not qualified (marked in MAIRO's lead inbox). | $2250 spent, 479 clicks, 9 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |
| 21 | The winning ad shows creative fatigue (frequency up, click rate down). | $3417 spent, 671 clicks, 12 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Lumen Threads — Enquiries" is wearing out (PENDING) | none | sms: MAIRO: Creative #1 in Lumen Threads — Enquiries is wearing out. Open MAIRO to re… |
| 25 | Lead tracking stops reporting (clicks continue, no leads recorded). | $4083 spent, 751 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | Creative #1 in "Lumen Threads — Enquiries" is wearing out (EXPIRED) | none | none |
| 30 | Month end: evaluate the month and plan the next. | $4917 spent, 856 clicks, 13 leads in MAIRO's inbox; Meta reports leads as ["lead","offsite_conversion.fb_pixel_lead"] | none | none | none |

<details><summary>MAIRO's exact recommendation: Creative #1 in "Lumen Threads — Enquiries" is wearing out</summary>

```json
{
  "noticed": "People are seeing Creative #1 too often, and fewer of them are clicking it — down 51% on the days before.",
  "whyItMatters": "An ad people have already seen several times stops working, and the platform keeps charging you to show it.",
  "recommendation": "Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.",
  "impact": "A new version usually brings the click rate back up for a while. How much, and for how long, depends on the ad.",
  "risk": "LOW",
  "confidence": "MEDIUM",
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
    },
    {
      "label": "Data check",
      "value": "No Meta Pixel is measuring purchases on your website, so the purchase figures behind this are incomplete.",
      "advancedLabel": "Conversion data"
    }
  ],
  "changes": [
    {
      "type": "new-ad-variation",
      "platform": "META",
      "mairoCampaignId": "zz-eval-sim-ecommerce-clothing-b-manual-c1",
      "basedOnCampaignAdId": "cmxpd37yr0006wn7dcszs0itn",
      "basedOnLabel": "Creative #1",
      "campaignName": "Lumen Threads — Enquiries"
    }
  ],
  "automationAction": null,
  "result": null
}
```
</details>

Agents' own words on day 30:


Insights MAIRO Intelligence holds on day 30:

- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [ATTENTION] Creative #1 in "Lumen Threads — Enquiries" is wearing out — Add a fresh version of Creative #1: same picture, new words written by MAIRO from what already works. It runs alongside the current one so Meta can compare them.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.
- [INFO] "Lumen Threads — Enquiries" is spending less than its budget — Widening the audience or letting Meta choose placements usually lets it spend.
- [ATTENTION] Sales aren't being tracked — Finish tracking setup — MAIRO walks you through it.
- [URGENT] "Lumen Threads — Enquiries" sends people to a page that won't open — Check the link — pause the campaign if the page stays down.

Every message MAIRO composed for the owner (captured, not sent):

- **SMS** 

```text
MAIRO: Meta approved "Lumen Threads — Enquiries" and it's running now. We'll text you if anything needs you.

Reply STOP to stop these texts.
```
- **EMAIL** “MAIRO · “Lumen Threads — Enquiries” is approved and running”

```text
“Lumen Threads — Enquiries” is approved and running

Meta approved your ad, so it's now being shown on a budget of $166.67 a day. The first few days are Meta's learning period — results move around while it finds the right people, so MAIRO won't change anything on early numbers. Leads appear on the Leads page as they come in, and MAIRO will tell you if anything needs you.

Watch your campaign: http://localhost:3200/dashboard/campaigns/zz-eval-sim-ecommerce-clothing-b-manual-c1

— MAIRO
You're getting this because you manage Lumen Threads in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **EMAIL** “MAIRO · Your first enquiry from your ads”

```text
Your first enquiry from your ads

Someone got in touch on November 18 from “Lumen Threads — Enquiries”. MAIRO counted it from your form. Mark what becomes of it on the Leads page — good lead, booked, customer — so the results show what the ads really brought in.

Open your leads: http://localhost:3200/dashboard/leads

— MAIRO
You're getting this because you manage Lumen Threads in MAIRO. Choose which emails you get: http://localhost:3200/dashboard/notifications
```
- **SMS** 

```text
MAIRO: Creative #1 in Lumen Threads — Enquiries is wearing out. Open MAIRO to refresh the ad.

Reply STOP to stop these texts.
```
Weekly report (generateWeeklyReport) — at a glance:

```json
{
  "period": {
    "since": "2026-12-08",
    "until": "2026-12-14",
    "label": "December 8 – December 14"
  },
  "resultWord": "purchase",
  "glance": {
    "spendCents": 116669,
    "revenueCents": null,
    "purchases": null,
    "results": 0,
    "resultWord": "purchase",
    "costPerResultCents": null,
    "roas": null,
    "impressions": 22750,
    "reach": 10290,
    "clicks": 145,
    "ctr": 0.006373626373626374,
    "cpcCents": 805,
    "cpmCents": 5128,
    "profitCents": null
  },
  "summary": {
    "simple": "This was a mixed week for your campaigns. You spent $1,167 and got 0 purchases. MAIRO also spotted something worth a look: \"Lumen Threads — Enquiries\" sends people to a page that won't open.",
    "advanced": "This was a mixed week for your campaigns. You spent $1,167 and got 0 purchases. MAIRO also spotted something worth a look: \"Lumen Threads — Enquiries\" sends people to a page that won't open.",
    "ai": false
  },
  "attention": [
    {
      "insightId": "cmxotvmp6002awn7d5796tbk0",
      "title": "\"Lumen Threads — Enquiries\" sends people to a page that won't open",
      "happened": "MAIRO tried to open the page and couldn't: The page didn't answer. It may be down, or blocking automated checks.",
      "happenedAdvanced": "Probe failed (unreachable).",
      "metric": "Landing page",
      "before": null,
      "now": "Unreachable",
      "interpretation": "Most people who click an ad on Facebook or Instagram are on a phone. Every click that lands on a broken page is paid for and wasted.",
      "recommendation": "Check the link — pause the campaign if the page stays down.",
      "decisionId": null,
      "action": {
        "label": "Analyze website",
        "href": "/dashboard/business"
      },
      "campaignId": "zz-eval-sim-ecommerce-clothing-b-manual-c1",
      "severity": "URGENT"
    },
    {
      "insightId": "cmxotvmp9002bwn7d92skqg47",
      "title": "Sales aren't being tracked",
      "happened": "1 campaign send people to your website, but there's no Meta pixel set up to record what they do there.",
      "happenedAdvanced": "No TrackingPixel for this account.",
      "metric": "Pixel events",
      "before": null,
      "now": "No pixel",
      "interpretation": "Without tracking, Meta can't tell which clicks became customers — so it can't find more of them, and results here stay blank.",
      "recommendation": "Finish tracking setup — MAIRO walks you through it.",
      "decisionId": null,
      "action": {
        "label": "Check tracking",
        "href": "/dashboard/tracking"
      },
      "campaignId": null,
      "severity": "ATTENTION"
    }
  ]
}
```
Monthly report (reportAsText):

```text
MAIRO — December 2026 so far
Lumen Threads

Advertising spend                     $2,333
Revenue from advertising              not reported
Return on ad spend                    not reported
Leads                                 3
Cost per result                       $778

Your results (leads and appointments — enquiries are coming in through your forms)
Advertising spend                     $2,333  (Meta)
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
Recommendations MAIRO made            1
You approved                          0
Problems MAIRO caught                 7
Campaigns created on Meta             0
Experiments run                       0
Performance reports completed         4

Enquiries                             3
Marked good leads                     0
Booked                                0
Paying customers                      0
Best platform                         not enough data

Recommended next month                $2,333
The platforms have not reported what your advertising returned, so MAIRO suggests holding steady rather than guessing.

Summary
You spent $2,333 and Meta reported 3 leads. It didn't report what those were worth, so there is no return figure this month — a reported lead isn't revenue until it becomes a paying customer. It made no changes — nothing in the figures called for one.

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
| Glow Aesthetics Med Spa | fallback | LEAD_FORM | OUTCOME_LEADS | LINK_CLICKS | LEAD_FORM | none | — | Local, The problem, How it works | IMPROVEMENTS |
| Lumen Threads | fallback | SALES_WEBSITE | OUTCOME_TRAFFIC | LINK_CLICKS | WEBSITE | none | — | The problem, Who it's for, How it works | IMPROVEMENTS |

## Raw outputs

Everything above is quoted from the JSON files in `evals/runs/website-tracking-2026-12-15/` (one folder per scenario: 01 free plan, 02 strategy, 03 campaign plan, 04 creatives, 05 money, 06 build, 07 after launch, sim/08 thirty days). Screenshots of each review and launch screen are beside them.
