import { db } from "@/lib/db";
import { notify } from "@/lib/notifications/notify";
import { contactFrom, type LeadField } from "@/lib/leads/fields";
import { parseFields } from "@/lib/leads/forms";
import { AD_LEAD_SOURCES, fromAds } from "@/lib/leads/outcomes";

// Every new enquiry, told to the owner the moment MAIRO has it.
//
// For a junk-removal or HVAC business the enquiry that gets a call back in
// minutes is the job; the one that waits until the owner next opens MAIRO
// has usually gone to whoever answered first. So each lead from the ads is
// an email to the owners and admins and — when they asked to be texted —
// a text with the name, the number and what they want, as the hosted form
// is sent or as Meta's instant-form leads are pulled in (hourly).
//
// The first one is MAIRO's "first enquiry" notice (same key as
// notifications/detect.ts, so it is never said twice). A lead MAIRO only
// learns about long after it was sent isn't news any more and isn't texted;
// neither is spam. A flood (a bot on the form) stops texting after a few an
// hour — the emails and the Leads page still have every one.

/** A lead older than this when MAIRO first sees it is filed, not announced. */
export const ALERT_WITHIN_MS = 48 * 60 * 60 * 1000;
/** Texts per business per hour before MAIRO stops texting each one. */
export const TEXTS_PER_HOUR = 10;

export type LeadAlertText = { title: string; body: string; sms: string };

/** Pure: the words of the alert, from the form's questions and the answers. Exported for scripts/check-lead-alerts.ts. */
export function leadAlertText(
  fields: LeadField[],
  answers: Record<string, string>,
  opts: { first: boolean; campaignName: string | null; instantForm: boolean },
): LeadAlertText {
  const value = (type: LeadField["type"]) => {
    const f = fields.find((x) => x.type === type);
    const v = f ? answers[f.key]?.trim() : "";
    return v || null;
  };
  const name = value("FULL_NAME");
  const { phone, email } = contactFrom(fields, answers);
  const firstName = name?.split(/\s+/)[0] ?? null;
  const contactTypes = new Set(["FULL_NAME", "PHONE", "EMAIL"]);
  const details = fields
    .filter((f) => !contactTypes.has(f.type) && answers[f.key]?.trim())
    .slice(0, 6)
    .map((f) => `${f.label}: ${clip(answers[f.key].trim(), 200)}`);
  const where = `${opts.campaignName ? ` from “${opts.campaignName}”` : ""}${opts.instantForm ? " through your instant form" : ""}`;

  const title = opts.first ? "Your first enquiry from your ads" : `New enquiry${name ? ` from ${clip(name, 60)}` : ""}`;
  const body = [
    `${name ? clip(name, 60) : "Someone"} got in touch${where}.`,
    [phone ? `Phone: ${phone}` : null, email ? `Email: ${email}` : null, ...details].filter(Boolean).join("\n"),
    phone || email ? "The sooner you reply, the likelier the job." : "They left no phone or email — open the lead to see what they wrote.",
    opts.first ? "Mark what becomes of it on the Leads page — good lead, booked, customer — so your results show what the ads really brought in." : null,
  ]
    .filter(Boolean)
    .join("\n\n");
  // One phone-sized line: who, how to reach them, what they want.
  const want = details[0] ? ` — ${clip(details[0].replace(/^[^:]+:\s*/, ""), 60)}` : "";
  const sms = `MAIRO: New enquiry from ${firstName ? clip(firstName, 30) : "someone"}${phone ? `, ${phone}` : email ? `, ${email}` : ""}${want}. Details under Leads in MAIRO.`;
  return { title, body, sms };
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Tells the owner about one new lead. Safe to call more than once for the same lead: it's said once. */
export async function alertNewLead(leadId: string, now: Date = new Date()): Promise<{ alerted: boolean; reason?: string }> {
  const lead = await db.lead.findUnique({
    where: { id: leadId },
    select: { id: true, organizationId: true, source: true, status: true, createdAt: true, answersJson: true, mairoCampaignId: true, leadForm: { select: { fieldsJson: true } }, mairoCampaign: { select: { name: true } } },
  });
  if (!lead) return { alerted: false, reason: "no such lead" };
  if (!AD_LEAD_SOURCES.includes(lead.source)) return { alerted: false, reason: "not from the ads" };
  if (lead.status === "SPAM") return { alerted: false, reason: "spam" };
  if (now.getTime() - lead.createdAt.getTime() > ALERT_WITHIN_MS) return { alerted: false, reason: "too old to announce" };

  let answers: Record<string, string> = {};
  try {
    answers = JSON.parse(lead.answersJson) as Record<string, string>;
  } catch {
    answers = {};
  }
  const fields = lead.leadForm ? parseFields(lead.leadForm.fieldsJson) : [];

  const earlier = await db.lead.count({
    // Earlier, or at the same instant with a lower id: two leads Meta stamped
    // with the same second must not each count the other as first.
    where: {
      organizationId: lead.organizationId,
      ...fromAds,
      status: { not: "SPAM" },
      OR: [{ createdAt: { lt: lead.createdAt } }, { createdAt: lead.createdAt, id: { lt: lead.id } }],
    },
  });
  const first = earlier === 0;
  const text = leadAlertText(fields, answers, { first, campaignName: lead.mairoCampaign?.name ?? null, instantForm: lead.source === "META_INSTANT" });

  const textedLastHour = await db.notification.count({
    where: { organizationId: lead.organizationId, OR: [{ dedupeKey: { startsWith: "lead:" } }, { dedupeKey: "first-result" }], createdAt: { gte: new Date(now.getTime() - 60 * 60 * 1000) } },
  });

  const r = await notify({
    organizationId: lead.organizationId,
    kind: "CAMPAIGN_LIVE",
    // The first is the same notice the daily check would write.
    dedupeKey: first ? "first-result" : `lead:${lead.id}`,
    title: text.title,
    body: text.body,
    actionLabel: "Open your leads",
    actionHref: "/dashboard/leads",
    mairoCampaignId: lead.mairoCampaignId ?? undefined,
    evidence: { source: "lead", leadId: lead.id, at: lead.createdAt.toISOString() },
    smsBody: textedLastHour < TEXTS_PER_HOUR ? text.sms : undefined,
  });
  return r.created ? { alerted: true } : { alerted: false, reason: "already told" };
}
