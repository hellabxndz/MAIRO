import { NextResponse } from "next/server";
import { bearerMatches } from "@/lib/security/bearer";
import { reportError, startCronCheckIn } from "@/lib/monitoring/report";
import { db } from "@/lib/db";
import { maybeGoLive } from "@/lib/campaigns/auto-launch";
import { syncAllMetaLeads } from "@/lib/leads/meta-form";

// The thing that makes a scheduled start actually happen.
//
// Auto-launch also runs when somebody opens the dashboard, and for an account
// with no booked time that is enough: they finish their setup, the page loads,
// the campaign goes live. But a customer who books a launch for Friday at 6am
// is explicitly not going to be sitting at their laptop at 6am — that is the
// entire reason they scheduled it. Without this route the campaign would sit
// paused until their next visit, which could be days.
//
// Vercel calls it on the schedule in vercel.json. Anything else has to present
// CRON_SECRET.
//
// That schedule is HOURLY, which needs Vercel Pro (December 2026). Vercel's
// Hobby plan does not merely run a more frequent cron less often — it refuses
// the deployment, with "Hobby accounts are limited to daily cron jobs" — so on
// a move back to Hobby this must return to a daily schedule first, or every
// build fails while the last good deployment keeps serving.
//
// A booked start is therefore at most an hour late even for a customer who
// never opens MAIRO; opening the dashboard or campaigns page still starts it
// at once, because those call maybeGoLive() on render. Each campaign is claimed
// before it is switched on (lib/campaigns/auto-launch.ts), so the cron and a
// page render racing for the same campaign start it once.

export const dynamic = "force-dynamic";
// Several organizations, each doing a Graph call or two. The default budget is
// not enough on a busy hour.
export const maxDuration = 60;

/**
 * Whether this request is allowed to launch campaigns.
 *
 * Vercel sends `Authorization: Bearer $CRON_SECRET` on its own invocations.
 * Without a secret configured the route refuses everything rather than running
 * openly — an unauthenticated endpoint that puts ads live is not a thing to
 * leave lying around, and failing closed makes a missing variable obvious on
 * the first run instead of silently inviting the internet to spend money.
 */
function authorized(req: Request): boolean {
  // Constant-time, and closed when CRON_SECRET isn't set (lib/security/bearer.ts).
  return bearerMatches(req.headers.get("authorization"), process.env.CRON_SECRET);
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return new NextResponse("Not authorized", { status: 401 });
  }
  // Told to error monitoring, including a run that dies part way.
  const checkIn = startCronCheckIn("cron-launch", "0 * * * *", 2);
  try {
    return await launchWaiting(checkIn);
  } catch (error) {
    await checkIn("error");
    throw error;
  }
}

async function launchWaiting(checkIn: (status: "ok" | "error") => Promise<void>) {
  // Only organizations with something actually waiting. maybeGoLive is cheap
  // when there is nothing to do, but it is not free — it reads billing from
  // Meta — and running it for every account on the platform every hour would
  // be a lot of Graph calls to answer "no".
  const waiting = await db.platformCampaign.findMany({
    where: {
      status: "PENDING_REVIEW",
      externalCampaignId: { not: null },
      externalAdId: { not: null },
    },
    select: { mairoCampaign: { select: { organizationId: true } } },
  });

  const organizationIds = [...new Set(waiting.map((c) => c.mairoCampaign.organizationId))];

  let launched = 0;
  const errors: string[] = [];

  // Sequential on purpose. These are writes that spend money, and a burst of
  // parallel Graph calls is also the fastest way to get rate-limited by Meta
  // and have half of them fail for no reason.
  for (const organizationId of organizationIds) {
    try {
      const outcome = await maybeGoLive(organizationId);
      if (outcome.launched) launched += outcome.names.length;
    } catch (error) {
      // One account's problem must not stop the rest of the run. Recorded and
      // carried on; the next hour tries again.
      errors.push(`${organizationId}: ${error instanceof Error ? error.message : "failed"}`);
      await reportError(error, { where: "cron/launch", tags: { organizationId } });
    }
  }

  // Enquiries waiting on Meta's instant forms. Meta holds them until somebody
  // asks, and a junk-removal lead that waits until tomorrow's daily review
  // has already called someone else — so they're fetched every hour too.
  // Cheap when no business uses an instant form (one query, no Graph call).
  const leads = await syncAllMetaLeads({ limit: 25 }).catch(async (error) => {
    await reportError(error, { where: "cron/launch:lead-sync" });
    return null;
  });

  await checkIn(errors.length > 0 ? "error" : "ok");

  return NextResponse.json({
    checked: organizationIds.length,
    launched,
    leadsAdded: leads?.added ?? null,
    errors: errors.length > 0 ? errors : undefined,
  });
}
