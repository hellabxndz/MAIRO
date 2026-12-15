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
