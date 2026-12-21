// A second copy of a campaign the business just made — the same name, goal,
// budget and destination, minutes apart — is almost always a resubmit (a
// reload after a slow build, a second tab), not a choice. The draft claim and
// the form's one-time key stop the same submit twice; this stops the same
// campaign arriving as a new submit. Pure, pinned by check-campaign-guide.ts.

export const DUPLICATE_WINDOW_MS = 15 * 60_000;

export type CampaignFingerprint = {
  name: string;
  objective: string;
  totalDailyBudgetCents: number;
  destinationType: string | null;
  destinationUrl: string | null;
  destinationPhone: string | null;
};

const norm = (v: string | null | undefined) => (v ?? "").trim().toLowerCase();

/** Whether `recent` (made at `createdAt`) is the same campaign as `next`, close enough in time to be a resubmit. */
export function isDuplicateOf(next: CampaignFingerprint, recent: CampaignFingerprint & { createdAt: Date }, now = new Date()): boolean {
  if (now.getTime() - recent.createdAt.getTime() > DUPLICATE_WINDOW_MS) return false;
  return (
    norm(next.name) === norm(recent.name) &&
    next.objective === recent.objective &&
    next.totalDailyBudgetCents === recent.totalDailyBudgetCents &&
    norm(next.destinationType) === norm(recent.destinationType) &&
    // A hosted form gets a new address each build, so for forms the address isn't compared.
    (next.destinationType === "LEAD_FORM" || norm(next.destinationUrl) === norm(recent.destinationUrl)) &&
    norm(next.destinationPhone).replace(/\D/g, "") === norm(recent.destinationPhone).replace(/\D/g, "")
  );
}
