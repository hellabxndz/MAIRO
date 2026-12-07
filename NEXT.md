# What's left

Honest running list of what stands between MAIRO and paying customers.
Ordered by what blocks what. Updated as things land.

## Status — 7 December 2026

- **Instagram post ads need `instagram_basic` from Meta.** Listing an
  Instagram account's posts (`GET /{ig-user-id}/media`) requires it, and
  MAIRO's login never asked for it — so the "An Instagram post" picker always
  came back empty. Fixed in the code (`src/lib/meta/instagram-posts.ts`):
  the picker now offers "Allow access to my Instagram posts", which asks for
  `instagram_basic` on top of the usual permissions (never in the everyday
  login). **Owner action:** in the Meta app, add the Instagram API (Facebook
  Login) use case and submit `instagram_basic` for App Review (Advanced
  Access). Until it's approved, only people with a role on the Meta app can
  grant it; everyone else is told Meta hasn't given access and can pick a
  Facebook post instead. Regression: `npm run check:instagram-posts`.

- **Vercel Pro** — on Pro. The launch cron runs hourly again (`vercel.json`),
  so a booked start is at most an hour late. Moving back to Hobby would fail
  every deployment until it is daily again (see the route's comment).
- **Live Pro purchase** — done by the owner: a real Pro trial bought and
  cancelled inside the 7 days. Live checkout checked the same day from a fresh
  account: "Get Started with Pro" opens live Stripe Checkout, 7 days free,
  $0.00 due today. So `STRIPE_PRICE_PRO` is set; the "Payment is the open
  step" note below is history.
- **Sentry** (`SENTRY_DSN`) and **Resend** (password reset) — set by the owner.
- **10 simultaneous sign-ups + Pro checkouts** (fake Stripe, local) — all
  completed; one organization, customer and subscription each.
- Still open: `NEXT_PUBLIC_SUPPORT_EMAIL` (item 11), legal review (item 12),
  removing the posting use case in the Meta dashboard (item 7).

## The free plan's question and "I like it — get started" (21 October 2026)

Under a free plan MAIRO asks "Do you like your plan? What would you change?".
The owner answers in their own words and the plan changes in place (budget,
goal, area, who it's for, the offer); only figures and wording they wrote are
kept. "I like it — get started" saves the plan, then sign-up → `/plan/start`
(one question, MAIRO writes the strategy, the owner approves it) →
`/plan/activate` (choose MAIRO Pro or Scale) → the launch page connects Meta.
Check live once deployed:

- a reply changes the plan and lists what changed; with `ANTHROPIC_API_KEY`
  set it should say nothing about "MAIRO's rules" (that label means the AI
  wasn't used);
- a fresh account from "I like it — get started" lands on `/plan/start`, not
  the 9-step setup.

**Payment is the open step.** Buying MAIRO Pro or Scale there needs
`STRIPE_SECRET_KEY` plus `STRIPE_PRICE_PRO` and `STRIPE_PRICE_SCALE_V2`
(the Stripe setup, deferred). Until they're set, `/plan/activate` says so
("Payments aren't switched on…" or "This plan can't be bought here yet") and
the plan stays saved.

## Deployed 14 October 2026 — check it live

Pushed 69b169e (the 17 commits after 238bd1a). Vercel's Production
deployment of `mairo` succeeded at 17:51 UTC (GitHub deployment 7072972030,
https://mairo-tdu6aq08c-mairo1.vercel.app), so `vercel-build` applied the
three migrations (20261116120000, 20261117120000, 20261118120000). It hasn't
been looked at live yet — this environment can't reach the site. Check:

- `/` shows "Your Business Has More Potential. Let MAIRO Show You." and the
  three ways in, with "Build My Free Ad Plan";
- a described business, an Instagram username and a website each reach the
  plan (on real Instagram, a login wall is the likely answer — it should say
  so and offer to describe the business);
- `/help`, `/solutions/online-stores` and the walkthrough video load;
- signed in: Settings → Team, and Campaigns → Pause everything (on a test
  account with nothing running).

`docs/VERIFICATION-REPORT.md` has each requirement's status and what's left.

## Deployed 13 October 2026 — check it live

Pushed 9f17d87 (everything since b430c36). Vercel's Production deployment
of `mairo` succeeded at 20:47 UTC (GitHub deployment 7049695675,
https://mairo-hocu3avgs-mairo1.vercel.app), so `vercel-build` applied the four
new migrations (website tracking, suggested ads, confirmed economics, video
render). It hasn't been looked at live yet — the session that deployed it
couldn't reach the site. Check:

- `/` shows the 24-second story, not the AI-team diagram (HERO_CLASSIC_PERCENT
  now defaults to 0; setting it brings the old page back for that share);
- `/preview`, `/tools` and a tool page load, and the hero's button opens the
  preview with the typed address;
- "Watch as a video" plays in a real browser;
- on a test account, one edited video renders (needs the ffmpeg-static binary
  in the function bundle and BLOB_READ_WRITE_TOKEN).

`docs/REQUIREMENTS-MATRIX.md` lists every requirement against the code.

## Blocking a real launch

**1. Test one live Meta campaign — done (10 October 2026).** A campaign built
in MAIRO was launched on the owner's live ad account at $1/day, Meta approved
it, and pausing it from MAIRO showed "Paused · confirmed by Meta" with the
campaign Off in Ads Manager. That proves the campaign → ad set → ad pipeline,
the picture upload and pause against the real Meta API. (Earlier the same day,
connecting Meta failed with "URL Blocked" because the return address followed
Vercel's production domain, www.mairo.io; it now follows the address the
visitor is on, and the connection then went through.)

**2. Meta App Review — approved (October 2026).** Any Facebook account can now
connect, not only people with a role on the app. (The posting permissions are
a separate review — item 7.)

**3. Billing is on (10 October 2026).** `BILLING_ENFORCED=1` is set in Vercel
(Production) and deployed. Checked live: an account with no plan sees "Choose a
plan" in its first steps, Create answers "Choose a MAIRO plan to activate your
strategy", the free advertising plan still works, and pausing is never blocked.
Next: one live Starter trial, cancelled inside the 7 days, to see the cancel
flow end to end on the live Stripe account.

This is now the switch that makes two other things real, so nothing else needs
changing when it flips: the AI specialists are locked behind a paid plan (the
index, the chat page, and the API, which answers 402), and "choose a plan" is
the first outstanding step on the dashboard checklist. Both are invisible while
the variable is off, by design.

**4. CRON_SECRET — set.** Both crons in `vercel.json` refuse every request
without it — including Vercel's own. Keep it marked **Secret**, not Config.

`/api/cron/launch` fires scheduled campaign starts; until the secret is set, a
campaign booked for Friday 6am starts whenever the customer next opens the
dashboard instead. `/api/cron/review` re-runs safety checks that could not run
at all, which is the only way a creative ever ends up at IN_REVIEW; without the
secret those retry only when the customer opens their creatives page, or when
you press the button on `/aios/creatives`.

Hobby allows **two** crons and no more, so there is no room for a third without
upgrading — and a third would fail the deployment the same silent way an
over-frequent schedule does.

Two things worth knowing about the schedule itself. **Hobby refuses to deploy
a cron that runs more than once a day** — it does not quietly run it less
often, it fails the build with "Hobby accounts are limited to daily cron jobs".
An hourly entry blocked every deployment for days while the last good build
kept serving, which looks exactly like a frozen site with nothing broken. The
schedule is daily for that reason; on Pro it can go back to hourly.

And the granularity is the cron's, not the customer's: the start time is a
floor that Meta also enforces through the ad set's own `start_time`, so a
campaign never begins early — it can begin up to one cron interval late. On
Hobby that interval is a day, so timeliness comes from the dashboard render
path instead, and the cron is only the backstop for someone who books a launch
and then doesn't visit.

**5. Stripe — done.** The site now runs on a new Stripe account (live mode,
restricted `rk_live_` key without payout/transfer access). Starter $149.99,
Growth $239.99 and Scale $499.99 exist as monthly prices, `/aios/setup` shows
all three matching, the customer portal is configured, and the webhook listens
for the four events the route handles. After any future price change, create a
new Price rather than editing one, and point `STRIPE_PRICE_*` at it.

Organizations that went through checkout under the old account carry a
customer id the new key can't see; checkout replaces it automatically.

Studio and Agency have no Stripe prices yet, so they show "Not available yet".

**Billing is enforced** — see item 3.

**6. Old plan rows are cleared on deploy.** PlanConfig overrides the compiled
plans, so rows seeded under the old pricing would have kept the old prices and
limits on every in-app screen. The `meta_only_plan_reset` migration deletes
them, and the code defaults apply. After any *later* pricing change, run
`npm run plans:sync` (prints a diff) and `-- --write` to apply it.

**7. Social media posting: discontinued.** MAIRO doesn't post to Instagram or
Facebook profiles on any plan, the earlier $499.99 Scale plan included (Meta
never approved the posting permissions, so it never published for a customer).
Nobody has access, the daily job no longer publishes or plans posts, the
connect dialog never asks for posting permissions, and nothing in the app links
to it. Saved posts are kept until deleted. Instagram and Facebook *ads* are
unaffected. In the Meta developer dashboard, remove the Instagram
content-publishing use case and `pages_manage_posts` if they were added; don't
submit App Review round 2.

**7c. After App Review: put the customer-action question into Create.** The
Mission already asks "What do you want customers to do?" and prefills Create.
The wizard's own first step still uses its existing outcome wording because
its steps are frozen while review is pending.

**8. Payment flow proven — done.** A live trial checkout came back through
the webhook and the account showed Starter on a free trial.

**9. Watch the first real Mairo Decisions.** The rules are tested against
constructed figures (`npm run check:decisions`), not yet against a live
account's. Before anyone switches on AI Assist or Full Autopilot, check the
first week of decisions on a real campaign. Every automatic change is in
Mairo Activity.

**10. `ANTHROPIC_API_KEY` — set.** Powers the Ad Score, Business Analyzer,
Fix with AI, One-Click Fix and the social post captions.

**11. A switch to flip when the time comes.** (`META_POSTING_APPROVED=1` only
matters if posting comes back; see item 7.) `NEXT_PUBLIC_SUPPORT_EMAIL` once a monitored mailbox exists
on a business domain (e.g. on mairo.io); until then the legal pages show the
current Gmail address. Redeploy after setting it.

**12. Legal review before charging the first customers.** Have a qualified
person check: the exact registered name of the operating company (the pages
say "BLING Marketing"); the missing governing-law/jurisdiction clause in the
Terms; whether "the current month isn't refunded" (on cancelling and on
account deletion) holds where your customers are; the "within 30 days"
backup and log promise — confirm Neon's history retention and Vercel's log
retention on your plans are 30 days or less; and whether the processors list
(Meta, Anthropic, OpenAI, Google, Stripe, Twilio, Neon, Vercel) needs data
processing agreements referenced. Also: whether MAIRO is a controller or a
processor for customers' leads and store shoppers (the privacy policy now says
those are "held on your behalf" — confirm that's the right legal footing);
whether the Terms should require customers to have their own lawful basis for
collecting leads and for sending hashed shopper details, IP addresses and
click IDs to Meta; whether the policy needs an international-transfer section
(every processor above is US-based); and which privacy laws (GDPR, UK GDPR,
CCPA/CPRA) apply to where your first customers are, and whether the "Your
rights" section needs to name them.

## TikTok (retired)

MAIRO no longer runs TikTok. The `TIKTOK_*` variables in Vercel can be deleted,
and the pending app on TikTok's developer portal can be withdrawn. The enum
value and old tables stay so existing rows still load.

## Smaller, whenever

**8. Google Cloud project** for the Tag Manager API, so MAIRO can install the
tracking tags itself instead of handing over a file. The file works today.

**9. www.mairo.io — connected in Vercel, not switched on yet.** Vercel shows
mairo.io (308 → www.mairo.io) and www.mairo.io (Production) as Valid
Configuration. www is the main address, as Vercel recommends; the app follows
whatever `NEXT_PUBLIC_APP_URL` says. To switch over, in this order, so Facebook
and Google sign-in keep working throughout:

1. Confirm https://www.mairo.io loads with a valid certificate from outside
   Xfinity (phone on mobile data, or ssllabs.com). Xfinity's "Advanced
   Security" flagged the new domain; get it reviewed through Xfinity's report
   form and check VirusTotal before customers or Meta see it.
2. Add the new addresses everywhere that keeps one — `/aios/setup` → "Addresses
   outside services keep" lists each with its exact value once
   `NEXT_PUBLIC_APP_URL` is set; before that they are, on www.mairo.io:
   Meta Valid OAuth Redirect URI `https://www.mairo.io/api/meta/callback`,
   App domains `mairo.io`, privacy/terms/data-deletion links; Google
   redirect URIs `https://www.mairo.io/api/auth/callback/google` and
   `https://www.mairo.io/api/gtm/callback`, origin `https://www.mairo.io`;
   Stripe webhook endpoint `https://www.mairo.io/api/stripe/webhook` (edit the
   URL — that keeps the signing secret). Keep the old `.vercel.app` entries.
3. Vercel → Environment Variables (Production):
   `NEXT_PUBLIC_APP_URL=https://www.mairo.io`. The Facebook and Tag Manager
   return addresses follow it. If `AUTH_URL` or `NEXTAUTH_URL` is set, change
   it to the same or remove it. Redeploy.
4. Check: mairo-three.vercel.app pages redirect to www.mairo.io (API routes
   stay, on purpose), Facebook login and Google sign-in work, and the next
   Stripe event shows as delivered.

Until step 3, keep an eye on `/aios/setup` → "Meta OAuth redirect URI": with
no `NEXT_PUBLIC_APP_URL` it comes from Vercel's production-domain variable,
which may now name mairo.io. If it does, either register it in Meta or pin
`META_REDIRECT_URI=https://mairo-three.vercel.app/api/meta/callback` (and
`GOOGLE_REDIRECT_URI` likewise) until you switch.

Building the domain's reputation (security filters rate new domains low):
- Google Search Console: add `mairo.io` as a Domain property (DNS TXT record),
  then submit `https://www.mairo.io/sitemap.xml`. Or set
  `GOOGLE_SITE_VERIFICATION` and use the HTML-tag method.
- Meta Business Settings → Brand safety → Domains: add mairo.io and verify it
  (DNS TXT, or set `META_DOMAIN_VERIFICATION`). Needed before ads link to it.
- Until there's a mailbox on the domain, publish "no mail" records so nobody
  can send email pretending to be mairo.io: TXT `@` = `v=spf1 -all` and TXT
  `_dmarc` = `v=DMARC1; p=reject;`. Replace them when email is set up.
- The site already sends HSTS and other security headers and serves
  `/.well-known/security.txt`.

Later: a support mailbox on the domain (needs email hosting and MX records) to
replace the Gmail address — set `NEXT_PUBLIC_SUPPORT_EMAIL`.

**13. A public Founding Customer page — needs your terms first.** The
program exists inside MAIRO (AIOS → Customers marks a business as a founding
customer; their first-30-days card says so and points them to Feedback), but
nothing public describes it, because what it offers is a business decision:
who qualifies, how to ask to join, and whether it carries any price, discount
or commitment. Once those are decided, the page is short to build —
`scripts/check-capabilities.ts` already scans `src/app/founding/page.tsx` for
banned claims.

**14. Case studies stay off until there's a real one.** Businesses can give
permission in Account → "Share my results anonymously", and the `CaseStudy`
table is there, but no page shows any until a consenting customer has measured
results with dates and limits (capability `case-studies`, unavailable).

## Standing caveat

Nothing in this repo has run against live Meta, Google or Anthropic
from the development container — there are no credentials in it. Everything is
verified by construction, by the `npm run check:*` scripts, and against mock
servers. The first real connection to each is where surprises will show up.
