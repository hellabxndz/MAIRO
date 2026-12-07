"use client";

import { useEffect, useRef, useState } from "react";
import { loadInstagramPostsAction } from "@/lib/actions/sales-setup-actions";
import {
  describePost,
  identityLabel,
  type InstagramIdentity,
  type InstagramPostView,
  type InstagramPostsView,
  type InstagramProblem,
} from "@/lib/campaigns/sales-source";
import type { CampaignPlan } from "@/lib/campaigns/plan";

type Loaded = { identities: InstagramIdentity[]; identityId: string; posts: InstagramPostView[]; nextCursor: string | null };
type Problem = { problem: InstagramProblem; message: string; identities: InstagramIdentity[]; identityId: string | null };

const KIND: Record<InstagramPostView["mediaType"], string | null> = { IMAGE: null, VIDEO: "Video", CAROUSEL_ALBUM: "Carousel", OTHER: null };

/**
 * The business's own Instagram posts, from the one Instagram account the ad
 * runs as. Older posts load a page at a time. Each reason there's nothing to
 * show has its own way forward, right here: connect, reconnect, allow access
 * to posts, link an account, or try again.
 */
export function InstagramPostPicker({
  plan,
  update,
  onAllowAccess,
  onReconnect,
  accessError,
}: {
  plan: CampaignPlan;
  update: (patch: Partial<CampaignPlan>) => void;
  /** Saves the draft and asks Meta to let MAIRO read the Instagram posts. */
  onAllowAccess: () => void;
  /** Saves the draft and connects Meta again. */
  onReconnect: () => void;
  /** What Meta said when the last "allow access" didn't go through. */
  accessError: string | null;
}) {
  const [view, setView] = useState<Loaded | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  // The plan as it is when an answer arrives, not as it was when it was asked.
  const planRef = useRef(plan);
  useEffect(() => {
    planRef.current = plan;
  });
  const started = useRef(false);

  function apply(result: InstagramPostsView) {
    const p = planRef.current;
    // The account actually shown is the one the ad runs as. If it isn't the
    // one the saved post came from (the account was unlinked, or another was
    // picked), that post can't be kept.
    if (result.identityId && p.instagramUserId !== result.identityId) {
      update({ instagramUserId: result.identityId, ...(p.instagramUserId && p.selectedPost ? { selectedPost: null } : {}) });
    }
    if (result.ok) {
      setView({ identities: result.identities, identityId: result.identityId, posts: result.posts, nextCursor: result.nextCursor });
      setProblem(null);
    } else {
      setView(null);
      setProblem({ problem: result.problem, message: result.message, identities: result.identities, identityId: result.identityId });
    }
  }

  async function load(identityId: string | null) {
    setLoading(true);
    setMoreError(null);
    try {
      apply(await loadInstagramPostsAction({ identityId }));
    } catch {
      setView(null);
      setProblem({ problem: "meta_error", message: "MAIRO couldn't ask Meta for your posts. Check your connection and try again.", identities: [], identityId: null });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void load(planRef.current.instagramUserId ?? null);
    // Loaded once on arrival; switching accounts and "Try again" load again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadMore() {
    if (!view?.nextCursor) return;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const result = await loadInstagramPostsAction({ identityId: view.identityId, after: view.nextCursor });
      if (result.ok && result.identityId === view.identityId) {
        const seen = new Set(view.posts.map((p) => p.id));
        setView({ ...view, posts: [...view.posts, ...result.posts.filter((p) => !seen.has(p.id))], nextCursor: result.nextCursor });
      } else {
        setMoreError(result.ok ? "That account changed — showing it again from the newest post." : result.message);
        if (result.ok) apply(result);
      }
    } catch {
      setMoreError("MAIRO couldn't load older posts. Try again.");
    } finally {
      setLoadingMore(false);
    }
  }

  function switchAccount(id: string) {
    if (id === (view?.identityId ?? problem?.identityId)) return;
    // A post belongs to one account: changing the account clears it.
    update({ instagramUserId: id, selectedPost: null });
    void load(id);
  }

  const identities = view?.identities ?? problem?.identities ?? [];
  const activeId = view?.identityId ?? problem?.identityId ?? null;
  const active = identities.find((i) => i.id === activeId) ?? null;
  const selected = plan.selectedPost;
  const selectedShown = Boolean(selected && view?.posts.some((p) => p.id === selected.id));

  return (
    <div className="space-y-4" data-instagram-picker>
      {identities.length > 0 && (
        <div>
          <p className="text-[12px] uppercase tracking-[0.08em] text-faint">{identities.length > 1 ? "Instagram account for this ad" : "Running as"}</p>
          <div className="mt-2 flex flex-wrap gap-2" role={identities.length > 1 ? "radiogroup" : undefined} aria-label="Instagram account">
            {identities.map((i) => {
              const on = i.id === activeId;
              return (
                <button
                  key={i.id}
                  type="button"
                  role={identities.length > 1 ? "radio" : undefined}
                  aria-checked={identities.length > 1 ? on : undefined}
                  disabled={identities.length === 1 || loading}
                  onClick={() => switchAccount(i.id)}
                  className="flex max-w-full items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-[13px] text-white disabled:cursor-default"
                  style={{ borderColor: on ? "rgba(238,238,238,0.55)" : "var(--v3-line)", background: on ? "rgba(214,214,214,0.08)" : "transparent" }}
                >
                  {i.pictureUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Instagram's own CDN address
                    <img src={i.pictureUrl} alt="" className="h-6 w-6 flex-none rounded-full object-cover" />
                  ) : (
                    <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-white/10 text-[11px]" aria-hidden>IG</span>
                  )}
                  <span className="truncate">{i.username ? `@${i.username}` : `Instagram account ${i.id.slice(-4)}`}</span>
                  <span className="hidden text-[11px] text-faint sm:inline">{i.via === "page" ? "· linked to your Page" : "· on your ad account"}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selected && !selectedShown && !loading && (
        <p className="rounded-xl border px-4 py-3 text-[12.5px] text-white/90" style={{ borderColor: "rgba(238,238,238,0.35)" }}>
          Chosen: &ldquo;{describePost(selected, 80)}&rdquo;
          {selected.createdAt ? ` · ${formatDate(selected.createdAt)}` : ""}
        </p>
      )}

      {loading && !view ? (
        <p className="text-[13px] text-muted">Asking Meta for your Instagram posts…</p>
      ) : problem ? (
        <ProblemCard problem={problem} accessError={accessError} onAllowAccess={onAllowAccess} onReconnect={onReconnect} onRetry={() => void load(activeId)} busy={loading} />
      ) : view && view.posts.length === 0 && !view.nextCursor ? (
        <div className="rounded-xl border p-4 text-[13px] leading-relaxed text-muted" style={{ borderColor: "var(--v3-line)" }}>
          {identityLabel(active)} has no posts that can run as an ad yet. Post on Instagram, then check again — or choose another way to make the ad.
          <div className="mt-3">
            <button type="button" onClick={() => void load(activeId)} disabled={loading} className="text-[12.5px] text-white underline underline-offset-4">
              Check again
            </button>
          </div>
        </div>
      ) : view ? (
        <>
          <ul className="grid gap-2.5 sm:grid-cols-2" aria-label={`Posts from ${identityLabel(active)}`}>
            {view.posts.map((post) => (
              <li key={post.id}>
                <PostCard post={post} selected={post.id === selected?.id} onSelect={() => update({ selectedPost: toPagePost(post), instagramUserId: view.identityId })} />
              </li>
            ))}
          </ul>
          {view.nextCursor && (
            <button type="button" onClick={() => void loadMore()} disabled={loadingMore}
              className="w-full rounded-full border px-4 py-2.5 text-[13px] text-white disabled:opacity-50 sm:w-auto" style={{ borderColor: "var(--v3-line)" }}>
              {loadingMore ? "Loading older posts…" : "Show older posts"}
            </button>
          )}
          {moreError && <p className="text-[12.5px] text-amber-200/90">{moreError}</p>}
        </>
      ) : null}
    </div>
  );
}

function toPagePost(post: InstagramPostView) {
  return { id: post.id, message: post.message, imageUrl: post.imageUrl, permalink: post.permalink, createdAt: post.createdAt };
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function PostCard({ post, selected, onSelect }: { post: InstagramPostView; selected: boolean; onSelect: () => void }) {
  const kind = post.isReel ? "Reel" : KIND[post.mediaType];
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={!post.eligible}
      onClick={onSelect}
      className="flex w-full gap-3 rounded-xl border p-3 text-left transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-55"
      style={{
        borderColor: selected ? "rgba(238,238,238,0.5)" : "var(--v3-line)",
        background: selected ? "rgba(214,214,214,0.08)" : "rgba(var(--mairo-fg-rgb),0.015)",
      }}
    >
      <span className="relative h-16 w-16 flex-none overflow-hidden rounded-lg bg-white/5">
        {post.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- Instagram's own CDN address
          <img src={post.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[10.5px] text-faint">No preview</span>
        )}
        {kind && <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1 py-px text-[9.5px] text-white">{kind}</span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-3 block text-[13px] text-white">{describePost(post, 120)}</span>
        <span className="mt-1 block text-[11.5px] text-faint">
          {post.createdAt ? formatDate(post.createdAt) : ""}
          {!post.eligible && <span className="mt-0.5 block text-amber-200/80">{post.ineligibleReason}</span>}
        </span>
      </span>
    </button>
  );
}

function ProblemCard({
  problem,
  accessError,
  onAllowAccess,
  onReconnect,
  onRetry,
  busy,
}: {
  problem: Problem;
  accessError: string | null;
  onAllowAccess: () => void;
  onReconnect: () => void;
  onRetry: () => void;
  busy: boolean;
}) {
  const action =
    problem.problem === "needs_permission"
      ? { label: "Allow access to my Instagram posts", run: onAllowAccess }
      : problem.problem === "reconnect" || problem.problem === "not_connected"
        ? { label: problem.problem === "not_connected" ? "Connect Facebook & Instagram" : "Reconnect Meta", run: onReconnect }
        : { label: busy ? "Checking…" : problem.problem === "meta_error" ? "Try again" : "Check again", run: onRetry };
  return (
    <div className="rounded-xl border p-4" style={{ borderColor: "rgba(238,238,238,0.35)", background: "rgba(214,214,214,0.05)" }} data-problem={problem.problem}>
      <p className="text-[13px] leading-relaxed text-white/90">{problem.message}</p>
      {problem.problem === "needs_permission" && accessError && (
        <p className="mt-2 text-[12.5px] leading-relaxed text-amber-200/90">
          Last time, Meta didn&rsquo;t give that access: {accessError} If Meta doesn&rsquo;t offer it at all, MAIRO&rsquo;s access to Instagram
          posts is still waiting on Meta&rsquo;s approval — pick a Facebook post or let MAIRO make the ad meanwhile.
        </p>
      )}
      {problem.problem === "no_page" ? (
        <a href="/dashboard/meta" className="mt-3 inline-block text-[12.5px] text-white underline underline-offset-4">Choose your Facebook Page</a>
      ) : (
        <button type="button" onClick={action.run} disabled={busy}
          className="mt-3 rounded-full px-5 py-2.5 text-[13px] font-medium text-white disabled:opacity-50" style={{ backgroundImage: "var(--mairo-ramp)" }}>
          {action.label}
        </button>
      )}
    </div>
  );
}
