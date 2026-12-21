# Validating MAIRO's campaigns on a real Meta ad account — with no spend

MAIRO's evaluation sends every campaign to a recording stand-in for Meta, so one question stays open: **does Meta accept what MAIRO sends?** This runbook answers it on a real ad account. Everything is built switched off, nothing is approved, and nothing is spent.

It covers the configurations added in December 2026:

| # | Test | What MAIRO should send to Meta |
|---|---|---|
| 1 | Lead campaign, **Meta's instant form** | Campaign `OUTCOME_LEADS`. Ad set `optimization_goal: LEAD_GENERATION`, `destination_type: ON_AD`, `promoted_object: {"page_id": …}`. The form exists on the Page. |
| 2 | Lead campaign, **MAIRO's hosted page** | Campaign `OUTCOME_LEADS`. Ad set `optimization_goal: OFFSITE_CONVERSIONS`, `promoted_object: {"pixel_id": …, "custom_event_type": "LEAD"}`. A pixel named "… — MAIRO" is created if the account had none. |
| 3 | **Call ad** | Campaign `OUTCOME_LEADS`. Ad set `optimization_goal: QUALITY_CALL`, `destination_type: PHONE_CALL`, `promoted_object: {"page_id": …}`. Ad button `CALL_NOW` → `tel:+1…`. |
| 4 | **Real estate** (Housing) | Any of the above, plus campaign `special_ad_categories: ["HOUSING"]`, ad set ages 18–65 and a radius of at least 15 miles. |
| 5 | **Online shop without tracking** | Campaign `OUTCOME_TRAFFIC`, ad set `LINK_CLICKS`. Expected: it is held and never switched on. Optional part B checks the rebuild to `OUTCOME_SALES` / `PURCHASE`. |
| 6 | **Locations and the Budget Advisor** (guided builder) | Ad set `targeting.geo_locations` with `cities` (several, each with a radius), `zips` (`US:33101`), `regions` (a state key) or `custom_locations` (lat/long + radius). The Budget Advisor reads `GET act_ID/delivery_estimate`. |

---

## Part 1 — Make spending impossible (do all three)

1. **Use a test ad account, not your business's.** In order of preference:
   - **A Meta sandbox ad account**, if your app dashboard offers one (developers.facebook.com → your app → Marketing API → Tools). Sandbox ads never deliver.
   - **A real ad account with no payment method.** MAIRO's go-live checks that the account can be charged and won't switch anything on without it.
2. **Use a separate MAIRO test account.** Sign up at mairo.io/sign-up with another email address you own, so test settings (such as the "real estate" industry) never touch your real business. Connect it to the test ad account and to a Facebook Page you manage.
3. **In the test account, switch off automatic launch.** Go to **Settings** and turn **off** "Launch as soon as Meta is ready, once I've agreed the budget".
   - With it off, pressing **Launch campaign** only builds the campaign. MAIRO records no approval to spend (`campaign-actions.ts`: `agreed = spendAgreed && !autoLaunchHeld`).
   - Nothing goes live until someone presses **Approve** in the Approval Center. **Never press Approve during this test.**

Check before you start: AIOS → **Live Meta check** for the test business should be green for token, permissions, ad account and Page. This check only reads.

## Part 2 — Build each campaign

For each test, go to **Create campaign → Meta** in the test account. Use a small daily budget (the minimum is fine, since nothing will run) and upload any approved picture. Press **Launch campaign**: it builds the campaign switched off.

1. **Instant form.**
   - Goal **Find Potential Customers**, then **A quick form**, then **Meta's instant form**.
   - The first time, press **Allow instant forms** and accept the permissions. This works for you because you have a role on MAIRO's Meta app; customers need App Review.
   - If MAIRO says the Page hasn't accepted Meta's Lead Ads Terms, open the link it gives, accept, and build again. That itself is a pass for the explanation.
2. **Hosted page.** Same as test 1, but choose **A page MAIRO hosts**.
3. **Call ad.** Goal **Find Potential Customers**, then **A phone call**, with a **US number**.
   - Optional second check: try a non-US number. The review should block it ("Meta needs a phone number in the same country as your audience").
4. **Real estate.** In the test account's **Settings**, set **Industry** to "Real estate agency", then repeat test 1 or 3.
   - The pre-launch review should first **block** it: "Meta requires housing ads to be declared". That is a pass for the check.
   - Choose **Housing** under the Audience step's special category. The review should then say "Special category rules applied", and the campaign can be built.
5. **Shop.** In **Settings**, set **Industry** to "Clothing" (any online shop). On the test ad account, either have no pixel or have one that hasn't seen a purchase. Then goal **Get More Sales**, then **Your website**, with any web address.
   - The review should say MAIRO builds the campaign now and holds it, and rebuilds it to look for buyers before switching it on.

6. **Locations and the Budget Advisor.** Press **Guide me** on a new campaign and answer the seven questions. Build three campaigns, one for each of these answers to "Where do you want to advertise?":
   - **Specific cities:** two towns, e.g. Tampa and Clearwater.
   - **Specific ZIP codes:** e.g. `33602, 33606`.
   - **An entire state:** e.g. Florida.

   On the budget question, press **I'm not sure — help me choose** before picking an option. With the test ad account connected, the options should show "Meta's estimate of how many people are in this audience". Reach per day appears only for goals Meta can estimate without a form or pixel, such as **Get website visitors**.

## Part 3 — Read back what Meta accepted (read-only)

1. **Check MAIRO first.** Each campaign page in MAIRO should show it built, switched off, with no error. If Meta refused anything, MAIRO shows Meta's message there; copy that message (never a token) for me.
2. **Then confirm on Meta in the Graph API Explorer** (developers.facebook.com/tools/explorer).
   - Select MAIRO's app, choose your user token, and use only **GET** requests. Replace `act_ID` with the test ad account's ID:

```
GET act_ID/campaigns?fields=name,objective,status,effective_status,special_ad_categories&limit=20
GET act_ID/adsets?fields=name,campaign_id,status,optimization_goal,destination_type,promoted_object,billing_event,targeting{age_min,age_max,geo_locations}&limit=20
GET act_ID/ads?fields=name,status,effective_status,creative{object_story_spec}&limit=20
```

For test 6, also run Meta's estimate directly. It is read-only and creates nothing:

```
GET act_ID/delivery_estimate?optimization_goal=LINK_CLICKS&targeting_spec={"geo_locations":{"zips":[{"key":"US:33602"}]},"age_min":18,"age_max":65}
GET search?type=adgeolocation&location_types=["region"]&country_code=US&q=Florida
```

### What passes

Compare each campaign against the table at the top.

- **It passes when:**
  - the fields match the table;
  - `status` is `PAUSED`;
  - no ad shows `effective_status: DISAPPROVED` or `WITH_ISSUES`.
- **Call ad:** the creative's `call_to_action` is `{"type":"CALL_NOW","value":{"link":"tel:+1…"}}`.
- **Instant form:** the creative's `call_to_action.value.lead_gen_form_id` is set, and the form appears in the Page's Instant Forms library (Meta Business Suite).
- **Hosted page:** a pixel named "… — MAIRO" exists in Events Manager if there wasn't one before.
- **Shop:** `OUTCOME_TRAFFIC` / `LINK_CLICKS` and **still paused** an hour later. The hourly job must not switch it on.
- **Locations (test 6):** each ad set's `geo_locations` holds only the kind chosen (`cities`, `zips` or `regions`), with no `countries` alongside it.
- **Estimate (test 6):** `delivery_estimate` returns `estimate_mau_lower_bound` / `estimate_mau_upper_bound`. If it also returns `daily_outcomes_curve`, note whether `spend` looks like cents (e.g. `1000` for $10). MAIRO assumes cents; if the numbers look like dollars, tell me, because the reach shown per budget would then be wrong.

**What to send me if something fails:** the test number, MAIRO's error message, and the JSON of that campaign or ad set from the Explorer, with tokens removed. The likeliest single fix is in `metaAdSetBody` (`src/lib/ad-platforms/meta/adapter.ts`).

**Known uncertainty:** for test 3, Meta's objective table lists `page_id` as the promoted object, but its call-ads guide example omits it. If Meta refuses the call ad set, that's the line to change.

## Optional — Part B of the shop test (the rebuild)

This needs Meta to count a **real** purchase on the shop's website through the pixel. Events Manager's Test Events don't count. If you can make a small real order on a shop you control:

1. Wait until MAIRO's Tracking page shows purchases verified, with value and currency.
2. **Only for this check:** in the test account, approve the shop campaign. The account must still have **no payment method**, so it can't spend.
3. Within the hour, MAIRO rebuilds it.
   - The Explorer should show a new campaign with `OUTCOME_SALES` and an ad set with `OFFSITE_CONVERSIONS` / `PURCHASE`.
   - The old click campaign should show `DELETED`.
   - MAIRO Activity should show "Rebuilt as a sales campaign".
   - Go-live then stops at "your ad account can't be charged", which is correct.

## Part 4 — Clean up

1. In MAIRO, delete each test campaign. This pauses it on Meta and archives it in MAIRO.
2. In Ads Manager, select the test campaigns and **Delete** them. MAIRO doesn't delete on Meta, except the shop rebuild.
3. Optional: delete the test instant forms from the Page's Instant Forms library.
4. A pixel MAIRO created stays in Events Manager. Meta doesn't allow deleting pixels; an unused one costs nothing.
5. If you used your real MAIRO account anyway, switch automatic launch back to how you want it.
