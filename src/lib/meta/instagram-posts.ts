import { metaGraphRequest } from "@/lib/meta/client";
import { loadMetaConnection, type MetaConnection } from "@/lib/meta/connection";
import { INSTAGRAM_POSTS_SCOPE } from "@/lib/meta/oauth";
import { classifyMetaFailure, errorFields } from "@/lib/meta-intelligence/errors/classify";
import {
  INSTAGRAM_MEDIA_ID,
  identityLabel,
  type InstagramIdentity,
  type InstagramPostView,
  type InstagramPostsView,
  type InstagramProblem,
} from "@/lib/campaigns/sales-source";

// An existing Instagram post run as a Meta ad: which Instagram accounts the
// business's ads can run as, their posts (a page at a time), and the check
// made again before the ad is built.
//
// Meta's rules, from its own documentation (Instagram API with Facebook Login,
// and the Marketing API's "Use Posts as Instagram Ads"):
//
// - Listing an account's posts, GET /{ig-user-id}/media, needs instagram_basic
//   on the person's user token, plus a Page permission. ads_management,
//   pages_read_engagement and business_management alone are refused. MAIRO's
//   everyday login doesn't ask for instagram_basic (see INSTAGRAM_POSTS_SCOPE),
//   which is why posts never showed: Meta refused the read, and the refusal
//   was shown as a sentence with nothing to press — or, for a connection made
//   before pages_read_engagement was approved, as "no Instagram linked".
// - The ad is a creative with object_id (the Page), instagram_user_id (the IG
//   account) and source_instagram_media_id (the post) — instagram_actor_id was
//   replaced by instagram_user_id in Marketing API v22.
// - Feed photos, videos, carousels and reels can run; stories come from a
//   different edge and Instagram TV can't. Posts with copyrighted music or
//   interactive elements can't be boosted, which Meta reports per post in
//   boost_eligibility_info.
//
// The accounts offered are only ever the ones Meta returns for this business's
// own Page and ad account, read with its own token, and a post is checked to
// belong to one of them before it becomes an ad. Tokens never appear in what
// is returned or logged.

const PAGE_SIZE = 24;
const MEDIA_FIELDS = [
  "id",
  "caption",
  "media_type",
  "media_product_type",
  "media_url",
  "thumbnail_url",
  "permalink",
  "timestamp",
  "children{media_type,media_url,thumbnail_url}",
];
const ELIGIBILITY_FIELD = "boost_eligibility_info";
/** An opaque Graph paging cursor, as Meta hands it out. */
const CURSOR = /^[A-Za-z0-9_\-=%.]{1,600}$/;

type RawMedia = {
  id: string;
  caption?: string;
  media_type?: string;
  media_product_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
  children?: { data?: { media_type?: string; media_url?: string; thumbnail_url?: string }[] };
  boost_eligibility_info?: unknown;
};

type Fail = { ok: false; problem: InstagramProblem; message: string };

const MESSAGES = {
  not_connected: "Connect Facebook & Instagram first — your Instagram posts are read through your Meta connection.",
  reconnect: "Your Meta connection needs refreshing before MAIRO can see your Instagram. Reconnect — your campaign so far is saved.",
  reconnectPage:
    "MAIRO can't see which Instagram account is linked to your Facebook Page with your current Meta connection. Reconnect and make sure your Page is ticked — your campaign so far is saved.",
  no_page: "No Facebook Page is chosen yet. Choose one on the Meta connection screen — Instagram ads run through it.",
  no_instagram:
    "No Instagram professional account is linked to your Facebook Page or your ad account yet. Link one in Meta Business settings (or the Instagram app), then check again.",
  needs_permission:
    "To show your Instagram posts, Meta needs you to allow MAIRO to see them. This is separate from running ads — your campaign so far is saved.",
  meta_error: "Meta couldn't load your Instagram posts just now. Try again in a moment.",
} as const;

function failureOf(error: unknown): { cause: ReturnType<typeof classifyMetaFailure>["cause"]; code: number | null; message: string } {
  const status = typeof (error as { status?: unknown })?.status === "number" ? (error as { status: number }).status : null;
  const body = (error as { body?: unknown })?.body;
  const fields = errorFields(body);
  const message = (body as { error?: { message?: string } } | undefined)?.error?.message ?? "";
  return { cause: classifyMetaFailure({ status, ...fields }).cause, code: fields.code, message };
}

/** A field Meta doesn't recognise on this version (#100), named in its message. */
function unknownField(error: unknown, field: string): boolean {
  const f = failureOf(error);
  return f.code === 100 && f.message.includes(field);
}

function logFailure(what: string, error: unknown) {
  // Codes only: Meta's error text can echo request details, and the token
  // rides in the request URL.
  const f = failureOf(error);
  console.error(`Instagram posts: ${what} failed (${f.cause}${f.code !== null ? `, code ${f.code}` : ""}).`);
}

function adAccountPath(id: string): string {
  return id.startsWith("act_") ? id : `act_${id}`;
}

/** What the person's token was granted, or null when Meta couldn't say (not the same as "nothing"). */
async function grantedPermissions(token: string): Promise<{ ok: true; granted: Set<string> | null } | { ok: false }> {
  try {
    const res = await metaGraphRequest<{ data?: { permission: string; status: string }[] }>("/me/permissions", { accessToken: token });
    return { ok: true, granted: new Set((res.data ?? []).filter((p) => p.status === "granted").map((p) => p.permission)) };
  } catch (error) {
    // An expired or revoked token can't be used for anything below.
    if (failureOf(error).cause === "token") return { ok: false };
    logFailure("reading permissions", error);
    return { ok: true, granted: null };
  }
}

type Identities =
  | { ok: true; connection: MetaConnection; granted: Set<string> | null; identities: InstagramIdentity[] }
  | Fail;

/**
 * The Instagram accounts this business's ads can run as: the one linked to its
 * Facebook Page first, then any connected to its ad account. Recovered from
 * Meta on every call, so a connection made before MAIRO looked for them needs
 * nothing stored — and a reconnect is asked for only when Meta can't say.
 */
export async function instagramIdentities(organizationId: string): Promise<Identities> {
  const connection = await loadMetaConnection(organizationId);
  if (!connection) return { ok: false, problem: "not_connected", message: MESSAGES.not_connected };
  if (connection.status !== "CONNECTED") return { ok: false, problem: "reconnect", message: MESSAGES.reconnect };

  const perms = await grantedPermissions(connection.accessToken);
  if (!perms.ok) return { ok: false, problem: "reconnect", message: MESSAGES.reconnect };
  const granted = perms.granted;
  const token = connection.accessToken;

  const [fromPage, fromAdAccount] = await Promise.all([
    connection.pageId
      ? metaGraphRequest<{ instagram_business_account?: { id?: string } }>(`/${connection.pageId}`, {
          accessToken: token,
          params: { fields: "instagram_business_account" },
        }).catch((error) => {
          logFailure("reading the Page's Instagram account", error);
          return null;
        })
      : Promise.resolve(null),
    metaGraphRequest<{ data?: { id?: string; username?: string }[] }>(`/${adAccountPath(connection.metaAdAccountId)}/connected_instagram_accounts`, {
      accessToken: token,
      params: { fields: "id,username", limit: 25 },
    }).catch((error) => {
      logFailure("reading the ad account's Instagram accounts", error);
      return null;
    }),
  ]);

  const identities: InstagramIdentity[] = [];
  const pageIg = fromPage?.instagram_business_account?.id;
  if (pageIg && /^\d+$/.test(pageIg)) identities.push({ id: pageIg, username: null, pictureUrl: null, via: "page" });
  for (const a of fromAdAccount?.data ?? []) {
    if (!a.id || !/^\d+$/.test(a.id)) continue;
    const known = identities.find((i) => i.id === a.id);
    if (known) known.username ??= a.username ?? null;
    else identities.push({ id: a.id, username: a.username ?? null, pictureUrl: null, via: "ad_account" });
  }

  // The name and picture, so the account the ad runs as is unmistakable.
  // Needs instagram_basic; without it the account is still offered by id.
  if (!granted || granted.has(INSTAGRAM_POSTS_SCOPE)) {
    await Promise.all(
      identities.map(async (identity) => {
        try {
          const res = await metaGraphRequest<{ username?: string; profile_picture_url?: string }>(`/${identity.id}`, {
            accessToken: token,
            params: { fields: "username,profile_picture_url" },
          });
          identity.username = res.username ?? identity.username;
          identity.pictureUrl = res.profile_picture_url ?? null;
        } catch {
          // Keep what the ad account said.
        }
      })
    );
  }

  if (identities.length === 0) {
    // A connection without the Page permission reads every Page as having no
    // Instagram — that's a reconnect, not "you have no Instagram".
    if (connection.pageId && granted && !granted.has("pages_read_engagement")) {
      return { ok: false, problem: "reconnect", message: MESSAGES.reconnectPage };
    }
    if (!connection.pageId) return { ok: false, problem: "no_page", message: MESSAGES.no_page };
    return { ok: false, problem: "no_instagram", message: MESSAGES.no_instagram };
  }
  return { ok: true, connection, granted, identities };
}

function eligibilityOf(info: unknown): { eligible: boolean; reason: string | null } {
  if (!info || typeof info !== "object") return { eligible: true, reason: null };
  const o = info as Record<string, unknown>;
  if (o.eligible_to_boost !== false) return { eligible: true, reason: null };
  const raw = typeof o.boost_ineligible_reason === "string" ? o.boost_ineligible_reason : "";
  const said = raw.replace(/_/g, " ").trim().toLowerCase();
  return { eligible: false, reason: said ? `Meta says it can't be promoted (${said}).` : "Meta says this post can't be promoted." };
}

/** One post for the picker, or null for media that isn't a post on the profile (ad-only media, stories). */
export function instagramPostView(m: RawMedia): InstagramPostView | null {
  if (!m?.id || !INSTAGRAM_MEDIA_ID.test(m.id)) return null;
  const product = m.media_product_type ?? "FEED";
  if (product === "AD" || product === "STORY") return null;
  const type = m.media_type === "IMAGE" || m.media_type === "VIDEO" || m.media_type === "CAROUSEL_ALBUM" ? m.media_type : "OTHER";
  const first = m.children?.data?.[0];
  // A video's media_url is the video itself (and is left out when it has
  // licensed music), so its thumbnail is the picture; a carousel shows its
  // first card.
  const picture =
    type === "VIDEO"
      ? m.thumbnail_url
      : type === "CAROUSEL_ALBUM"
        ? first
          ? first.media_type === "VIDEO"
            ? first.thumbnail_url
            : first.media_url
          : m.thumbnail_url
        : m.media_url ?? m.thumbnail_url;
  const { eligible, reason } = eligibilityOf(m.boost_eligibility_info);
  return {
    id: m.id,
    message: m.caption?.trim() || null,
    imageUrl: picture && /^https:\/\//.test(picture) ? picture : null,
    permalink: m.permalink ?? null,
    createdAt: m.timestamp ?? null,
    mediaType: type,
    isReel: product === "REELS",
    eligible,
    ineligibleReason: reason,
  };
}

/**
 * One page of posts from one of the business's Instagram accounts, newest first.
 * `identityId` not among the business's own accounts falls back to the first,
 * and the answer says which account it is, so the picker can clear a post
 * chosen from another.
 */
export async function listInstagramPostsPage(
  organizationId: string,
  input: { identityId?: string | null; after?: string | null } = {}
): Promise<InstagramPostsView> {
  const found = await instagramIdentities(organizationId);
  if (!found.ok) return { ...found, identities: [], identityId: null };
  const { connection, granted, identities } = found;
  const identity = identities.find((i) => i.id === input.identityId) ?? identities[0];
  const after = input.after && CURSOR.test(input.after) && identity.id === input.identityId ? input.after : undefined;
  const failWith = (problem: InstagramProblem, message: string): InstagramPostsView => ({ ok: false, problem, message, identities, identityId: identity.id });

  if (granted && !granted.has(INSTAGRAM_POSTS_SCOPE)) return failWith("needs_permission", MESSAGES.needs_permission);

  const read = (fields: string[]) =>
    metaGraphRequest<{ data?: RawMedia[]; paging?: { cursors?: { after?: string }; next?: string } }>(`/${identity.id}/media`, {
      accessToken: connection.accessToken,
      params: { fields: fields.join(","), limit: PAGE_SIZE, ...(after ? { after } : {}) },
    });

  try {
    let res;
    try {
      res = await read([...MEDIA_FIELDS, ELIGIBILITY_FIELD]);
    } catch (error) {
      // A version of the API without the eligibility field still lists posts;
      // the check before the ad is built still asks Meta about the post.
      if (!unknownField(error, ELIGIBILITY_FIELD)) throw error;
      res = await read(MEDIA_FIELDS);
    }
    const posts = (res.data ?? []).map(instagramPostView).filter((p): p is InstagramPostView => p !== null);
    const nextCursor = res.paging?.next && res.paging.cursors?.after && CURSOR.test(res.paging.cursors.after) ? res.paging.cursors.after : null;
    return { ok: true, identities, identityId: identity.id, posts, nextCursor };
  } catch (error) {
    logFailure("listing posts", error);
    const { cause } = failureOf(error);
    if (cause === "token") return failWith("reconnect", MESSAGES.reconnect);
    if (cause === "permission" || cause === "not_found") {
      if (!granted?.has(INSTAGRAM_POSTS_SCOPE)) return failWith("needs_permission", MESSAGES.needs_permission);
      return failWith(
        "reconnect",
        `Meta didn't let MAIRO read ${identityLabel(identity)}'s posts. Check you still have access to that Instagram account in Meta Business settings, then reconnect.`
      );
    }
    return failWith("meta_error", MESSAGES.meta_error);
  }
}

export type InstagramPostCheck = { ok: true; instagramUserId: string } | { ok: false; error: string; retryable: boolean };

/**
 * Checks, with Meta, that a chosen Instagram post can still run as this
 * business's ad: it exists, it's on one of the business's own Instagram
 * accounts, and Meta hasn't marked it as not promotable. Gives the account the
 * ad must run as. Run by the campaign review and again when the ad is built.
 */
export async function checkInstagramPostForAd(organizationId: string, mediaId: string, preferredUserId?: string | null): Promise<InstagramPostCheck> {
  if (!INSTAGRAM_MEDIA_ID.test(mediaId)) return { ok: false, error: "That Instagram post can't be used. Pick it again.", retryable: false };
  const found = await instagramIdentities(organizationId);
  if (!found.ok) return { ok: false, error: found.message, retryable: found.problem === "meta_error" };
  const { connection, identities } = found;

  const read = (fields: string[]) =>
    metaGraphRequest<{ id?: string; owner?: { id?: string }; username?: string; media_product_type?: string; boost_eligibility_info?: unknown }>(`/${mediaId}`, {
      accessToken: connection.accessToken,
      params: { fields: fields.join(",") },
    });
  let media;
  try {
    const base = ["id", "owner", "username", "media_product_type"];
    try {
      media = await read([...base, ELIGIBILITY_FIELD]);
    } catch (error) {
      if (!unknownField(error, ELIGIBILITY_FIELD)) throw error;
      media = await read(base);
    }
  } catch (error) {
    logFailure("checking a post", error);
    const { cause } = failureOf(error);
    if (cause === "token") return { ok: false, error: MESSAGES.reconnect, retryable: false };
    if (cause === "permission") {
      return {
        ok: false,
        error: "MAIRO can't see the chosen Instagram post with your current Meta connection. On Your Advertisement, allow access to your Instagram posts again or pick another post.",
        retryable: false,
      };
    }
    if (cause === "not_found" || cause === "rejected") {
      return { ok: false, error: "The chosen Instagram post no longer exists or can't be read. Pick another post on Your Advertisement.", retryable: false };
    }
    return { ok: false, error: "Meta couldn't check the chosen Instagram post just now. Try again in a moment.", retryable: true };
  }

  // Whose post it is: Meta gives the owner's id for the account's own media,
  // and its username otherwise. With one account and a post the business's
  // own token can read, that account is the only one it can be.
  const owner =
    identities.find((i) => i.id === media.owner?.id) ??
    identities.find((i) => i.username && media.username && i.username.toLowerCase() === media.username.toLowerCase()) ??
    (!media.owner?.id && !media.username && identities.length === 1 ? identities[0] : undefined);
  if (!owner) {
    return {
      ok: false,
      error: "The chosen Instagram post isn't on an Instagram account linked to this business's Page or ad account. Pick a post from your own account.",
      retryable: false,
    };
  }
  if (preferredUserId && preferredUserId !== owner.id && identities.some((i) => i.id === preferredUserId)) {
    return { ok: false, error: `The chosen post is on ${identityLabel(owner)}, not the account picked for this ad. Pick the post again.`, retryable: false };
  }
  if (media.media_product_type === "AD" || media.media_product_type === "STORY") {
    return { ok: false, error: "That Instagram item isn't a post on your profile, so it can't run this way. Pick a feed post or reel.", retryable: false };
  }
  const { eligible, reason } = eligibilityOf(media.boost_eligibility_info);
  if (!eligible) return { ok: false, error: `${reason} Pick another post on Your Advertisement.`, retryable: false };
  return { ok: true, instagramUserId: owner.id };
}
