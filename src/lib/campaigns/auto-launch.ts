import { syncAdReviews } from "@/lib/campaigns/ad-review-sync";
import { recordRun } from "@/lib/team/runs";
import { db } from "@/lib/db";
import { getAdapter } from "@/lib/ad-platforms/registry";
import { readinessFor } from "@/lib/readiness";
import { campaignLimitText } from "@/lib/plans";
import { campaignLaunchGate } from "@/lib/tracking/pixel-setup";
import { builtWithoutTracking, upgradeToConversions } from "./upgrade";
import { entitlementsFor } from "@/lib/entitlements";
import { recordOnce } from "@/lib/analytics/funnel";
import { describeStart, isDue } from "@/lib/campaigns/schedule";
import { finishHalfBuilt } from "@/lib/campaigns/launch";
import { sendSms } from "@/lib/sms/send";
import { metaOperationPaused } from "@/lib/meta-intelligence/operations";
import { approvalCoversNow } from "@/lib/campaigns/approval";

// Putting the ads live without asking.
//
// This is the one thing in MAIRO that starts spending a customer's money with
// nobody pressing a button, so it is worth being exact about what it will and
// will not do.
//
// It only ever acts when every step is genuinely finished: the plan is paid,
// the business has been described, the ad account is connected, Meta confirms
// there is a way to charge it, an ad has been approved, and the campaign and
// the ad actually exist on the network. That last one matters — a campaign
// with no ad under it cannot deliver, so "switching it on" would be theatre.
//
// Four rules it keeps:
//
// A person said yes, and it is on record. A campaign goes live only once
// someone authorized it: ticked "I agree to spend …" with the budget shown
// when building it, or pressed Approve or Launch Campaign. That moment is
// stored as launchApprovedAt. A campaign the AI team built on its own waits
// in the Approval Center until someone approves it there — MAIRO never
// decides on its own to start spending.
//
// Funding must be confirmed, not assumed. Meta is asked directly, and an
// answer of "unknown" — a timeout, a permissions problem — blocks the launch.
// Going live on a maybe would mean a customer discovering a live campaign and
// a declined card at the same time.
//
// It never raises a budget and never creates anything. Everything it touches
// was already built, paused, at a budget the customer set.
//
// And it is bounded by the plan. A Starter account gets one live campaign, not
// however many happen to be sitting in a drafts pile.
//
// A campaign with a booked start is left alone until that time arrives. The
// network was also told the start time when the ad set was built, so it would
// hold delivery anyway — this is the second lock on the same door, and it is
// worth having because the two fail in different ways: the network's copy is
// wrong if the field was rejected, and MAIRO's copy is wrong if nothing is
// running to check it.

export type AutoLaunchOutcome = {
  /** True when something actually went live on this run. */
  launched: boolean;
  /** Campaigns switched on, by name. */
  names: string[];
  /**
   * Of those, the ones Meta confirms are approved and delivering. Switching a
   * campaign on isn't the same as it delivering: Meta reviews a new ad first,
   * so a campaign is only called live once Meta says its ad is ACTIVE.
   */
  delivering: string[];
  /** Why nothing happened. Null when something did, or when nothing was due. */
  heldBecause: string | null;
};

const NOTHING: AutoLaunchOutcome = { launched: false, names: [], delivering: [], heldBecause: null };

/**
 * Switches on anything that is ready, if the account is.
 *
 * Safe to call on every dashboard render: it does nothing at all unless the
 * account has just crossed the line, and it is idempotent — a campaign already
 * ACTIVE is skipped rather than resumed again.
 */
export async function maybeGoLive(
  organizationId: string,
  opts: {
    /** Launch only this campaign, leaving anything else waiting alone. */
    onlyCampaignId?: string;
    /**
     * A person pressed approve on this campaign.
     *
     * The hold means "don't put things live on your own", and somebody clicking
     * Approve is the opposite of MAIRO acting on its own — so an explicit
     * approval passes it. It does not clear the hold: the next campaign they
     * build still waits for them, which is what they asked for.
     */
    approvedByPerson?: boolean;
  } = {},
): Promise<AutoLaunchOutcome> {
  const org = await db.organization.findUnique({
    where: { id: organizationId },
    select: { autoLaunchHeld: true, subscriptionTier: true },
  });
  if (!org) return NOTHING;

  // Finish anything that reached the network but never got an ad, before
  // looking for what to switch on. The two belong together: a campaign with no
  // ad is invisible to the query below — it can never be "ready" — so without
  // this, one that stalled for a reason the customer has since fixed stays
  // stalled forever and the checklist keeps asking for a step nothing performs.
  //
  // Before the hold, not after. The hold is documented as stopping MAIRO
  // putting campaigns live, and nothing here does that: everything
  // finishHalfBuilt creates is paused, exactly as it would have been had the
  // campaign built first time. Returning early left somebody who wanted to look
  // before going live with a campaign that could never finish being built, and
  // therefore nothing to look at.
  //
  // Cheap when there is nothing to do: one indexed read that returns no rows.
  await finishHalfBuilt(organizationId);

  // Nothing goes live that a person hasn't said yes to, on record. Held adds
  // one more thing: the spend agreement ticked while building doesn't count
  // as approval to launch (see createCampaignAction), so only an Approve or
  // Launch Campaign press does. Either way the query below only ever finds
  // campaigns with launchApprovedAt set.
  const heldForPerson = org.autoLaunchHeld && !opts.approvedByPerson;

  // Is there anything to do at all? Asked before the funding check, which is a
  // network round trip to Meta and not worth spending on an account with
  // nothing waiting.
  const waiting = await db.platformCampaign.findMany({
    where: {
      mairoCampaign: { organizationId, launchApprovedAt: { not: null } },
      // Scoped when a person approved one campaign. Without this, approving
      // one would also switch on every other campaign that happened to be
      // ready — which is a surprising way to start spending money.
      ...(opts.onlyCampaignId ? { mairoCampaignId: opts.onlyCampaignId } : {}),
      status: "PENDING_REVIEW",
      externalCampaignId: { not: null },
      // No ad means nothing can be shown, whatever the status says.
      externalAdId: { not: null },
    },
    include: {
      mairoCampaign: {
        select: { id: true, name: true, status: true, startDate: true, startTimeZone: true, objective: true, destinationType: true, metaFeatures: true },
      },
    },
  });
  if (waiting.length === 0) {
    if (heldForPerson) return { ...NOTHING, heldBecause: "You've asked MAIRO to wait before putting anything live." };
    const unapproved = opts.onlyCampaignId
      ? 0
      : await db.platformCampaign.count({ where: { mairoCampaign: { organizationId, launchApprovedAt: null, status: { not: "ARCHIVED" } }, status: "PENDING_REVIEW", externalCampaignId: { not: null } } });
    return unapproved ? { ...NOTHING, heldBecause: "A campaign is built and waiting for your approval to launch — see your Approval Center." } : NOTHING;
  }

  // Anything booked for later is not this run's business. Reported rather than
  // skipped silently, so a customer who wonders why a finished campaign is
  // still paused gets the actual reason.
  const now = new Date();
  const due = waiting.filter((c) => isDue(c.mairoCampaign.startDate, now));
  if (due.length === 0) {
    const next = waiting
      .map((c) => c.mairoCampaign)
      .filter((c) => c.startDate)
      .sort((a, b) => a.startDate!.getTime() - b.startDate!.getTime())[0];
    return {
      ...NOTHING,
      heldBecause: next
        ? `Everything's ready. You asked for this to start ${describeStart(next.startDate!, next.startTimeZone)}, so MAIRO is waiting until then.`
        : null,
    };
  }

  // Meta failing switch-ons for everyone right now: wait rather than try. The
  // approval stands, so the next run (or the next approval) picks it up.
  const changes = await metaOperationPaused("change");
  if (changes.paused) return { ...NOTHING, heldBecause: changes.message };

  // The expensive check, and the one that must never be guessed.
  const readiness = await readinessFor(organizationId, { checkFunding: true });
  if (!readiness.ready) {
    const blocking = readiness.next;
    return {
      ...NOTHING,
      heldBecause: blocking
        ? blocking.unknown
          ? `MAIRO couldn't confirm with Meta that your ad account can be charged, so it hasn't put anything live. It will try again.`
          : `Waiting on one thing: ${blocking.label.toLowerCase()}.`
        : null,
    };
  }

  // How many live campaigns the plan allows, minus what is already running —
  // read from the entitlements, the same number that refuses a new campaign.
  const limit = (await entitlementsFor(organizationId)).campaign_limit;
  const liveCount = await db.platformCampaign.count({
    where: { mairoCampaign: { organizationId }, status: "ACTIVE" },
  });
  let budget = Math.max(0, limit - liveCount);
  if (budget === 0) {
    return {
      ...NOTHING,
      heldBecause: limit === 0 ? "Your plan doesn't include running campaigns yet — choose a plan to launch." : `Your plan runs ${campaignLimitText(limit)} at a time, and that many are already live.`,
    };
  }

  const names: string[] = [];
  const switchedOn: string[] = [];
  // A campaign that depends on measuring website purchases waits for a
  // working Pixel (tracking/pixel-rules.ts) — asked once per campaign.
  const gates = new Map<string, Awaited<ReturnType<typeof campaignLaunchGate>>>();
  let heldForPixel: string | null = null;
  const approvals = new Map<string, "none" | "covers" | "changed">();

  for (const child of due) {
    if (budget === 0) break;

    const mc = child.mairoCampaign;
    if (!gates.has(mc.id)) gates.set(mc.id, await campaignLaunchGate(organizationId, { objective: mc.objective, destinationType: mc.destinationType }));
    const gate = gates.get(mc.id)!;
    if (!gate.ok) {
      heldForPixel ??= `${mc.name}: ${gate.title}. ${gate.reason}`;
      continue;
    }

    // The approval covers the terms it was given (lib/campaigns/approval.ts).
    // Changed since — budget, dates, audience, destination — and it waits for
    // the owner to approve what it is now. Asked once per campaign.
    if (!approvals.has(mc.id)) approvals.set(mc.id, await approvalCoversNow(organizationId, mc.id));
    if (approvals.get(mc.id) === "changed") {
      heldForPixel ??= `${mc.name} changed after you approved it (budget, dates, audience or where the ad sends people). Approve it again to launch it as it is now.`;
      continue;
    }

    // Built for clicks before its tracking worked, and the tracking works now:
    // rebuilt for purchases (or leads) before it is ever switched on, never
    // switched on as the click campaign (lib/campaigns/upgrade.ts).
    if (child.platform === "META" && builtWithoutTracking(mc)) {
      const up = await upgradeToConversions(organizationId, mc.id);
      if (!up.ok) {
        heldForPixel ??= `${mc.name}: MAIRO is rebuilding it to optimize for ${mc.objective === "SALES" ? "purchases" : "enquiries"} now that your tracking works, and will switch it on once that's done.`;
        continue;
      }
      if (up.upgraded) {
        const rebuilt = await db.platformCampaign.findUnique({ where: { id: child.id }, select: { externalCampaignId: true, externalAdGroupId: true, externalAdId: true, extraExternalAdIds: true } });
        if (!rebuilt?.externalCampaignId || !rebuilt.externalAdId) continue;
        Object.assign(child, rebuilt);
      }
    }

    const adapter = getAdapter(child.platform);
    if (!adapter || !child.externalCampaignId) continue;

    // Claim the row before touching the network.
    //
    // This runs on a page render, and a customer with two tabs open — or a
    // browser that prefetches — can have two of these in flight at once.
    // Moving the status first, conditionally, means only one of them gets a
    // count of 1 and goes on to call Meta. Without it both would, and the
    // second would be resuming a campaign that is already running.
    //
    // The approval is checked again in the same statement: an owner who
    // cancelled the launch a moment ago (cancelPlanLaunchAction) has cleared
    // it, and this claim then finds nothing to switch on.
    const claim = await db.platformCampaign.updateMany({
      where: { id: child.id, status: "PENDING_REVIEW", mairoCampaign: { launchApprovedAt: { not: null } } },
      data: { status: "ACTIVE", lastError: null },
    });
    if (claim.count === 0) continue;

    const result = await adapter.resumeCampaign({
      organizationId,
      externalCampaignId: child.externalCampaignId,
      externalAdGroupId: child.externalAdGroupId,
      externalAdId: child.externalAdId,
      extraExternalAdIds: child.extraExternalAdIds,
    });

    if (!result.ok) {
      // Put it back where it was and record why. A network refusing to start
      // a campaign is something the customer needs to read, not something to
      // hammer on every page load — and leaving it ACTIVE in our database
      // while it is paused in theirs would be a lie on every screen.
      await db.platformCampaign.update({
        where: { id: child.id },
        data: { status: "PENDING_REVIEW", lastError: result.error.message },
      });
      continue;
    }

    await db.mairoCampaign.update({
      where: { id: child.mairoCampaignId },
      data: { status: "ACTIVE" },
    });

    names.push(child.mairoCampaign.name);
    switchedOn.push(child.id);
    budget--;
  }

  if (names.length === 0) return heldForPixel ? { ...NOTHING, heldBecause: heldForPixel } : NOTHING;

  await db.organization.update({
    where: { id: organizationId },
    data: { autoLaunchedAt: new Date() },
  });

  const launched = [...new Set(names)];
  // The funnel's last recorded step: Meta has switched a campaign on.
  await recordOnce("first_launch", organizationId);

  // What Meta says about the ads now, read back rather than assumed: Meta
  // accepting "switch it on" doesn't mean the ad has passed review.
  await syncAdReviews(organizationId, { force: true }).catch((error) => {
    console.error("Reading Meta's ad review after launch failed:", error instanceof Error ? error.name : "unknown");
  });
  const approved = await db.platformCampaign.findMany({
    where: { id: { in: switchedOn }, adReviewState: "APPROVED" },
    select: { mairoCampaign: { select: { name: true } } },
  });
  const delivering = [...new Set(approved.map((c) => c.mairoCampaign.name))];

  // The Campaign Agent's record of it — only now, after Meta switched it on.
  for (const name of launched) {
    const state = delivering.includes(name) ? "Meta approved its ad and it's delivering" : "Meta is reviewing its ad before it delivers";
    await recordRun({
      organizationId,
      agent: "ARCHITECT",
      task: "launch",
      status: "DONE",
      summary: opts.approvedByPerson
        ? `Switched “${name}” on in Meta after your approval. ${state}.`
        : `Switched “${name}” on in Meta once everything was ready. ${state}.`,
      href: "/dashboard/campaigns",
    });
  }

  // Tell them, if they asked to be told. This is the single most worth-a-text
  // moment in the product — money starts leaving their account — so it is the
  // one notification that defaults to on.
  //
  // Deliberately not awaited into the return value and deliberately unable to
  // fail this function: a text that does not send must not stop a campaign
  // that already went live from being reported as live. sendSms returns its
  // reasons rather than throwing, and the catch is there for the unexpected.
  try {
    await sendSms(
      organizationId,
      "campaign-live",
      delivering.length === launched.length
        ? launched.length === 1
          ? `Your campaign "${launched[0]}" is live: Meta approved the ad and it's delivering.`
          : `${launched.length} of your campaigns are live: ${launched.join(", ")}.`
        : launched.length === 1
          ? `Your campaign "${launched[0]}" is switched on. Meta is reviewing the ad; it starts delivering once approved.`
          : `${launched.length} campaigns are switched on: ${launched.join(", ")}. Meta reviews new ads before they deliver.`,
    );
  } catch (error) {
    console.error("Could not send the campaign-live text:", error);
  }

  return { launched: true, names: launched, delivering, heldBecause: null };
}

/**
 * Whether MAIRO is going to do this, for the UI to say so in advance.
 *
 * Told before it happens rather than after. A customer whose first sight of an
 * automatic launch is a charge on their card has been surprised by their own
 * product, even if it did exactly what they paid for.
 */
export async function autoLaunchIntent(organizationId: string): Promise<{
  held: boolean;
  lastLaunchedAt: Date | null;
  waitingCount: number;
}> {
  const [org, waitingCount] = await Promise.all([
    db.organization.findUnique({
      where: { id: organizationId },
      select: { autoLaunchHeld: true, autoLaunchedAt: true },
    }),
    db.platformCampaign.count({
      where: {
        mairoCampaign: { organizationId },
        status: "PENDING_REVIEW",
        externalAdId: { not: null },
      },
    }),
  ]);

  return {
    held: org?.autoLaunchHeld ?? false,
    lastLaunchedAt: org?.autoLaunchedAt ?? null,
    waitingCount,
  };
}
