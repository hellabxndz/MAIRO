"use client";

import { useEffect, useState, useTransition } from "react";
import { StudioWorkspace } from "@/components/creative-studio/studio-workspace";
import { loadPagePostsAction } from "@/lib/actions/sales-setup-actions";
import { loadAccountAdsAction } from "@/lib/actions/campaign-wizard-actions";
import { hasOwnWords, type CampaignPlan } from "@/lib/campaigns/plan";
import type { PagePost } from "@/lib/campaigns/sales-source";
import type { AccountAd } from "@/lib/meta/existing-ads";
import type { CreditBalance } from "@/lib/creative-studio/credits";
import type { CreditCosts } from "@/lib/creative-studio/pricing";
import { CopyEditor } from "./copy-editor";
import { ExistingAdPicker } from "./existing-ad-picker";
import { PostPicker } from "./post-picker";
import { InstagramPostPicker } from "./instagram-post-picker";
import { ImageUpload } from "./image-upload";
import { VideoUpload } from "./video-upload";
import { VideoPreview } from "@/components/video-preview";
import { Choice, Note, Question } from "./wizard-parts";
import type { BrandRules } from "@/lib/brain/brand-check";
import { adCopyFrom, destinationFrom, type PublicAdDetails } from "@/lib/creative-studio/ad-details";
import { LibraryPicker } from "./library-picker";
import { PlanCreatives } from "./plan-creatives";
import { fitCta } from "@/lib/campaigns/ad-copy";

export type StudioProps = {
  assistantName: string;
  configured: boolean;
  /** Uploads (video) can be stored on this deployment. */
  storageReady: boolean;
  organizationId: string;
  creditBalance: CreditBalance;
  costs: CreditCosts;
  mode: "simple" | "advanced";
  /** The business's brand rules, so the words are checked as they're typed. */
  brand: BrandRules;
};

/** A fresh ad choice starts its words over too. */
const RESET_WORDS: Partial<CampaignPlan> = { copyOptions: [], chosenCopy: 0, testing: false, testPicks: [], creativeLink: "" };

/** Step 5 — the ad itself: made with AI, uploaded, or something they already have. */
export function StepAd({
  plan,
  update,
  studio,
  metaConnected,
  onConnectMeta,
  onAllowInstagramPosts,
  instagramAccessError = null,
  openPosts,
}: {
  plan: CampaignPlan;
  update: (patch: Partial<CampaignPlan>) => void;
  studio: StudioProps;
  metaConnected: boolean;
  /** Saves the draft and connects Meta, coming back to the post choices. */
  onConnectMeta: () => void;
  /** Saves the draft and asks Meta to let MAIRO read the Instagram posts, coming back here. */
  onAllowInstagramPosts: () => void;
  /** Meta's answer when allowing access to Instagram posts didn't go through. */
  instagramAccessError?: string | null;
  openPosts: boolean;
}) {
  const [posts, setPosts] = useState<Partial<Record<"FACEBOOK_POST", PagePost[]>>>({});
  const [postError, setPostError] = useState<string | null>(null);
  const [accountAds, setAccountAds] = useState<AccountAd[] | null>(null);
  const [adsError, setAdsError] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  const [menu, setMenu] = useState<"main" | "posts" | "upload" | "library">(openPosts && plan.adChoice === "none" ? "posts" : "main");

  const back = () => {
    setMenu("main");
    update({ adChoice: "none", ...RESET_WORDS });
  };

  function loadFacebookPosts() {
    setPostError(null);
    startLoading(async () => {
      const result = await loadPagePostsAction();
      if (result.ok) setPosts((prev) => ({ ...prev, FACEBOOK_POST: result.posts }));
      else setPostError(result.error);
    });
  }

  // The Instagram picker loads its own posts (one account, a page at a time).
  function choosePosts(source: "FACEBOOK_POST" | "INSTAGRAM_POST") {
    update({ adChoice: source, selectedPost: plan.adChoice === source ? plan.selectedPost : null, ...RESET_WORDS });
    setPostError(null);
    if (source === "FACEBOOK_POST" && !posts.FACEBOOK_POST) loadFacebookPosts();
  }

  // A saved draft reopened on a Facebook post: its posts were never loaded in
  // this visit, so the list (and the chosen post) would otherwise be blank.
  const reopenedFacebook = plan.adChoice === "FACEBOOK_POST";
  useEffect(() => {
    if (!reopenedFacebook) return;
    let live = true;
    loadPagePostsAction()
      .then((result) => {
        if (!live) return;
        if (result.ok) setPosts((prev) => ({ ...prev, FACEBOOK_POST: result.posts }));
        else setPostError(result.error);
      })
      .catch(() => live && setPostError("MAIRO couldn't ask Meta for your posts. Try again."));
    return () => {
      live = false;
    };
    // Only on arrival with a saved Facebook-post choice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function chooseExistingAd() {
    update({ adChoice: "EXISTING_AD", ...RESET_WORDS });
    setAdsError(null);
    if (accountAds) return;
    startLoading(async () => {
      const result = await loadAccountAdsAction();
      if (result.ok) setAccountAds(result.ads);
      else setAdsError(result.error);
    });
  }

  // A Studio creative chosen as the ad. The words and link saved with it
  // become the ad's first version, to review and edit like any other. The
  // private notes never come here; MAIRO reads them on the server.
  function chooseCreative(assetId: string, imageUrl: string, details?: PublicAdDetails) {
    const words = adCopyFrom(details, plan.destinationType);
    const link = destinationFrom(details, plan);
    update({
      adChoice: "attached",
      attachedPreview: imageUrl,
      studioAssetId: assetId,
      ...RESET_WORDS,
      ...(words ? { copyOptions: [words] } : {}),
      creativeLink: details?.adDestinationUrl ?? "",
      ...(link ? { destinationValue: link } : {}),
    });
    setMenu("main");
  }

  const studioFor = (initialTab: "generate" | "upload") => (
    <div className="space-y-4">
      <StudioWorkspace
        assistantName={studio.assistantName}
        creditBalance={studio.creditBalance}
        costs={studio.costs}
        mode={studio.mode}
        embedded
        initialTab={initialTab}
        onAttached={chooseCreative}
      />
      <BackLink onClick={back} />
    </div>
  );

  return (
    <Question
      title="How would you like to create your advertisement?"
      sub={`Whichever you choose, ${studio.assistantName} only ever uses what you told it about the business — never invented discounts or reviews.`}
    >
      {plan.adChoice === "attached" && plan.attachedPreview ? (
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote blob URL, see studio-workspace.tsx */}
          <img src={plan.attachedPreview} alt="Your advertisement" className="max-w-xs rounded-xl border" style={{ borderColor: "var(--v3-line)" }} />
          <BackLink onClick={back} />
        </div>
      ) : plan.adChoice === "video" && plan.video ? (
        <div className="space-y-3">
          {/* The video they uploaded, playable here so they can check it before it runs. */}
          <VideoPreview key={plan.video.url} url={plan.video.url} posterUrl={plan.video.posterUrl} label={`Your video: ${plan.video.name}`} />
          <p className="text-[12.5px] text-muted">
            {plan.video.name} · {plan.video.width}×{plan.video.height} · {plan.video.durationSec}s
          </p>
          <BackLink onClick={back} />
        </div>
      ) : plan.adChoice === "images" ? (
        <div className="space-y-4">
          <ImageUpload
            organizationId={studio.organizationId}
            images={plan.images ?? []}
            onChange={(images) => update({ images })}
          />
          <BackLink onClick={back} />
        </div>
      ) : plan.adChoice === "video" ? (
        <div className="space-y-4">
          <VideoUpload
            organizationId={studio.organizationId}
            onUploaded={(video) => update({ adChoice: "video", video, ...RESET_WORDS })}
          />
          <BackLink onClick={back} />
        </div>
      ) : plan.adChoice === "generate" ? (
        studioFor("generate")
      ) : plan.adChoice === "upload" ? (
        studioFor("upload")
      ) : plan.adChoice === "FACEBOOK_POST" || plan.adChoice === "INSTAGRAM_POST" ? (
        <div className="space-y-4">
          <p className="text-[13px] text-white">
            {plan.adChoice === "FACEBOOK_POST" ? "Choose which Facebook post you'd like to advertise." : "Choose which Instagram post you'd like to advertise."}
          </p>
          {plan.adChoice === "INSTAGRAM_POST" ? (
            <InstagramPostPicker
              plan={plan}
              update={update}
              onAllowAccess={onAllowInstagramPosts}
              onReconnect={onConnectMeta}
              accessError={instagramAccessError}
            />
          ) : (
            <PostPicker
              posts={posts.FACEBOOK_POST ?? null}
              error={postError}
              loading={loading}
              selectedId={plan.selectedPost?.id ?? null}
              onSelect={(selectedPost) => update({ selectedPost })}
              emptyText="There are no posts with a picture on your Page yet."
            />
          )}
          <Note>
            The post runs exactly as it is, keeping its likes and comments. Its picture and words can&rsquo;t be edited
            in the ad — to change them, make a new ad instead.
          </Note>
          <BackLink onClick={back} />
        </div>
      ) : plan.adChoice === "EXISTING_AD" ? (
        <div className="space-y-4">
          <p className="text-[13px] text-white">Choose which of your ads to run in this campaign.</p>
          <ExistingAdPicker
            ads={accountAds}
            error={adsError}
            loading={loading}
            selectedId={plan.existingAd?.id ?? null}
            onSelect={(ad) =>
              update({ existingAd: { id: ad.id, name: ad.name, thumbnailUrl: ad.thumbnailUrl, headline: ad.headline, body: ad.body } })
            }
          />
          {!accountAds && !adsError && !loading && (
            <button type="button" onClick={chooseExistingAd} className="text-[12.5px] text-muted underline underline-offset-4 hover:text-white">
              Load my ads
            </button>
          )}
          <Note>
            It runs exactly as it was made — picture, words and button. The original ad isn&rsquo;t changed or paused.
          </Note>
          <BackLink onClick={back} />
        </div>
      ) : menu === "posts" && !metaConnected ? (
        <div className="space-y-4">
          <div className="rounded-xl border p-5" style={{ borderColor: "rgba(238,238,238,0.35)", background: "rgba(214,214,214,0.05)" }}>
            <p className="text-[14px] text-white">First, connect your Facebook &amp; Instagram</p>
            <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-muted">
              Your posts live on your Facebook Page and Instagram account, so MAIRO needs your permission to see them. Your
              campaign so far is saved — you&rsquo;ll come straight back here to pick the post.
            </p>
            <button type="button" onClick={onConnectMeta}
              className="mt-4 rounded-full px-5 py-2.5 text-[13px] font-medium text-white" style={{ backgroundImage: "var(--mairo-ramp)", boxShadow: "none" }}>
              Connect Facebook &amp; Instagram →
            </button>
          </div>
          <BackLink onClick={() => setMenu("main")} />
        </div>
      ) : menu === "posts" ? (
        <div className="space-y-4">
          <p className="text-[13px] text-white">Which post would you like to use?</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Choice selected={false} onClick={() => choosePosts("FACEBOOK_POST")} label="A Facebook post" sub="From your Facebook Page" />
            <Choice selected={false} onClick={() => choosePosts("INSTAGRAM_POST")} label="An Instagram post" sub="From the Instagram account linked to your Page" />
            <Choice selected={false} onClick={chooseExistingAd} label="An ad I've run before" sub="From your Meta ad account" />
          </div>
          <BackLink onClick={() => setMenu("main")} />
        </div>
      ) : menu === "library" ? (
        <div className="space-y-4">
          <p className="text-[13px] text-white">Choose an ad from your Creative Library.</p>
          <LibraryPicker onPicked={chooseCreative} />
          <BackLink onClick={() => setMenu("upload")} />
        </div>
      ) : menu === "upload" ? (
        <div className="space-y-4">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Choice selected={false} onClick={() => setMenu("library")}
              label="From my Creative Library" sub="An ad you saved in Creative Studio, with any ad details you added" />
            {studio.storageReady && (
              <Choice selected={false} onClick={() => update({ adChoice: "images", images: [], ...RESET_WORDS })}
                label="Pictures" sub="JPG or PNG, up to 5 — each runs as its own ad. No credits used." />
            )}
            {studio.storageReady && (
              <Choice selected={false} onClick={() => update({ adChoice: "video", video: null, ...RESET_WORDS })} label="A video" sub="MP4 or MOV, checked against Meta's rules before it uploads" />
            )}
          </div>
          <BackLink onClick={() => setMenu("main")} />
        </div>
      ) : (
        <div>
          <PlanCreatives
            onUse={(used) => {
              update({
                adChoice: "attached",
                attachedPreview: used.imageUrl,
                studioAssetId: used.assetId,
                ...RESET_WORDS,
                copyOptions: [{ primaryText: used.primaryText, headline: used.headline, cta: fitCta(used.cta, plan.destinationType), angle: used.angle }],
                // No per-ad link: it goes where the campaign does (and none left over from an earlier pick).
                creativeLink: "",
              });
            }}
          />
          <div className="grid gap-2.5 sm:grid-cols-2">
            {studio.configured && (
              <Choice selected={false} onClick={() => update({ adChoice: "generate", ...RESET_WORDS })}
                label="Create an Ad With AI" sub="Let MAIRO create a professional advertisement for your business" />
            )}
            {studio.storageReady && (
              <Choice selected={false} onClick={() => setMenu("upload")}
                label="Upload My Own Advertisement" sub="Pictures or a video you already have — MAIRO suggests the words" />
            )}
            <Choice selected={false} onClick={() => setMenu("posts")}
              label="Use an Existing Post or Ad" sub="Promote a post, or run an ad you've made before" />
            <Choice selected={plan.adChoice === "later"} onClick={() => update({ adChoice: "later", ...RESET_WORDS })}
              label={`Let ${studio.assistantName} handle it later`} sub="Build the campaign now and approve an ad afterwards" />
          </div>
        </div>
      )}

      {hasOwnWords(plan) && (plan.adChoice !== "video" || plan.video) && (plan.adChoice !== "images" || (plan.images ?? []).length > 0) && (
        <CopyEditor plan={plan} update={update} assistantName={studio.assistantName} brand={studio.brand} />
      )}

      {!studio.configured && plan.adChoice === "none" && menu === "main" && (
        <p className="mt-4 text-[12px] text-faint">Making an ad with AI needs AI Creative Studio, which isn&rsquo;t switched on for this deployment yet.</p>
      )}
    </Question>
  );
}

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-[12.5px] text-muted underline underline-offset-4 hover:text-white">
      Choose a different kind of ad
    </button>
  );
}
