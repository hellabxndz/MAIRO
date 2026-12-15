import { db } from "@/lib/db";
import { runCoach } from "@/lib/coach/run";
import { DONT_REPEAT_DAYS, withoutRepeats } from "@/lib/coach/verdict";
import { gatherDecisionInput } from "./gather";
import { allDrafts, decide } from "./rules";
import { effectiveLevel, expireStale, parseChanges, persistDrafts } from "./store";
import { campaignsUnderTest } from "@/lib/experiments/store";
import { limitProblem, mayAutoApply } from "./guardrails";
import { ruleProblem } from "@/lib/brain/customer-rules";
import { applyDecision } from "./apply";
import { alertOwner } from "./alerts";
import type { DataStatus } from "./types";
import { purchaseDataFrom, withDataBasis } from "./data-basis";
import { runIntelligence } from "@/lib/intelligence/run";
import { runEngineDecisions } from "@/lib/engine";
import { mergeDrafts } from "@/lib/engine/recommend";
import { todayFor } from "@/lib/mission/store";
import { discardRun, finishRun, recordRun, startRun, type RunResult } from "@/lib/team/runs";
import type { AgentRole } from "@/generated/prisma/enums";
import { guardianCheck, nothingToChange, proposalSummary, proposalsByAgent, readResults, reviewSummary } from "@/lib/team/review";
import { agentForDecision } from "@/lib/team/agents";

// The daily look at an account: read the figures, apply the rules, keep the
// decisions, and carry out the ones the customer has let MAIRO make itself.
//
// Runs from the daily cron, and on a page load when the last look is older
// than REFRESH_AFTER_MS — Vercel's Hobby plan allows one cron run a day, and
// a customer opening MAIRO Decisions in the afternoon shouldn't be looking at
// the morning's numbers.

export const REFRESH_AFTER_MS = 6 * 60 * 60 * 1000;

export type RefreshResult = {
  ran: boolean;
  dataStatus: DataStatus | null;
  pending: number;
  autoApplied: number;
};

export async function refreshDecisions(
  organizationId: string,
  opts: { force?: boolean; now?: Date } = {},
): Promise<RefreshResult> {
  const now = opts.now ?? new Date();
  const org = await db.organization.findUnique({
    where: { id: organizationId },
    select: { decisionsCheckedAt: true },
  });
  if (!org) return { ran: false, dataStatus: null, pending: 0, autoApplied: 0 };
  if (!opts.force && org.decisionsCheckedAt && now.getTime() - org.decisionsCheckedAt.getTime() < REFRESH_AFTER_MS) {
    return { ran: false, dataStatus: null, pending: 0, autoApplied: 0 };
  }
  // Stamped first, so two page loads at once don't both ask the networks.
  await db.organization.update({ where: { id: organizationId }, data: { decisionsCheckedAt: now } });

  // The daily team review. Each step is one specialty of the MAIRO AI Team,
  // and each is recorded (AgentRun) as it happens, so the AI Team screen
  // shows what really ran: the Analytics Agent reads the results, the
  // Optimization, Creative, Audience and Growth specialties propose, the
  // Budget Guardian checks every proposal against the customer's limits,
  // anything the customer let MAIRO do itself is done, and the Analytics
  // Agent writes the Daily Brief. The Strategy Agent coordinates. An account
  // with nothing live gets no review records — there is nothing to review.
  const review = await startRun({ organizationId, agent: "STRATEGIST", task: "team-review" });
  let input: Awaited<ReturnType<typeof gatherDecisionInput>>;
  try {
    input = await gatherDecisionInput(organizationId, now);
  } catch (error) {
    await finishRun(review, { status: "FAILED", summary: "Couldn't read your results from Meta this time. MAIRO tries again at the next check.", detail: error instanceof Error ? error.message : String(error) });
    throw error;
  }
  const team = input.campaigns.length > 0;
  if (!team) await discardRun(review);
  const step = (agent: AgentRole, task: string, result: RunResult) =>
    team ? recordRun({ organizationId, agent, task, parentId: review, ...result }) : Promise.resolve();

  const run = decide(input);
  await step("ANALYST", "read-results", readResults(input, run.dataStatus));
  // The Strategy Engine learns from the same snapshot and adds its moves
  // toward the business's goal. A failure there never blocks the rules.
  const engine = await runEngineDecisions(organizationId, input, await todayFor(organizationId, now)).catch((error) => {
    console.error(`Strategy Engine failed for ${organizationId}:`, error);
    return [];
  });
  // Not again what was followed by worse results for the same campaign lately.
  const worsened = await db.mairoDecision.findMany({
    where: { organizationId, verdict: "WORSENED", decidedAt: { gte: new Date(now.getTime() - DONT_REPEAT_DAYS * 86_400_000) } },
    select: { kind: true, mairoCampaignId: true, decidedAt: true },
  });
  // A campaign running a creative test is judged by the test: its ads aren't
  // switched off or replaced by the daily rules while the test is collecting
  // evidence, so a lucky early week can't end it.
  const underTest = await campaignsUnderTest(organizationId);
  const merged = withoutRepeats(
    mergeDrafts(run.decisions, engine).filter((d) => !(d.mairoCampaignId && underTest.has(d.mairoCampaignId) && d.category === "CREATIVE")),
    worsened.map((w) => ({ kind: w.kind, mairoCampaignId: w.mairoCampaignId, at: w.decidedAt! })),
    now,
  ).kept;
  // What each recommendation's figures rest on: a sales campaign judged on
  // purchases MAIRO hasn't verified says so, and never raises spend by itself.
  const [pixel, purchaseCheck] = await Promise.all([
    db.trackingPixel.findUnique({ where: { organizationId_platform: { organizationId, platform: "META" } }, select: { externalPixelId: true } }),
    db.trackingVerification.findFirst({ where: { organizationId, check: "event:Purchase" }, orderBy: { checkedAt: "desc" }, select: { status: true, checkedAt: true } }),
  ]);
  const purchase = purchaseDataFrom({ pixelChosen: Boolean(pixel), latestPurchaseCheck: purchaseCheck }, now);
  const heldForData = new Set<string>();
  const based = merged.map((d) => {
    const c = d.mairoCampaignId ? input.campaigns.find((x) => x.mairoCampaignId === d.mairoCampaignId) ?? null : null;
    const r = withDataBasis(d, c, purchase);
    if (r.holdAutomatic) heldForData.add(d.dedupeKey);
    return r.draft;
  });
  // Nothing that breaks the business's own rules is even recommended (lib/brain/customer-rules.ts).
  const allowed = based.filter((d) => !ruleProblem(d.changes, { maxRadiusMiles: input.guardrails.maxRadiusMiles ?? null }));
  const ids = await persistDrafts(organizationId, allowed, "daily", { reviewRunId: review });

  // Who proposed what. The Optimization Agent always reports, even when it
  // found nothing; the others only when they had something to say.
  const byAgent = proposalsByAgent(merged);
  if (!byAgent.has("OPTIMIZER")) await step("OPTIMIZER", "find-improvements", nothingToChange(run.dataStatus));
  for (const [agent, drafts] of byAgent) await step(agent, "recommend", proposalSummary(agent, drafts));
  const runningNow = await db.mairoCampaign.aggregate({ where: { organizationId, status: "ACTIVE" }, _sum: { totalDailyBudgetCents: true } });
  await step("GUARDIAN", "check-limits", guardianCheck(merged, input.guardrails, runningNow._sum.totalDailyBudgetCents ?? 0));
  // The Performance Coach follows the same results past the click — leads,
  // follow-up, bookings, customers — on the same snapshot. A failure there
  // never blocks the rest of the review.
  const coach = team
    ? await runCoach(organizationId, { parentRunId: review, decisionInput: input, now }).catch((error) => {
        console.error(`Performance Coach failed for ${organizationId}:`, error);
        return null;
      })
    : null;
  const coachIds = coach?.ok ? coach.decisionIds : [];

  // Only daily decisions expire here; a One-Click Fix proposal is the
  // customer's open question and waits for their answer — and so does a
  // finished creative test's proposal, which rests on the test's own evidence.
  const assistant = await db.mairoDecision.findMany({
    where: { organizationId, status: "PENDING", OR: [{ source: "assistant" }, { dedupeKey: { startsWith: "experiment:" } }] },
    select: { id: true },
  });
  await expireStale(organizationId, [...ids, ...coachIds, ...assistant.map((a) => a.id)]);

  // What MAIRO may do on its own, within the customer's level and switches.
  const level = await effectiveLevel(organizationId);
  let autoApplied = 0;
  if (level !== "MANUAL" && ids.length > 0) {
    const settings = await db.autoOptimizeSettings.findUnique({ where: { organizationId } });
    const pending = await db.mairoDecision.findMany({ where: { id: { in: ids }, status: "PENDING" } });
    for (const d of pending) {
      const changes = parseChanges(d.changesJson);
      const switches = {
        requireApprovalNewCreatives: settings?.requireApprovalNewCreatives ?? true,
        requireApprovalAudience: settings?.requireApprovalAudience ?? true,
        requireApprovalPlatformShift: settings?.requireApprovalPlatformShift ?? true,
      };
      if (!mayAutoApply(level, changes, switches)) continue;
      // More spend on figures MAIRO couldn't verify waits for the owner.
      if (heldForData.has(d.dedupeKey)) continue;
      const running = await db.mairoCampaign.aggregate({
        where: { organizationId, status: "ACTIVE" },
        _sum: { totalDailyBudgetCents: true },
      });
      if (limitProblem(changes, input.guardrails, running._sum.totalDailyBudgetCents ?? 0)) continue;
      const outcome = await applyDecision({ organizationId, decisionId: d.id, userId: null, automatic: true });
      if (outcome.ok) {
        autoApplied++;
        // Only once Meta accepted it — applyDecision records nothing before.
        await step(agentForDecision(d.kind, d.category), "auto-apply", {
          status: "DONE",
          summary: `Made a change you've allowed MAIRO to make, within your limits: ${d.title}`,
          href: "/dashboard/activity",
          decisionId: d.id,
        });
      }
    }
  }

  // The few that are worth interrupting the owner for, if still waiting.
  await alertOwner(organizationId, ids, now).catch((error) => console.error(`Owner alerts failed for ${organizationId}:`, error));

  // MAIRO Intelligence reads the same snapshot: every finding (not only the
  // few kept as decisions), health, the radar and the Morning Brief.
  const briefed = await runIntelligence(organizationId, input, allDrafts(input))
    .then(() => true)
    .catch((error) => {
      console.error(`MAIRO Intelligence failed for ${organizationId}:`, error);
      return false;
    });
  await step(
    "ANALYST",
    "daily-brief",
    briefed
      ? { status: "DONE", summary: "Wrote your Daily Brief and checked campaign health.", href: "/dashboard/team" }
      : { status: "NOTHING", summary: "Couldn't write today's Daily Brief. The figures above are still current." },
  );
  if (team) await finishRun(review, reviewSummary({ campaigns: input.campaigns.length, proposals: merged.length, autoApplied, dataStatus: run.dataStatus }));

  const pendingCount = await db.mairoDecision.count({ where: { organizationId, status: "PENDING" } });
  return { ran: true, dataStatus: run.dataStatus, pending: pendingCount, autoApplied };
}

/** Every account with something running, for the daily cron. */
export async function refreshAllDecisions(limit = 40, budgetMs = Number.POSITIVE_INFINITY): Promise<{ accounts: number; autoApplied: number }> {
  const startedAt = Date.now();
  const orgs = await db.organization.findMany({
    where: { mairoCampaigns: { some: { status: "ACTIVE" } } },
    select: { id: true },
    orderBy: { decisionsCheckedAt: { sort: "asc", nulls: "first" } },
    take: limit,
  });
  let autoApplied = 0;
  let accounts = 0;
  for (const o of orgs) {
    // Out of time: the rest are first in line tomorrow (oldest-checked first),
    // and anyone opening the dashboard before then is reviewed on the spot.
    if (Date.now() - startedAt > budgetMs) break;
    accounts++;
    try {
      const r = await refreshDecisions(o.id, { force: true });
      autoApplied += r.autoApplied;
    } catch (error) {
      console.error(`MAIRO Decisions failed for ${o.id}:`, error);
    }
  }
  return { accounts, autoApplied };
}

/**
 * Why there are no decisions, without asking the networks again: nothing
 * running, still in the learning period, or running and nothing to change.
 */
export async function quickDataStatus(organizationId: string, now = new Date()): Promise<DataStatus> {
  const campaigns = await db.mairoCampaign.findMany({
    where: { organizationId, status: { in: ["ACTIVE", "PAUSED"] } },
    select: { status: true, createdAt: true, startDate: true },
  });
  if (campaigns.length === 0) return "no-campaigns";
  const threeDays = 3 * 86_400_000;
  const settled = campaigns.some((c) => {
    const since = c.startDate && c.startDate > c.createdAt ? c.startDate : c.createdAt;
    return c.status === "ACTIVE" && now.getTime() - since.getTime() >= threeDays;
  });
  return settled ? "enough" : "learning";
}
