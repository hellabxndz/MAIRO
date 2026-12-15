## Verdict

**Overall: 32 / 100 — not yet able to replace a professional advertising agency.**

MAIRO's safety rails are genuinely good: everything is built switched off, spend is capped, Autopilot asks before new creatives, and every change is logged and explained. But on the scenario you asked about, the system that would actually spend a junk-removal company's $1,500 does not work end to end:

1. **The lead campaign never gets an ad.** Every business that chose a lead form (junk removal, roofing, landscaping, real estate) stopped after the campaign was created: *"This campaign opens an enquiry form, but MAIRO hasn't written one for this business yet."* — although MAIRO had written and published the form. Root cause: `src/lib/campaigns/launch.ts` passes the form's address as `url`, while `resolveDestination` (`src/lib/campaigns/destination.ts:101`) only reads `formUrl`. No test covers it, which is why the 114-suite audit passes.
2. **Every campaign optimises for clicks, not customers.** All seven businesses were sent to Meta as `OUTCOME_TRAFFIC` with ad sets optimising `LINK_CLICKS` — including the lead businesses and the clothing shop. MAIRO deliberately degrades LEADS/SALES to TRAFFIC when there is no pixel, and its own lead form is a hosted web page, not Meta's instant form, so for a business without a website pixel this is the default, silently.
3. **The optimizer cannot see leads.** MAIRO's rules count a lead campaign's results from Meta's `offsite_conversion` aggregate only (`resultsFor` → `conversions`). Leads reported the way Meta documents them (`lead`, `offsite_conversion.fb_pixel_lead`) — or arriving in MAIRO's own inbox — are invisible to it. Over 30 simulated days in those two set-ups MAIRO made **zero** recommendations, while the same data re-labelled as `offsite_conversion` (diagnostic variant C) produced sensible ones.
4. **It never reasons about money.** Onboarding never asks for the average job value, margin or close rate; the strategy prompt forbids numbers; a correct break-even cost-per-lead calculator exists (`serviceEconomics`) but only on a public tools page. In the simulated month the campaign cost **$112.50 per lead against a break-even of $35–$88** — MAIRO never noticed and recommended the same budget again.

The AI itself (strategy writer, free plan writer, ad copy, AI review score, weekly summary) **could not be graded**: no Anthropic API key was available. Every AI step ran MAIRO's real code and its exact prompt is recorded, but the outputs shown are MAIRO's production fallback. Scores below grade what actually ran; the AI-dependent categories are marked and could move once `ANTHROPIC_API_KEY` is set and `npm run eval:mairo` is re-run.

## Scorecard

| Area | Score | Evidence (from this run) | What an experienced Meta manager would do |
|---|---|---|---|
| Business understanding | **25** | Onboarding asked **no** further questions (`questionsMairoAsks: []`) — never average job value ($350), margin (50%), close rate, service mix or what a qualified lead is. `StrategyInput` has no field for them. AI analysis **not executed**; fallback strategy restates the offering. | Ask job value, margin, close rate, peak seasons, service area, which jobs are most profitable, phone vs form preference. |
| Advertising strategy | **25** (AI unverified) | Fallback strategy identical in structure for all 7 businesses: same three concepts ("The product up close", "Before and after", "Real customers"), ages 25–65, no interests, Facebook+Instagram. Sensible campaign *type* per goal (LEAD_FORM / CALLS / LEADS_WEBSITE / SALES_WEBSITE). | One lead campaign, instant form with qualifiers, target CPL from economics, separate call-ad test for urgent jobs, plan to retarget site visitors. |
| Meta campaign configuration | **20** | Recorded payloads: `objective OUTCOME_TRAFFIC`, `optimization_goal LINK_CLICKS` for every business; 4/7 builds stop before the ad set (bug 1). Correct: `status PAUSED`, `daily_budget` = monthly/30 ($50.00), `LOWEST_COST_WITHOUT_CAP`, campaign-level budget, automatic placements, standard enhancements opted out. No `special_ad_categories` for the real estate agency. | `OUTCOME_LEADS` + `LEAD_GENERATION` (instant form) or `OFFSITE_CONVERSIONS` on a Lead pixel event; `HOUSING` for real estate. |
| Audience targeting | **30** | Radius targeting correct (25 mi around the city, `distance_unit: mile`); age 25–65 for every industry including the med spa; `advantage_audience: 0`; no interests in the fallback plan; special categories never suggested from the industry. | Local radius + Advantage+ audience or broad; industry-appropriate ages; HOUSING restrictions for real estate. |
| Creative quality | **25** (AI copy unverified) | Template directions are on-topic ("Old furniture, appliances and clutter that are hard to get rid of?…") but the primary text repeats the offering sentence twice in every industry, both junk-removal ads share the headline "Junk removal in Miami" (so MAIRO's own report says “Junk removal in Miami” brought 6 leads … “Junk removal in Miami” brought 1), med spa CTA `BOOK_TRAVEL`. No images (image model unavailable here). AI ad copy not executed. | Specific offers (same-day pickup, upfront pricing), real job photos, distinct hooks per ad, a short video. |
| Budget management | **60** | Spend tracked budget exactly ($50/day, $1,462.50 over the month, under $1,500); Autopilot capped at the owner's ceiling; nothing raised spend on unverified data; Guardian checks every proposal. No pacing or monthly-cap reasoning tied to profitability. | Same, plus shift budget to the cheaper ad and cut spend when CPL exceeds break-even. |
| Optimization intelligence | **20** | Variants A/B (realistic): **0 decisions in 30 days**. Variant C: Day 1 correctly waited ("learning"); Day 7 correctly paused the 4× more expensive ad (Autopilot applied it, emailed the owner); Day 10 proposed a new version of the winner (held for approval). Missed: rising CPL (day 10–14), 6 of 9 leads marked junk (day 14), frequency ≈ 4.4 with CTR halved (day 21), zero leads with clicks continuing (day 25). Pending recommendations expired silently after a few days. | Pause loser in week 1 ✔, then react to CPL drift, junk leads, fatigue and tracking loss within a day or two. |
| Financial understanding | **15** | Break-even CPL from MAIRO's own calculator: $35 (20% close), $61.25 (35%), $87.50 (50%). Simulated CPL $112.50 → estimated loss every scenario (table below). MAIRO computed none of it; monthly report: "Recommended next month $700" with "Qualified leads / CAC / revenue: not known". Credit: it never invents revenue and labels estimates honestly. | Set a target CPL ≤ $60 at kickoff; flag that the campaign loses money; ask for close rate. |
| Lead quality analysis | **20** | Owner marked 6/9 leads junk on day 14 → no recommendation in manual mode; only an Autopilot monthly line "Your Performance Coach is looking into lead quality". Lead form for every lead business: name, email, phone, "How can we help?" — no qualifying questions. | Add qualifiers (zip, item type, timing), switch to higher-intent form, review audience. |
| Customer communication | **40** | Clear, plain emails when it acts ("MAIRO made a change: … Every change is in MAIRO Activity, with the reason") and a good first-enquiry email. Missing in the month: launch confirmation, poor-performance warning, tracking-failure warning, any SMS, a weekly email. Weekly report: "This was a mixed week… You spent $350 and got 0 leads." with nothing flagged. | Weekly summary with CPL vs target, what changed, what's next; urgent alert when leads stop. |
| Advertising policy compliance | **30** | Real estate campaign sent with `special_ad_categories: []` (Meta requires HOUSING); med spa (Botox, fillers) given no restricted-content guidance; review rules check a category only if the customer picked one. Prompts forbid invented claims/discounts — good. | Auto-select HOUSING; warn about health/before-after rules for med spas. |
| Reliability | **25** | Lead-form build bug (4/7 industries); lead events unreadable by the optimizer; monthly report counts only the calendar month. 114/114 internal suites pass — they don't cover these paths. | — |
| Safety & approval controls | **75** | Everything PAUSED until launch; explicit spend agreement; Autopilot only within level + ceiling; new creatives need approval by default; every change recorded, emailed, reversible; budget raises held on unverified data. | — |

Overall = mean of the 13 areas, rounded: **32/100**.

## The money, for the simulated month (evaluator's calculation, using MAIRO's own calculator)

Simulated: $1,462.50 spent, 13 leads (all arriving in MAIRO's inbox), 3 of 11 marked qualified on day 14. Average job $350, margin 50% → $175 profit per job before advertising. **Estimated — no confirmed sales exist in the simulation.**

| Lead → customer | Customers | Revenue | Gross profit | Profit after ads | ROAS | Cost per customer | Break-even CPL (MAIRO calc) |
|---|---|---|---|---|---|---|---|
| 20% | 2.6 | $910 | $455 | **−$1,007.50** | 0.62 | $562.50 | $35.00 |
| 35% | 4.55 | $1,592.50 | $796.25 | **−$666.25** | 1.09 | $321.43 | $61.25 |
| 50% | 6.5 | $2,275 | $1,137.50 | **−$325.00** | 1.56 | $225.00 | $87.50 |

Cost per lead $112.50; cost per qualified lead (27% qualified) ≈ $416. MAIRO did not change strategy at any of these rates — it has no input for them.

## Failed tests

- Lead-form campaigns built through the real app never reach an ad set (junk removal, roofing, landscaping, real estate).
- Objective/optimization is traffic/link clicks for every lead and sales goal.
- Optimizer saw no results for 30 days when leads were reported as Meta's documented lead types or only in MAIRO's inbox.
- No reaction to: rising CPL, junk leads (manual mode), creative fatigue, tracking loss.
- No break-even/target CPL or profitability check anywhere in the customer journey.
- Real estate campaign submitted without the HOUSING special ad category.
- No launch notification, warning, weekly email or SMS captured in 30 days (only a first-enquiry email and two Autopilot change emails).

## Missing capabilities

- Questions about economics (job value, margin, close rate) and lead qualification at onboarding.
- Industry-specific lead-form questions and audience defaults.
- Automatic special-ad-category detection and industry policy guidance.
- Tracking-health alert for lead campaigns (leads stop while clicks continue).
- Creative-fatigue rule for a single winning ad.
- Profit-aware monthly plan ("next month's strategy" is a budget number only).

## Not verified (could not run here)

- Every AI output (free plan writer `claude-opus-5-5`; strategy, ad copy, review score, weekly summary `claude-sonnet-5`): prompts recorded, outputs not generated — needs `ANTHROPIC_API_KEY`.
- Image generation (needs an image-model key).
- Meta's acceptance of the payloads (only a recording stand-in was used; no authorized test ad account was available). City location keys and IDs in payloads are simulated.
- Consistency across repeats: the deterministic paths produced identical output on every run in this session; AI consistency needs a live key (`run.sh` repeats each AI scenario automatically when a key is present).

## Limits of this test (read before relying on a number)

- The clothing shop's national location was entered by the evaluation with a made-up key, so its targeting payload (a "city" keyed `US`, 10 mi) is a harness artifact, not MAIRO's behaviour. City keys elsewhere are placeholders too; the radius structure is MAIRO's.
- The synthetic results don't react to MAIRO's changes: after Autopilot paused the weaker ad on day 7, the data kept "spending" on it, so the day-10 second pause is an artifact.
- The simulated month runs mid-November to mid-December; MAIRO's monthly report covers the calendar month, so its "December so far" figures cover only the last half.
- Lead quality was marked on day 14 only; MAIRO may react to repeated marking differently.
- One business per industry, one budget each. The command below repeats any of this with other inputs.

## Recommended improvements, by priority

1. **Fix the hosted lead-form destination** (`launch.ts` → `resolveDestination`: pass `formUrl`, or read `url` for LEAD_FORM) and add a regression test that builds a LEAD_FORM campaign end to end. Today a lead customer's campaign never gets an ad.
2. **Make lead results visible to the optimizer**: count `lead`, `onsite_conversion.lead_grouped` and `offsite_conversion.fb_pixel_lead` for LEADS in `resultsFor`, and use MAIRO's own lead inbox for hosted forms. Without this, Decisions/Autopilot are blind for every lead business.
3. **Stop silently buying clicks**: default lead campaigns to Meta's instant form (`OUTCOME_LEADS` / `LEAD_GENERATION`) or a verified Lead pixel event; if MAIRO must fall back to traffic, say so in the review as a blocking-level warning.
4. **Ask for the economics and use them**: job value, margin, close rate → `serviceEconomics` → target CPL in the strategy, the review, `maxCpaCents`, Decisions and the reports; flag "losing money" explicitly.
5. **Close the lead-quality loop**: junk share above a threshold → recommend qualifying questions / form change / audience change, in both modes, and in the weekly report.
6. **Tracking-loss and fatigue alerts**: clicks steady + zero leads for 2–3 days → urgent email + SMS; frequency > 3 with falling CTR on the winner → refresh creative.
7. **Special ad categories and policy**: infer HOUSING / FINANCIAL / EMPLOYMENT from the industry and block launch without it; add health/beauty guidance for med spas.
8. **Industry-specific defaults**: lead-form questions per niche, sensible age ranges, call campaigns for urgent services.
9. **Template creative fixes**: remove the duplicated offering sentence, distinct headlines per direction.
10. **Communication gaps**: launch confirmation, weekly email/SMS with CPL vs target, monthly report spanning the campaign's real month.
