// Checks "Use an existing post → An Instagram post", from the Meta connection
// to the ad MAIRO builds, against a fake Meta that answers like the real one:
//
// - GET /{ig-user-id}/media is refused (#10) unless the token was granted
//   instagram_basic — Meta's documented requirement, and the reason customers
//   saw no Instagram posts: MAIRO's login never asked for it.
// - /{page}?fields=instagram_business_account comes back empty for a token
//   without pages_read_engagement (an older connection), and the ad account's
//   connected_instagram_accounts still names the account.
// - Posts come a page at a time, with paging.cursors.after and paging.next.
//
// Covered: an older connection, a fresh one, two Instagram accounts (the list
// scoped to the one chosen), a post on a later page, a genuinely empty account,
// Meta's permission and token errors kept apart from "no posts", video /
// carousel / reel thumbnails, posts Meta says can't be promoted, and a saved
// draft whose Instagram post becomes the ad creative MAIRO sends to Meta
// (object_id, instagram_user_id, source_instagram_media_id; PAUSED) — and the
// post re-checked before that, so one on somebody else's account, deleted, or
// unpromotable never reaches Meta. Tokens never appear in anything returned or
// logged.
//
//   npm run check:instagram-posts   (local database; simulated Meta only)

import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { withGraphTransport } from "../src/lib/meta/client";
import { encryptSecret } from "../src/lib/crypto/secret-box";
import { checkInstagramPostForAd, instagramPostView, listInstagramPostsPage } from "../src/lib/meta/instagram-posts";
import { buildMetaAuthUrl, INSTAGRAM_POSTS_SCOPE } from "../src/lib/meta/oauth";
import { getAdapter } from "../src/lib/ad-platforms/registry";
import { newPlan } from "../src/lib/campaigns/plan";
import { planFormEntries } from "../src/lib/campaigns/plan-form";
import { metaPostToRun } from "../src/lib/campaigns/sales-source";

const TAG = `igposts-${Date.now()}`;
const PAGE = "5550001";
const IG_PAGE = "17841400000000001"; // linked to the Page
const IG_ADS = "17841400000000002"; // connected to the ad account only
const IG_OTHER = "17841400000000999"; // somebody else's
const ACT = "act_777";

type Org = { id: string; token: string };
const orgs: Record<string, Org> = {};

// What each token was granted, and how the fake account is set up.
const granted = new Map<string, string[]>();
let mediaFailure: { code: number; status: number; message: string } | null = null;
let eligibilityKnown = true;
const asked: { method: string; path: string; token: string | null; params: URLSearchParams; body: URLSearchParams | null }[] = [];

const post = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  caption: `Post ${id.slice(-3)}`,
  media_type: "IMAGE",
  media_product_type: "FEED",
  media_url: `https://cdn.example/${id}.jpg`,
  permalink: `https://instagram.com/p/${id}`,
  timestamp: "2026-11-01T10:00:00+0000",
  ...extra,
});
// IG_PAGE has 30 posts over two pages; the last one is the "older post".
const PAGE_POSTS = Array.from({ length: 30 }, (_, i) => post(`9000000000${String(100 + i)}`));
const ADS_POSTS = [post("8000000000101", { caption: "Ads account post" })];

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const graphError = (code: number, message: string, status = 400) => json({ error: { message, type: "OAuthException", code } }, status);

const fakeMeta: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  const path = url.pathname.replace(/^\/v\d+\.\d+/, "");
  const method = (init?.method ?? "GET").toUpperCase();
  const body = init?.body ? new URLSearchParams(String(init.body)) : null;
  const token = url.searchParams.get("access_token") ?? body?.get("access_token") ?? null;
  asked.push({ method, path, token, params: url.searchParams, body });
  const scopes = granted.get(token ?? "");
  if (!scopes) return graphError(190, "Error validating access token: Session has expired.", 400);
  const fields = url.searchParams.get("fields") ?? "";

  if (path === "/me/permissions") return json({ data: scopes.map((permission) => ({ permission, status: "granted" })) });
  if (path === `/${PAGE}` && fields === "instagram_business_account") {
    return json(scopes.includes("pages_read_engagement") ? { id: PAGE, instagram_business_account: { id: IG_PAGE } } : { id: PAGE });
  }
  if (path === `/${ACT}/connected_instagram_accounts`) {
    const accounts = (token ?? "").includes("multi") ? [{ id: IG_PAGE, username: "fernleaf" }, { id: IG_ADS, username: "fernleaf.studio" }] : (token ?? "").includes("empty") ? [] : [{ id: IG_PAGE, username: "fernleaf" }];
    return json({ data: accounts });
  }
  if ((path === `/${IG_PAGE}` || path === `/${IG_ADS}`) && fields === "username,profile_picture_url") {
    if (!scopes.includes("instagram_basic")) return graphError(10, "(#10) Application does not have permission for this action");
    return json({ username: path === `/${IG_PAGE}` ? "fernleaf" : "fernleaf.studio", profile_picture_url: "https://cdn.example/pic.jpg" });
  }
  if (path === `/${IG_PAGE}/media` || path === `/${IG_ADS}/media` || path === "/17841400000000003/media") {
    if (!scopes.includes("instagram_basic")) return graphError(10, "(#10) Application does not have permission for this action");
    if (mediaFailure) return graphError(mediaFailure.code, mediaFailure.message, mediaFailure.status);
    if (!eligibilityKnown && fields.includes("boost_eligibility_info")) return graphError(100, "(#100) Tried accessing nonexisting field (boost_eligibility_info) on node type (IGMedia)");
    if (path === "/17841400000000003/media") return json({ data: [] });
    const all = path === `/${IG_PAGE}/media` ? PAGE_POSTS : ADS_POSTS;
    const limit = Number(url.searchParams.get("limit") ?? 25);
    const start = url.searchParams.get("after") ? Number(url.searchParams.get("after")!.replace("cur", "")) : 0;
    const slice = all.slice(start, start + limit);
    const more = start + limit < all.length;
    return json({ data: slice, paging: { cursors: { before: `cur${start}`, after: `cur${start + limit}` }, ...(more ? { next: `https://graph.facebook.com/v25.0${path}?after=cur${start + limit}` } : {}) } });
  }
  // One media item, for the check before the ad is built.
  const one = path.match(/^\/(\d{10,})$/);
  if (one && method === "GET") {
    if (!scopes.includes("instagram_basic")) return graphError(10, "(#10) Application does not have permission for this action");
    const id = one[1];
    if (id === "9000000000999") return graphError(100, "Unsupported get request. Object with ID '9000000000999' does not exist, cannot be loaded due to missing permissions, or does not support this operation", 400);
    const owner = id === "7000000000001" ? IG_OTHER : id.startsWith("8") ? IG_ADS : IG_PAGE;
    return json({
      id,
      owner: { id: owner },
      media_product_type: "FEED",
      boost_eligibility_info: id === "9000000000555" ? { eligible_to_boost: false, boost_ineligible_reason: "COPYRIGHTED_MUSIC" } : { eligible_to_boost: true },
    });
  }
  if (path === `/${ACT}/adcreatives` && method === "POST") return json({ id: "CREATIVE-1" });
  if (path === `/${ACT}/ads` && method === "POST") return json({ id: "AD-1" });
  return json({ data: [] });
};
const viaMeta = <T,>(fn: () => Promise<T>) => withGraphTransport({ fetch: fakeMeta, record: false, retryBaseMs: 1 }, fn);

let passed = 0;
async function check(name: string, fn: () => Promise<void>) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}

async function makeOrg(key: string, scopes: string[]): Promise<Org> {
  const id = `${TAG}-${key}`;
  const token = `TOKEN-${key}-${TAG}`;
  granted.set(token, scopes);
  await db.organization.create({ data: { id, name: `IG ${key}`, subscriptionTier: "PRO", subscriptionStatus: "active", hasPaid: true, currentPeriodEnd: new Date(Date.now() + 20 * 86_400_000) } });
  await db.metaAdAccount.create({ data: { organizationId: id, metaAdAccountId: ACT, pageId: PAGE, pageName: "Fernleaf", accessToken: encryptSecret(token) } });
  orgs[key] = { id, token };
  return orgs[key];
}

const ADS = ["ads_management", "pages_show_list", "business_management"];
const FULL = [...ADS, "pages_read_engagement", "instagram_basic"];

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");
  const logged: string[] = [];
  const realError = console.error;
  console.error = (...args: unknown[]) => void logged.push(args.map(String).join(" "));

  try {
    // An older connection: made before pages_read_engagement and without
    // instagram_basic — exactly what every customer's connection is today.
    const older = await makeOrg("older", ADS);
    const fresh = await makeOrg("fresh", FULL);
    const multi = await makeOrg("multi", FULL);
    const lost = await makeOrg("empty", ADS); // no page permission, nothing on the ad account
    const expired = await makeOrg("expired", FULL);
    granted.delete(expired.token);

    await check("the login only asks for instagram_basic when the customer allows Instagram posts", async () => {
      process.env.META_APP_ID ??= "123";
      const everyday = new URL(buildMetaAuthUrl("s", { origin: "http://localhost:3200" })).searchParams.get("scope")!.split(",");
      assert.ok(!everyday.includes(INSTAGRAM_POSTS_SCOPE), "the everyday login doesn't ask for it (not approved for MAIRO yet)");
      const allow = new URL(buildMetaAuthUrl("s", { origin: "http://localhost:3200", rerequest: true, extraScopes: [INSTAGRAM_POSTS_SCOPE, "pages_manage_posts"] }));
      const scopes = allow.searchParams.get("scope")!.split(",");
      assert.ok(scopes.includes(INSTAGRAM_POSTS_SCOPE) && everyday.every((s) => scopes.includes(s)), "asked on top of the usual set, never instead of it");
      assert.ok(!scopes.includes("pages_manage_posts"), "only MAIRO's own extra scope can be added");
      assert.equal(allow.searchParams.get("auth_type"), "rerequest");
    });

    await check("older connection: the account is recovered from the ad account, and the customer is asked to allow access to posts", async () => {
      const r = await viaMeta(() => listInstagramPostsPage(older.id));
      assert.equal(r.ok, false);
      if (r.ok) return;
      assert.equal(r.problem, "needs_permission", "not 'no posts' and not 'no Instagram'");
      assert.deepEqual(r.identities.map((i) => i.id), [IG_PAGE], "found via connected_instagram_accounts although the Page lookup came back empty");
      assert.equal(r.identities[0].username, "fernleaf");
      assert.equal(r.identityId, IG_PAGE);
      assert.ok(!asked.some((a) => a.path.endsWith("/media") && a.token === older.token), "doesn't ask for posts Meta will refuse");
    });

    await check("older connection with no account found anywhere: reconnect (permissions), not 'you have no Instagram'", async () => {
      const r = await viaMeta(() => listInstagramPostsPage(lost.id));
      assert.equal(r.ok, false);
      if (!r.ok) assert.equal(r.problem, "reconnect");
    });

    await check("expired token: reconnect", async () => {
      const r = await viaMeta(() => listInstagramPostsPage(expired.id));
      assert.equal(r.ok, false);
      if (!r.ok) assert.equal(r.problem, "reconnect");
    });

    await check("fresh connection: the Page's Instagram posts, newest first, a page at a time", async () => {
      const r = await viaMeta(() => listInstagramPostsPage(fresh.id));
      assert.ok(r.ok);
      if (!r.ok) return;
      assert.equal(r.identityId, IG_PAGE);
      assert.equal(r.identities[0].username, "fernleaf");
      assert.equal(r.identities[0].via, "page");
      assert.equal(r.posts.length, 24);
      assert.equal(r.posts[0].imageUrl, `https://cdn.example/${PAGE_POSTS[0].id}.jpg`);
      assert.ok(r.nextCursor, "there are older posts");
    });

    await check("a post on a later page is reached with 'Show older posts'", async () => {
      const first = await viaMeta(() => listInstagramPostsPage(fresh.id));
      assert.ok(first.ok && first.nextCursor);
      if (!first.ok) return;
      const older = PAGE_POSTS[29].id;
      assert.ok(!first.posts.some((p) => p.id === older));
      const second = await viaMeta(() => listInstagramPostsPage(fresh.id, { identityId: IG_PAGE, after: first.nextCursor }));
      assert.ok(second.ok);
      if (!second.ok) return;
      assert.ok(second.posts.some((p) => p.id === older), "the older post is on the second page");
      assert.equal(second.nextCursor, null, "and that's the end");
      const sent = asked.filter((a) => a.path === `/${IG_PAGE}/media`).at(-1)!;
      assert.equal(sent.params.get("after"), first.nextCursor);
    });

    await check("a cursor can't be sent for a different account, or as anything but a cursor", async () => {
      const r = await viaMeta(() => listInstagramPostsPage(fresh.id, { identityId: IG_PAGE, after: "x&access_token=steal" }));
      assert.ok(r.ok);
      assert.equal(asked.filter((a) => a.path === `/${IG_PAGE}/media`).at(-1)!.params.get("after"), null);
    });

    await check("two Instagram accounts: both offered, the list scoped to the chosen one", async () => {
      const a = await viaMeta(() => listInstagramPostsPage(multi.id));
      assert.ok(a.ok);
      if (!a.ok) return;
      assert.deepEqual(a.identities.map((i) => [i.id, i.username, i.via]), [[IG_PAGE, "fernleaf", "page"], [IG_ADS, "fernleaf.studio", "ad_account"]]);
      assert.equal(a.identityId, IG_PAGE, "the Page's account first");
      const b = await viaMeta(() => listInstagramPostsPage(multi.id, { identityId: IG_ADS }));
      assert.ok(b.ok);
      if (!b.ok) return;
      assert.equal(b.identityId, IG_ADS);
      assert.deepEqual(b.posts.map((p) => p.message), ["Ads account post"], "only that account's posts");
      const c = await viaMeta(() => listInstagramPostsPage(multi.id, { identityId: IG_OTHER }));
      assert.ok(c.ok && c.identityId === IG_PAGE, "an account that isn't the business's falls back to its own, and says so");
      assert.ok(!asked.some((x) => x.path === `/${IG_OTHER}/media`), "never read");
    });

    await check("a genuinely empty account is 'no posts yet' — distinct from every error", async () => {
      // An account whose media edge answers with nothing.
      const solo = await makeOrg("solo", FULL);
      const realFetch = fakeMeta;
      const emptyMeta: typeof fetch = async (input, init) => {
        const u = new URL(String(input));
        if (u.pathname.endsWith(`/${PAGE}`) && u.searchParams.get("fields") === "instagram_business_account") return json({ instagram_business_account: { id: "17841400000000003" } });
        if (u.pathname.endsWith("/connected_instagram_accounts")) return json({ data: [] });
        return realFetch(input, init);
      };
      const r = await withGraphTransport({ fetch: emptyMeta, record: false, retryBaseMs: 1 }, () => listInstagramPostsPage(solo.id));
      assert.ok(r.ok, "an empty account is not a failure");
      if (r.ok) {
        assert.deepEqual(r.posts, []);
        assert.equal(r.nextCursor, null);
      }
    });

    await check("Meta's errors are told apart: permission, token, outage", async () => {
      mediaFailure = { code: 200, status: 403, message: "(#200) Requires instagram_basic permission to manage the object" };
      let r = await viaMeta(() => listInstagramPostsPage(fresh.id));
      assert.ok(!r.ok && r.problem === "reconnect", "granted, but Meta refuses this account: reconnect / check access");
      mediaFailure = { code: 2, status: 500, message: "An unexpected error has occurred. Please retry your request later." };
      r = await viaMeta(() => listInstagramPostsPage(fresh.id));
      assert.ok(!r.ok && r.problem === "meta_error", "Meta's own failure: try again");
      mediaFailure = null;
      r = await viaMeta(() => listInstagramPostsPage(older.id));
      assert.ok(!r.ok && r.problem === "needs_permission");
    });

    await check("an API version without the eligibility field still lists the posts", async () => {
      eligibilityKnown = false;
      const r = await viaMeta(() => listInstagramPostsPage(fresh.id));
      eligibilityKnown = true;
      assert.ok(r.ok && r.posts.length === 24);
    });

    await check("videos, reels and carousels show a picture; ad-only media and stories aren't offered; unpromotable posts say why", async () => {
      const video = instagramPostView({ id: "1001", media_type: "VIDEO", media_product_type: "REELS", thumbnail_url: "https://cdn.example/t.jpg" })!;
      assert.equal(video.imageUrl, "https://cdn.example/t.jpg");
      assert.ok(video.isReel);
      const musicVideo = instagramPostView({ id: "1002", media_type: "VIDEO", media_product_type: "FEED" })!;
      assert.ok(musicVideo, "a video Meta returns without a media_url (licensed music) is still listed");
      assert.equal(musicVideo.imageUrl, null);
      const carousel = instagramPostView({ id: "1003", media_type: "CAROUSEL_ALBUM", media_url: "https://cdn.example/v.mp4", children: { data: [{ media_type: "VIDEO", thumbnail_url: "https://cdn.example/c1.jpg" }] } })!;
      assert.equal(carousel.imageUrl, "https://cdn.example/c1.jpg", "a carousel starting with a video shows that video's thumbnail, not the video file");
      assert.equal(instagramPostView({ id: "1004", media_type: "IMAGE", media_product_type: "AD", media_url: "https://x.example/a.jpg" }), null);
      assert.equal(instagramPostView({ id: "1005", media_type: "IMAGE", media_product_type: "STORY", media_url: "https://x.example/a.jpg" }), null);
      const blocked = instagramPostView({ id: "1006", media_type: "VIDEO", thumbnail_url: "https://x.example/t.jpg", boost_eligibility_info: { eligible_to_boost: false, boost_ineligible_reason: "COPYRIGHTED_MUSIC" } })!;
      assert.equal(blocked.eligible, false);
      assert.match(blocked.ineligibleReason!, /copyrighted music/);
      assert.equal(instagramPostView({ id: "1007", media_type: "IMAGE", media_url: "http://insecure.example/a.jpg" })!.imageUrl, null, "only https pictures are shown");
    });

    await check("the post is re-checked before the ad: owner, existence, eligibility", async () => {
      let c = await viaMeta(() => checkInstagramPostForAd(multi.id, "8000000000101"));
      assert.deepEqual(c, { ok: true, instagramUserId: IG_ADS }, "runs as the account the post is on");
      c = await viaMeta(() => checkInstagramPostForAd(multi.id, "8000000000101", IG_PAGE));
      assert.ok(!c.ok, "not as a different account picked for the ad");
      c = await viaMeta(() => checkInstagramPostForAd(fresh.id, "7000000000001"));
      assert.ok(!c.ok && /isn't on an Instagram account/.test(c.error), "somebody else's post is refused");
      c = await viaMeta(() => checkInstagramPostForAd(fresh.id, "9000000000999"));
      assert.ok(!c.ok && /no longer exists/.test(c.error));
      c = await viaMeta(() => checkInstagramPostForAd(fresh.id, "9000000000555"));
      assert.ok(!c.ok && /can't be promoted/.test(c.error));
      c = await viaMeta(() => checkInstagramPostForAd(older.id, PAGE_POSTS[0].id));
      assert.ok(!c.ok && /allow access to your Instagram posts/.test(c.error));
      c = await viaMeta(() => checkInstagramPostForAd(fresh.id, "12345_678"));
      assert.ok(!c.ok, "not an Instagram media id");
    });

    await check("a saved draft with an Instagram post becomes that post's ad on Meta — paused, as the right account", async () => {
      const chosen = PAGE_POSTS[29]; // from the second page
      const plan = {
        ...newPlan({ service: "meta", businessName: "Fernleaf", website: "https://fernleaf.example", offering: "Mugs", targetAudience: null, differentiator: null, messageChannel: "MESSENGER", timeZone: "America/New_York", metaPercent: 100 }),
        adChoice: "INSTAGRAM_POST" as const,
        selectedPost: { id: chosen.id, message: chosen.caption, imageUrl: chosen.media_url, permalink: chosen.permalink, createdAt: chosen.timestamp },
        instagramUserId: IG_PAGE,
      };
      // The draft round-trips through JSON (CampaignDraft.data) and the form.
      const saved = JSON.parse(JSON.stringify(plan));
      assert.equal(saved.instagramUserId, IG_PAGE);
      const form = new Map(planFormEntries(saved, { draftId: null }));
      assert.equal(form.get("adSource"), "INSTAGRAM_POST");
      assert.equal(form.get("boostInstagramMediaId"), chosen.id);
      assert.ok(!form.has("ads"), "no generated ad alongside the post");
      const toRun = metaPostToRun({ adSource: "INSTAGRAM_POST", boostPostId: null, boostInstagramMediaId: chosen.id }, { salesAdSource: "MAIRO_CREATES", boostPostId: null });
      assert.equal(toRun.instagramMediaId, chosen.id);

      const before = asked.length;
      const ad = await viaMeta(() =>
        getAdapter("META")!.createAd({
          organizationId: fresh.id,
          externalAdGroupId: "ADSET-1",
          name: "Fernleaf — Instagram post",
          creative: { aspectRatio: "SQUARE_1_1", headline: null, primaryText: null, cta: null, imageData: null },
          boostInstagramMediaId: toRun.instagramMediaId,
          destination: { type: "WEBSITE", url: "https://fernleaf.example" },
        } as never)
      );
      assert.ok(ad.ok, ad.ok ? "" : ad.error.message);
      const sent = asked.slice(before);
      const creative = sent.find((a) => a.path === `/${ACT}/adcreatives`)!;
      const p = creative.body ?? creative.params;
      assert.equal(p.get("object_id"), PAGE);
      assert.equal(p.get("instagram_user_id"), IG_PAGE);
      assert.equal(p.get("source_instagram_media_id"), chosen.id);
      assert.equal(p.get("instagram_actor_id"), null, "the field Meta replaced in v22 isn't sent");
      assert.ok(!p.get("object_story_spec") && !p.get("object_story_id"));
      const created = sent.find((a) => a.path === `/${ACT}/ads`)!;
      const q = created.body ?? created.params;
      assert.equal(q.get("status"), "PAUSED", "built switched off — nothing delivers or spends until the customer launches");
      assert.match(q.get("creative") ?? "", /CREATIVE-1/);
      assert.ok(sent.some((a) => a.path === `/${chosen.id}`), "the post was checked with Meta first");
    });

    await check("an Instagram post Meta says can't be promoted never reaches Meta as an ad", async () => {
      const before = asked.length;
      const ad = await viaMeta(() =>
        getAdapter("META")!.createAd({
          organizationId: fresh.id,
          externalAdGroupId: "ADSET-1",
          name: "x",
          creative: { aspectRatio: "SQUARE_1_1", headline: null, primaryText: null, cta: null, imageData: null },
          boostInstagramMediaId: "9000000000555",
          destination: { type: "WEBSITE", url: "https://fernleaf.example" },
        } as never)
      );
      assert.ok(!ad.ok);
      assert.ok(!asked.slice(before).some((a) => a.method === "POST"), "nothing created");
    });

    await check("each business's lookups use only its own token; no token in results or logs", async () => {
      for (const o of Object.values(orgs)) {
        const r = await viaMeta(() => listInstagramPostsPage(o.id));
        const text = JSON.stringify(r);
        for (const other of Object.values(orgs)) assert.ok(!text.includes(other.token), "no token in what the picker receives");
      }
      for (const a of asked) {
        if (!a.token) continue;
        const owner = Object.values(orgs).find((o) => o.token === a.token);
        assert.ok(owner, "every call carries one of the test businesses' own tokens");
      }
      const all = logged.join("\n");
      for (const o of Object.values(orgs)) assert.ok(!all.includes(o.token), "no token in the server log");
    });
  } finally {
    console.error = realError;
    await db.metaAdAccount.deleteMany({ where: { organizationId: { startsWith: TAG } } });
    await db.organization.deleteMany({ where: { id: { startsWith: TAG } } });
  }
  console.log(`\nInstagram posts: ${passed} checks passed. Simulated Meta only — nothing sent to Meta, built, or spent.`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
