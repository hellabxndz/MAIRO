import { db } from "@/lib/db";
import { fetchOrganizationPerformance } from "@/lib/ad-platforms/performance";
import { guardrailsFor } from "@/lib/decisions/gather";
import { loadBrain } from "@/lib/business/brain";
import { changeBrain } from "@/lib/brain/store";
import { FIELD_BY_KEY } from "@/lib/brain/catalog";
import { probeLandingPage } from "@/lib/campaigns/landing-probe";
import { historyFor } from "@/lib/campaigns/budget-advisor-data";
import { loadAccountHistory } from "@/lib/meta/account-history";
import { investigate, type Complaint, type FeedbackInput, type Investigation } from "@/lib/coach/feedback";

// The evidence behind "I'm not happy with my results", gathered from what
// MAIRO already reads: Meta's figures for the campaign (lifetime, this week,
// last week), the leads MAIRO stored and how the owner marked them, the
// business's other campaigns, the owner's break-even, the pixel, MAIRO's own
// check of the landing page, and which Business Brain facts are missing.
// Read-only. Scoped to the organization in every query.

const DAY = 86_400_000;
const GOOD = ["QUALIFIED", "BOOKED", "ESTIMATE_SENT", "WON"] as const;
const BAD = ["LOST", "SPAM"] as const;

function bounded<T>(p: Promise<T>, fallback: T, ms = 5_000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([p.catch(() => fallback), new Promise<T>((r) => { timer = setTimeout(() => r(fallback), ms); })]).finally(() => clearTimeout(timer));
}

const empty = (v: unknown) => v === null || v === undefined || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && v.length === 0);

export async function feedbackInputFor(organizationId: string, campaignId: string, complaint: Complaint | null, now = new Date()): Promise<FeedbackInput | null> {
  const campaign = await db.mairoCampaign.findFirst({
    where: { id: campaignId, organizationId },
    include: { platformCampaigns: { select: { platform: true, externalCampaignId: true } } },
  });
  if (!campaign) return null;
  const day = (n: number) => new Date(now.getTime() - n * DAY);
  const [lifetime, recent, earlier, leadCounts, guardrails, pixel, brain, history] = await Promise.all([
    bounded(fetchOrganizationPerformance(organizationId), null, 8_000),
    bounded(fetchOrganizationPerformance(organizationId, { since: day(7), until: now }), null, 8_000),
    bounded(fetchOrganizationPerformance(organizationId, { since: day(14), until: day(7) }), null, 8_000),
    db.lead.groupBy({ by: ["status"], where: { organizationId, mairoCampaignId: campaign.id }, _count: { _all: true } }),
    guardrailsFor(organizationId),
    db.trackingPixel.findUnique({ where: { organizationId_platform: { organizationId, platform: "META" } }, select: { lastFiredAt: true } }),
    loadBrain(organizationId),
    bounded(loadAccountHistory(organizationId, now, { includeMairo: true }), null),
  ]);
  const pick = (r: typeof lifetime) => r?.campaigns.find((c) => c.mairoCampaignId === campaign.id)?.total ?? null;
  const count = (statuses: readonly string[]) => leadCounts.filter((l) => statuses.includes(l.status)).reduce((s, l) => s + l._count._all, 0);

  const website = campaign.destinationType === "WEBSITE";
  const needed = website && (campaign.objective === "SALES" || campaign.objective === "LEADS");
  const weekAgo = now.getTime() - 7 * DAY;
  const landing = website && campaign.destinationUrl ? await bounded(probeLandingPage(campaign.destinationUrl), null, 6_000) : null;

  // Other campaigns with this goal, never this one.
  const mine = new Set(campaign.platformCampaigns.map((p) => p.externalCampaignId).filter(Boolean));
  const past = history && history.ok ? historyFor(campaign.objective, history.campaigns.filter((c) => !mine.has(c.id))).filter((h) => h.results >= 5) : [];
  const pastCost = past.length ? Math.round(past.reduce((s, h) => s + h.spendCents, 0) / past.reduce((s, h) => s + h.results, 0)) : null;

  const profile = brain.profile as unknown as Record<string, unknown>;
  const missingFacts = ["offers", "usps", "painPoints", "customerResults"].filter((k) => empty(profile[k]) && !(k === "customerResults" && !empty(profile.customerPraise)));

  return {
    campaign: {
      id: campaign.id,
      name: campaign.name,
      objective: campaign.objective,
      destinationType: campaign.destinationType,
      live: campaign.status === "ACTIVE",
      dailyBudgetCents: campaign.totalDailyBudgetCents,
      liveSince: campaign.startDate && campaign.startDate > campaign.createdAt ? campaign.startDate : campaign.createdAt,
      radiusMiles: campaign.geoKey ? campaign.geoRadius ?? 10 : null,
      website,
    },
    metrics: pick(lifetime),
    recent: pick(recent),
    earlier: pick(earlier),
    leads: { total: leadCounts.reduce((s, l) => s + l._count._all, 0), good: count(GOOD), bad: count(BAD) },
    pastCostPerResultCents: pastCost,
    breakEvenCents: guardrails.economics?.breakEvenCents ?? null,
    tracking: { needed, state: !pixel ? "none" : pixel.lastFiredAt ? (pixel.lastFiredAt.getTime() >= weekAgo ? "firing" : "stopped") : "waiting" },
    landing: landing ? (landing.ok ? { ok: landing.mobileReady, problem: landing.mobileReady ? null : "The page isn't set up for phones (no mobile viewport), and most people open ads on a phone." } : { ok: false, problem: landing.message }) : null,
    missingFacts,
    complaint,
    now,
  };
}

export async function investigateCampaign(organizationId: string, campaignId: string, complaint: Complaint | null): Promise<Investigation | null> {
  const input = await feedbackInputFor(organizationId, campaignId, complaint);
  return input ? investigate(input) : null;
}

/**
 * The owner's answers, saved where the next campaign reads them: each to its
 * Business Brain field (as something the owner said), and the complaint as a
 * note on the Brain's timeline. Only catalogued fields are written.
 */
export async function saveFeedbackAnswers(
  organizationId: string,
  campaignName: string,
  complaint: Complaint | null,
  answers: { saveTo: string; answer: string }[],
): Promise<{ saved: string[] }> {
  const saved: string[] = [];
  for (const a of answers.slice(0, 5)) {
    const text = a.answer.trim().replace(/\s+/g, " ").slice(0, 300);
    const def = FIELD_BY_KEY[a.saveTo];
    if (!text || !def) continue;
    const r = await changeBrain(organizationId, def.list ? { op: "add", field: def.key, value: text } : { op: "set", field: def.key, value: text }, "customer");
    if (r.ok && r.changed) saved.push(def.label);
  }
  if (complaint) {
    await db.brainEvent.create({
      data: { organizationId, kind: "note", source: "customer", text: `Feedback on “${campaignName.slice(0, 80)}”: ${complaint.replace(/_/g, " ")}.` },
    });
  }
  return { saved };
}
