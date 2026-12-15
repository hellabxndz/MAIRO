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
