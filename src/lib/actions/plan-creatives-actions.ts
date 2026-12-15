"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { activeOrganizationId } from "@/lib/active-org";
import { recordRun } from "@/lib/team/runs";
import { executionBlock } from "@/lib/billing/execution";
import { openAiImageConfigured } from "@/lib/ai/openai-image";
import { storageConfigured } from "@/lib/storage/blob";
import { runGenerate } from "@/lib/creative-studio/pipeline";
import { attachAssetToCampaign } from "@/lib/creative-studio/campaign-link";
import { ctaTypeFor, headlineFor, imagePromptFor } from "@/lib/suggested-ads/directions";
import { confirmedFactsFor, ensureDirections, listSuggestions, suggestedAdsGate } from "@/lib/suggested-ads/store";
import { deniedFor } from "@/lib/members/authorize";
import type { HookAngle } from "@/lib/creative/hooks";

// "Made for your plan" in the campaign builder's ad step: the business's
// suggested ads (lib/suggested-ads), shown where the ad is chosen so the owner
// sees finished ads for their plan before deciding to upload their own.
//
// The words are MAIRO's suggested directions, written from confirmed facts
// only, so nothing is invented. The first picture is made automatically and
// FREE — no credits — once per business, for the recommended direction, so
// there is a complete ad to look at without anyone pressing anything. Every
// other picture goes through the paid, cost-shown-first path on the
// suggested-ads page (createAdImageAction). Nothing here touches an ad
// account; choosing an ad only fills the campaign draft.

type Fail = { ok: false; error: string };

export type PlanCreative = {
  id: string;
  title: string;
  recommended: boolean;
  hook: string;
  body: string;
  /** The button words as written ("Shop now"). */
  cta: string;
  /** A ready picture to run, if one has been made. */
  picture: { assetId: string; url: string } | null;
  /** A picture for this direction is being made right now. */
  making: boolean;
  /** Meta's headline for this ad — each suggested ad has its own. */
  headline: string;
};

export type PlanCreatives =
  | { ok: true; ready: true; creatives: PlanCreative[]; picturesAvailable: boolean; autoPicture: "made" | "due" | "unavailable" }
  | { ok: true; ready: false }
  | Fail;

const ID = z.string().min(5).max(40).regex(/^[a-z0-9]+$/i);

async function scope(): Promise<{ organizationId: string; userId: string } | Fail> {
  const denied = await deniedFor("creative.edit");
  if (denied) return { ok: false, error: denied };
  const session = await auth();
  if (!session?.user?.organizationId || !session.user.id) return { ok: false, error: "Not signed in." };
  return { organizationId: (await activeOrganizationId()) ?? session.user.organizationId, userId: session.user.id };
}

async function view(organizationId: string): Promise<PlanCreative[]> {
  const data = await listSuggestions(organizationId);
  return data.directions.slice(0, 3).map((d) => {
    const ready = d.images.find((i) => i.state === "ready" && i.url && i.source === "made");
    return {
      id: d.id,
      title: d.title,
      recommended: Boolean(d.recommended),
      hook: d.words?.hook ?? "",
      body: d.words?.body ?? "",
      cta: d.words?.cta ?? "",
      picture: ready ? { assetId: ready.assetId, url: ready.url! } : null,
      making: d.images.some((i) => i.state === "making"),
      headline: d.headline ?? "",
    };
  });
}

/** The ads MAIRO suggests for this business's plan, creating the directions the first time. */
export async function planCreativesAction(): Promise<PlanCreatives> {
  const s = await scope();
  if ("ok" in s) return s;
  const gate = await suggestedAdsGate(s.organizationId);
  if (!gate.ready) return { ok: true, ready: false };
  await ensureDirections(s.organizationId, s.userId);
  const creatives = await view(s.organizationId);
  const picturesAvailable = openAiImageConfigured() && storageConfigured();
  const anyPicture = creatives.some((c) => c.picture || c.making);
  const blocked = picturesAvailable ? await executionBlock(s.organizationId) : null;
  const autoPicture = anyPicture ? "made" : picturesAvailable && !blocked ? "due" : "unavailable";
  return { ok: true, ready: true, creatives, picturesAvailable, autoPicture };
}

// One automatic picture at a time per business on this server, so a double
// render of the page can't start two. (A second server could; the worst case
// is one extra free picture, and the check below stops any after that.)
const making = new Set<string>();

/**
 * Makes the first picture for the business's recommended direction, free.
 * Does nothing when any of its suggested ads already has a picture or one is
 * being made, so it happens once per business, not once per visit.
 */
export async function autoPlanPictureAction(): Promise<{ ok: true; creatives: PlanCreative[] } | Fail> {
  const s = await scope();
  if ("ok" in s) return s;
  if (!openAiImageConfigured() || !storageConfigured()) return { ok: false, error: "Making pictures isn't switched on yet." };
  const blocked = await executionBlock(s.organizationId);
  if (blocked) return { ok: false, error: blocked };
  const gate = await suggestedAdsGate(s.organizationId);
  if (!gate.ready) return { ok: false, error: "Suggested ads aren't open for this business yet." };

  const before = await view(s.organizationId);
  if (before.some((c) => c.picture || c.making) || making.has(s.organizationId)) return { ok: true, creatives: before };
  const target = before.find((c) => c.recommended) ?? before[0];
  if (!target) return { ok: true, creatives: before };
  const angle = await db.adAngle.findFirst({ where: { id: target.id, organizationId: s.organizationId }, select: { id: true, title: true, angleKind: true } });
  if (!angle?.angleKind) return { ok: true, creatives: before };

  making.add(s.organizationId);
  try {
    const { facts } = await confirmedFactsFor(s.organizationId);
    const outcome = await runGenerate({
      organizationId: s.organizationId,
      createdByUserId: s.userId,
      prompt: imagePromptFor({ kind: angle.angleKind as HookAngle, hook: target.hook }, facts),
      preset: null,
      format: "PORTRAIT",
      quality: "standard",
    });
    if (outcome.assetId) {
      await db.creativeStudioAsset.updateMany({ where: { id: outcome.assetId, organizationId: s.organizationId }, data: { angleId: angle.id } });
    }
    if (!outcome.ok) return { ok: false, error: `The picture couldn't be made. ${outcome.error}`.trim() };
    await db.creativeStudioVersion.update({ where: { id: outcome.versionId }, data: { creditsSpent: 0 } });
    await recordRun({
      organizationId: s.organizationId,
      agent: "CREATIVE",
      task: "First ad picture",
      status: "DONE",
      summary: `Made a picture for “${angle.title}”, one of the ads suggested for your plan (free — no credits used).`,
      href: "/dashboard/creatives/suggested",
    }).catch(() => null);
    revalidatePath("/dashboard/creatives", "layout");
    return { ok: true, creatives: await view(s.organizationId) };
  } finally {
    making.delete(s.organizationId);
  }
}

export type UsedCreative = { ok: true; assetId: string; imageUrl: string; primaryText: string; headline: string; cta: string; angle: string } | Fail;

/**
 * One suggested ad chosen for this campaign: its picture goes through the same
 * reviewed bridge a Creative Studio picture does, and its words come back for
 * the builder's word editor. Nothing is created in an ad account.
 */
export async function choosePlanCreativeAction(angleId: string): Promise<UsedCreative> {
  const s = await scope();
  if ("ok" in s) return s;
  const id = ID.safeParse(angleId);
  if (!id.success) return { ok: false, error: "That ad wasn't valid." };
  const creative = (await view(s.organizationId)).find((c) => c.id === id.data);
  if (!creative) return { ok: false, error: "That ad isn't in your account any more." };
  if (!creative.picture) return { ok: false, error: "This ad doesn't have a picture yet." };
  const attached = await attachAssetToCampaign(s.organizationId, creative.picture.assetId);
  if (!attached.ok) return { ok: false, error: attached.error };
  const { facts } = await confirmedFactsFor(s.organizationId);
  return {
    ok: true,
    assetId: creative.picture.assetId,
    imageUrl: creative.picture.url,
    primaryText: [creative.hook, creative.body].filter(Boolean).join("\n\n"),
    headline: creative.headline || headlineFor(creative.hook, facts.offering),
    cta: ctaTypeFor(creative.cta),
    angle: creative.title,
  };
}
