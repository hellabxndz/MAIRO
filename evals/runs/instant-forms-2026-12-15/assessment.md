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
