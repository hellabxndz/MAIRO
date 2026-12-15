## Verdict

**Overall: 68 / 100 (baseline 32) — a real improvement, but not yet 80, and I'm not rounding it up.**

Same seven businesses, same scenario data, same 13 areas, graded as strictly as the baseline. What changed is MAIRO itself (commits `8ab6575`, `48004b9`); the harness changed only where it had misrepresented MAIRO (listed under *Limits*).

What now works end to end, from the recorded payloads and the simulated month:

1. **Lead campaigns are built as lead campaigns.** Junk removal, roofing, landscaping and real estate went to Meta as `OUTCOME_LEADS` with ad sets optimising `OFFSITE_CONVERSIONS` on a `LEAD` event (baseline: `OUTCOME_TRAFFIC` / `LINK_CLICKS`). With no pixel on the account, MAIRO created one at launch (`POST /act_…/adspixels`), and its hosted form reports every enquiry to it. All 7 builds reached an ad (baseline: 3 of 7). Everything is still created `PAUSED`.
2. **MAIRO knows what a lead is worth.** Sign-up now asks for the job value, margin and how many enquiries pay. For junk removal that gives a break-even of **$52.50 a lead** ($350 job, $175 before ads, 3 in 10 pay). The strategy says it ("A lead is worth about $52.50 to you…"), the daily review judges campaigns against it, and the monthly report estimates profit from it (labelled as an estimate).
3. **The optimizer reacts to every scenario event**, in both manual and Autopilot modes:
   - Day 7: switches off the ad costing 4× as much, without also cutting the budget, because the ad that stays is under break-even.
   - Day 14: urgent alert that most leads weren't a fit, recommending two qualifying questions and holding spend.
   - Day 14–21: "costing more per lead than a lead is worth", with a budget cut of at most 30% (Autopilot applied it within the owner's ceiling).
   - Day 21: creative fatigue.
   - Day 30: "leads have stopped arriving", with about 3 leads due at the campaign's own 3-week rate.
4. **Industry is used.** Real estate goes out with `special_ad_categories: ["HOUSING"]`, ages 18–65, and a review that blocks an undeclared housing ad. The med spa gets Meta's cosmetic-treatment rules. Ages are 28–65 for home services, 25–55 for beauty, 18–65 for property and the shop.
5. **The owner hears about it.** Messages (captured, not sent) now include an "approved and running" email and text at launch, urgent emails and texts (at most once a fortnight per problem), a first-enquiry email, and Autopilot change emails. The weekly report reads "This was a tougher week… 0 leads, after 3 the week before" and lists the open urgent problems.

Why it is not 80:

- **The AI was not graded.** No Anthropic key is available here, so the strategy, ad copy, review score and weekly summary ran MAIRO's non-AI fallback. That caps the strategy and creative scores; it is the single biggest thing between this and 80.
- **3 of 7 campaigns still buy clicks.** HVAC (call ads), the med spa (booking website, no pixel) and the clothing shop (no pixel) went out as `OUTCOME_TRAFFIC` / `LINK_CLICKS`. The review now warns, and for website leads it points at MAIRO's tracked form, but a senior buyer would not launch them as traffic.
- **Meta never saw a payload.** Everything went to a recording stand-in, so Meta's acceptance (including the new pixel and housing settings) is unverified.

## Scorecard

| Area | Baseline | Now | Evidence (this run) | Still missing |
|---|---|---|---|---|
| Business understanding | 25 | **60** | Setup asks job value, margin and close rate ("About 1 in 50 / 1 in 20 / 1–10 of 10"). Industry picks a playbook. The economics are stored and used. | Service mix, seasonality, what a qualified lead is, calls vs forms. AI reading of the website not executed. |
| Advertising strategy | 25 | **60** (AI unverified) | The fallback differs by industry: ages, creative direction, concepts and hooks. It states the budget against break-even. | Same two-ad-set structure everywhere; no separate call-ad test for urgent jobs; real AI strategy not graded. |
| Meta campaign configuration | 20 | **65** | 4 lead-form businesses: `OUTCOME_LEADS` + `OFFSITE_CONVERSIONS` / `LEAD` on a created pixel. Real estate: `HOUSING`. Everything `PAUSED`; budget = monthly/30. | Calls, website leads and shop sales without a pixel fall back to `LINK_CLICKS`; no `QUALITY_CALL`; unvalidated on Meta. |
| Audience targeting | 30 | **65** | Industry ages; housing restrictions; national shop targets `countries: ["US"]`; radius per business. | No Advantage+ audience for the shop; no interests. |
| Creative quality | 25 | **50** (AI copy unverified) | Each suggested ad has its own headline ("Junk removal in Miami" / "Local junk removal in Miami" / "Junk removal: what to expect"). Bodies never repeat the hook, the place is named once, real estate says "Contact us", and hooks claim nothing the owner didn't give. | Still template copy. Thin facts give thin, similar bodies (med spa). No images generated. |
| Budget management | 60 | **75** | Spend tracks budget; budget cuts when CPL is over break-even (≤30%, within the ceiling); no cut when pausing the loser is enough; no cut when leads stopped (tracking first). | No reallocation across campaigns (single campaign tested). |
| Optimization intelligence | 20 | **75** | Every scenario event got a correct, explained decision (above), in variants B and C and largely in A. | Leads-stopped caught on day 30, 5 days after the break (earliest provable at ~0.3 leads/day). Open recommendations still expire and are re-raised weekly. |
| Financial understanding | 15 | **70** | Break-even per lead from the owner's numbers in the plan, decisions, alerts and monthly "Did it make money? (ESTIMATE)". Junk removal: CPL $233 vs $52.50 → estimated −$542.50. Never invents revenue. | The monthly report covers the calendar month (Dec 1–15 here), not the campaign's 30 days. |
| Lead quality analysis | 20 | **65** | Junk share ≥50% of ≥5 marked leads → urgent alert in both modes, recommending qualifying questions, and spend is held. | Doesn't propose the new form questions itself; the form stays generic unless the owner edits it. |
| Customer communication | 40 | **75** | Launch, first enquiry, urgent problems (email + SMS), Autopilot changes, and a weekly report that names the open problems. | Variant A's weekly report can't see inbox-only leads; no "what happens next week" plan in the email. |
| Advertising policy compliance | 30 | **75** | `HOUSING` set from the industry plus a blocking review; cosmetic-treatment guidance for the med spa; no invented claims in hooks. | Not checked by Meta's real review. |
| Reliability | 25 | **65** | 7/7 builds complete; 116/116 suites, plus new regression tests for each fix; the contract check passes 19/19. | Unvalidated on a real ad account; the monthly-period issue; traffic fallbacks. |
| Safety & approval controls | 75 | **80** | All the baseline protections, plus alerts deduplicated; Autopilot cuts only within limits and emails each change; spend never raised on unverified data. | — |

Overall = mean of the 13 areas: 880 / 13 = **67.7 → 68 / 100**.

## The money, for the simulated month (junk removal)

These are MAIRO's own figures from the monthly report. They are an **estimate**: no confirmed sales exist in a simulation. The report covers December 1–15 only, because the report uses the calendar month.

| | Figure |
|---|---|
| Spend (Dec 1–15) | $700 |
| Leads | 3 |
| Cost per lead | $233.33 |
| Break-even per lead (owner's numbers) | $52.50 |
| Estimated customers (30%) | 0.9 |
| Estimated revenue | $315 |
| Estimated profit after ads | **−$542.50** |

MAIRO flagged this on day 14: "costing more per lead than a lead is worth", with a cut. On Autopilot it applied the cut. The synthetic data doesn't respond to changes, so the loss doesn't shrink here; in a real account the cut and the paused ad would reduce it.

## What closes the gap to 80+

1. **Run the AI.** Add `ANTHROPIC_API_KEY` to the environment and re-run `npm run eval:mairo`. Strategy and creative are capped at 60 and 50 until the real model output can be graded.
2. **Stop launching traffic campaigns for leads.**
   - Default local service businesses without a pixel to MAIRO's tracked hosted form instead of their website.
   - Build call ads with Meta's call optimisation, validated on a test ad account.
3. **Validate on a real Meta test ad account** (no spend): pixel creation, the `HOUSING` category and the lead ad set.
4. **Make the monthly report cover the campaign's real month**, and turn on Advantage+ audience for national shops.
5. **Proposed form questions**: when leads are junk, draft the qualifying questions for one-tap approval.

## Limits of this test

- **Harness corrections since the baseline**, made so the test reflects MAIRO accurately:
  - Owners answer the new setup questions, using each scenario's job value, margin and middle close rate, picked from the options the form offers.
  - The industry is recorded, as both sign-up paths do.
  - The simulated campaign uses the audience MAIRO planned.
  - Review facts match the fixture (no pixel).
  - A national business picks no city.
  - Suggested-ad headlines are computed as the page computes them.
- **Synthetic data correction:** the baseline data dropped clicks in one step on day 14, so no 3-day vs 4-day comparison could ever see fatigue by day 21. Days 14–17 now click normally while frequency rises, and days 18–24 click about half as often. Lead days are unchanged.
- **City location keys are placeholders**, and the clothing shop's site is a `.example` domain (hence "page won't open"). The synthetic results don't react to MAIRO's changes.
- **One business per industry, one budget each**, a single campaign per account.
