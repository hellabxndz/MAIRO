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
