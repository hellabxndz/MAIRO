"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { activeOrganizationId } from "@/lib/active-org";
import {
  blankLeadForm,
  ensureLeadForm,
  submitLead,
  type SubmitOutcome,
} from "@/lib/leads/forms";
import { validateFields, type LeadField } from "@/lib/leads/fields";
import { syncAllMetaLeads } from "@/lib/leads/meta-form";
import { alertNewLead } from "@/lib/leads/alert";
import { reportLeadToMeta } from "@/lib/leads/report";
import { LEAD_OUTCOMES } from "@/lib/leads/outcomes";
import { cleanStageLabels, isLostReason, lostReasonLabel } from "@/lib/leads/details";
import { addLeadManually, dollars, importLeads, recordLeadEvent, type ImportSummary, type ManualResult } from "@/lib/leads/history";
import { previewImport, type ImportPreview } from "@/lib/leads/import";
import type { LeadStatus } from "@/generated/prisma/enums";
import { deniedFor } from "@/lib/members/authorize";
import { can as planAllows } from "@/lib/entitlements";
import { planFor } from "@/lib/plans";

// Advanced revenue and lead tracking (MAIRO Scale): what a lead is worth,
// the business's own pipeline stages, and importing leads from a
// spreadsheet. Leads themselves, and marking one contacted, booked, a
// customer or lost, are on every plan. Checked here on the server; the
// screens hide what the plan doesn't include.
const TRACKING_REFUSAL = `Lead values, your own stages and imports are part of ${planFor("SCALE_V2").name}'s advanced revenue and lead tracking.`;

/**
 * Takes a submission from the public form.
 *
 * Unauthenticated on purpose — this is called by a stranger who tapped an ad,
 * and requiring a session would defeat the entire feature. The slug is the
 * only thing identifying the form, which is why it is random rather than
 * derived from the business name, and why every answer is re-validated
 * server-side against the question that asked it.
 *
 * The lead is then reported to Meta after the answer has gone back, so the
 * person who filled the form in never waits on Meta.
 */
export async function submitLeadAction(input: {
  slug: string;
  values: Record<string, string>;
  clickId?: string | null;
  campaignRef?: string | null;
}): Promise<SubmitOutcome> {
  const result = await submitLead(input);
  if (!result.ok) return result;
  const leadId = result.leadId;
  if (leadId) after(() => reportLeadToMeta(leadId).then(() => undefined));
  // The owner hears about it now, not when they next open MAIRO. After the
  // answer has gone back, so the person filling it in never waits on it.
  if (leadId) after(() => alertNewLead(leadId).then(() => undefined).catch((error) => console.error("New-lead alert failed:", error instanceof Error ? error.name : "unknown")));
  return { ok: true, thankYou: result.thankYou };
}

/** Rewrites a form's questions. Owner of the organization only. */
export async function saveLeadFormAction(
  leadFormId: string,
  patch: { headline?: string; description?: string; thankYou?: string }
): Promise<{ error?: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const form = await db.leadForm.findFirst({
    where: { id: leadFormId, organizationId },
    select: { id: true },
  });
  if (!form) return { error: "Not found." };

  const clean = (value: string | undefined, max: number) =>
    value === undefined ? undefined : value.trim().slice(0, max);

  const headline = clean(patch.headline, 120);
  const description = clean(patch.description, 400);
  const thankYou = clean(patch.thankYou, 400);

  if (headline !== undefined && headline.length === 0) {
    return { error: "The headline is the first thing people read — it can't be empty." };
  }

  await db.leadForm.update({
    where: { id: leadFormId },
    data: { headline, description, thankYou },
  });

  revalidatePath("/dashboard/leads");
  return {};
}

/**
 * Writes this business's form, on request.
 *
 * Separate from the campaign path so somebody can look at the questions before
 * committing to a campaign — but still a deliberate act, because the result is
 * a public page carrying their business's name.
 */
export async function writeLeadFormAction(): Promise<{ error?: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const form = await ensureLeadForm(organizationId);
  if (!form) return { error: "MAIRO couldn't write your form just now." };

  revalidatePath("/dashboard/leads");
  return {};
}

/**
 * Replaces a form's questions with the ones somebody built.
 *
 * Every rule is enforced here rather than in the browser, because the browser
 * is where a form can be posted from a console and because the two rules that
 * matter most protect the business from itself: a form with no email or phone
 * collects enquiries nobody can answer, and a form with nothing required
 * collects empty ones. Both look like they are working.
 */
export async function saveLeadFieldsAction(
  leadFormId: string,
  fields: LeadField[]
): Promise<{ error?: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const form = await db.leadForm.findFirst({
    where: { id: leadFormId, organizationId },
    select: { id: true },
  });
  if (!form) return { error: "Not found." };

  const checked = validateFields(fields);
  if (!checked.ok) return { error: checked.error };

  await db.leadForm.update({
    where: { id: leadFormId },
    data: { fieldsJson: JSON.stringify(checked.fields) },
  });

  revalidatePath("/dashboard/leads");
  return {};
}

/**
 * Starts a form the business will write itself.
 *
 * Seeded with a name and a way to reply rather than left empty: those two are
 * required on any form that works, so beginning with them is a head start
 * rather than a decision made on anybody's behalf.
 */
export async function startOwnLeadFormAction(): Promise<{ error?: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const form = await blankLeadForm(organizationId);
  if (!form) return { error: "MAIRO couldn't start your form just now." };

  revalidatePath("/dashboard/leads");
  return {};
}

/**
 * How recently a manual check counts as "just now".
 *
 * Meta's rate limit is per app, and the same budget pays for every campaign
 * launch — so somebody refreshing the page waiting for a test lead must not be
 * able to spend it. Short enough to be invisible to anyone pressing the button
 * once and reading the answer.
 */
const SYNC_FLOOR_MS = 10_000;

/**
 * Fetches this business's instant-form enquiries from Meta, on request.
 *
 * The nightly sweep exists and is what catches everything; this is for the
 * minute after somebody fills the form in. Waiting until tomorrow to see an
 * enquiry is a poor answer from a product whose job is enquiries, and it makes
 * the native form look broken the one time anybody tests it.
 *
 * Refusals are returned rather than thrown: a thrown error in a server action
 * reaches production as "a server error occurred", which would turn "Meta
 * hasn't approved this yet" into nonsense.
 */
export async function syncLeadsAction(): Promise<{
  added?: number;
  error?: string;
}> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;

  const forms = await db.leadForm.findMany({
    where: { organizationId, metaFormId: { not: null } },
    select: { metaSyncedAt: true },
  });

  // Nothing to ask Meta about. The button is only rendered when a form is on
  // Meta, so this is the race where it was taken off in another tab.
  if (forms.length === 0) {
    return {
      error:
        "This form isn't on Meta, so there's nothing to fetch — enquiries from your own form appear here the moment somebody sends one.",
    };
  }

  const lastSync = forms
    .map((f) => f.metaSyncedAt?.getTime() ?? 0)
    .reduce((a, b) => Math.max(a, b), 0);

  if (lastSync > 0 && Date.now() - lastSync < SYNC_FLOOR_MS) {
    return {
      error:
        "Just checked. Meta can take a minute to hand a new enquiry over — try again shortly.",
    };
  }

  const result = await syncAllMetaLeads({ organizationId });

  // A failure with nothing gained is worth saying out loud, because the reason
  // is usually actionable — a permission still in review, a disconnected
  // account. Partial success is reported as success: the leads are in.
  if (result.error && result.added === 0) return { error: result.error };

  revalidatePath("/dashboard/leads");
  return { added: result.added };
}

/**
 * What became of a lead, in the business's own words: contacted, a good lead,
 * booked, estimate sent, a customer (optionally with what the job was worth),
 * not a fit (optionally why), or spam. Only the organization's own leads; the
 * value is kept only for customers. Choosing "Contacted" is a contact logged
 * now — the only stage that is, because marking a lead good days later says
 * nothing about when somebody rang.
 */
export async function setLeadOutcomeAction(
  leadId: string,
  status: LeadStatus,
  valueDollars?: number | null,
  lostReason?: string | null,
): Promise<{ ok: boolean; error?: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { ok: false, error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { ok: false, error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;
  if (!LEAD_OUTCOMES.some((o) => o.status === status)) return { ok: false, error: "That isn't an outcome MAIRO knows." };

  let valueCents: number | null = null;
  if (status === "WON" && valueDollars !== null && valueDollars !== undefined) {
    if (!Number.isFinite(valueDollars) || valueDollars < 0 || valueDollars > 10_000_000) {
      return { ok: false, error: "Enter what the job was worth in dollars, or leave it empty." };
    }
    valueCents = Math.round(valueDollars * 100);
  }

  const now = new Date();
  // The outcome is on every plan; what the job was worth is advanced tracking.
  // Without it a value already recorded is left exactly as it was.
  const tracking = await planAllows(organizationId, "advanced_tracking");
  if (!tracking && valueCents !== null) return { ok: false, error: TRACKING_REFUSAL };
  const lead = await db.lead.findFirst({ where: { id: leadId, organizationId }, select: { firstContactedAt: true, status: true, valueCents: true } });
  if (!lead) return { ok: false, error: "That enquiry isn't there any more." };
  if (!tracking) valueCents = lead.valueCents;
  if (lead.status !== status) await recordLeadEvent({ organizationId, leadId, kind: "status", actorUserId: session.user.id ?? null, actorLabel: "You", fromStatus: lead.status, toStatus: status });
  if (lead.valueCents !== valueCents && (valueCents !== null || lead.valueCents !== null)) await recordLeadEvent({ organizationId, leadId, kind: "value", actorUserId: session.user.id ?? null, actorLabel: "You", field: "valueCents", before: dollars(lead.valueCents), after: dollars(valueCents) });
  await db.lead.update({
    where: { id: leadId },
    data: {
      status,
      valueCents,
      statusChangedAt: now,
      lostReason: status === "LOST" && isLostReason(lostReason) ? lostReason : status === "LOST" ? undefined : null,
      ...(status === "CONTACTED" ? { lastContactedAt: now, ...(lead.firstContactedAt ? {} : { firstContactedAt: now }) } : {}),
    },
  });
  revalidatePath("/dashboard/leads");
  revalidatePath("/dashboard");
  return { ok: true };
}

const dateOrNull = (v: string | null | undefined): Date | null | "bad" => {
  if (v === null || v === undefined || v === "") return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "bad" : d;
};
const centsOrNull = (v: number | null | undefined): number | null | "bad" => {
  if (v === null || v === undefined) return null;
  return Number.isFinite(v) && v >= 0 && v <= 10_000_000 ? Math.round(v * 100) : "bad";
};

/**
 * The rest of a lead's record, as the business keeps it: a contact made (and
 * when), the appointment, the next follow-up, what the job is expected to be
 * worth, what it was worth, why it was lost, and private notes. Only fields
 * that were sent change. Only the organization's own leads.
 */
export async function saveLeadDetailsAction(
  leadId: string,
  patch: {
    contactedAt?: string | null;
    appointmentAt?: string | null;
    nextFollowUpAt?: string | null;
    estimatedValueDollars?: number | null;
    valueDollars?: number | null;
    lostReason?: string | null;
    notes?: string | null;
  },
): Promise<{ ok: boolean; error?: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { ok: false, error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { ok: false, error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;
  if (("estimatedValueDollars" in patch || "valueDollars" in patch) && !(await planAllows(organizationId, "advanced_tracking"))) {
    return { ok: false, error: TRACKING_REFUSAL };
  }
  const lead = await db.lead.findFirst({ where: { id: leadId, organizationId }, select: { firstContactedAt: true, status: true, createdAt: true, appointmentAt: true, nextFollowUpAt: true, estimatedValueCents: true, valueCents: true, lostReason: true, notes: true } });
  if (!lead) return { ok: false, error: "That enquiry isn't there any more." };

  const data: Record<string, unknown> = {};
  if ("contactedAt" in patch) {
    const d = dateOrNull(patch.contactedAt);
    if (d === "bad") return { ok: false, error: "That contact date isn't a date MAIRO can read." };
    if (d) {
      if (d.getTime() > Date.now() + 5 * 60_000) return { ok: false, error: "A contact can't be in the future." };
      if (d < lead.createdAt) return { ok: false, error: "That's before the enquiry came in." };
      data.lastContactedAt = d;
      if (!lead.firstContactedAt || d < lead.firstContactedAt) data.firstContactedAt = d;
      if (lead.status === "NEW") {
        data.status = "CONTACTED";
        data.statusChangedAt = new Date();
      }
    }
  }
  for (const key of ["appointmentAt", "nextFollowUpAt"] as const) {
    if (!(key in patch)) continue;
    const d = dateOrNull(patch[key]);
    if (d === "bad") return { ok: false, error: "That date isn't one MAIRO can read." };
    data[key] = d;
  }
  if ("estimatedValueDollars" in patch) {
    const c = centsOrNull(patch.estimatedValueDollars);
    if (c === "bad") return { ok: false, error: "Enter the expected value in dollars, or leave it empty." };
    data.estimatedValueCents = c;
  }
  if ("valueDollars" in patch) {
    const c = centsOrNull(patch.valueDollars);
    if (c === "bad") return { ok: false, error: "Enter what the job was worth in dollars, or leave it empty." };
    if (c !== null && lead.status !== "WON") return { ok: false, error: "A sale value is for a lead marked as a customer." };
    data.valueCents = c;
  }
  if ("lostReason" in patch) {
    if (patch.lostReason !== null && patch.lostReason !== undefined && !isLostReason(patch.lostReason)) return { ok: false, error: "That isn't a reason MAIRO knows." };
    data.lostReason = patch.lostReason ?? null;
  }
  if ("notes" in patch) data.notes = patch.notes?.trim().slice(0, 4000) || null;

  // The history: what changed, before and after — dates and amounts only; never the notes' text.
  const who = { organizationId, leadId, actorUserId: session.user.id ?? null, actorLabel: "You" } as const;
  const day = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 16).replace("T", " ") : null);
  if (data.status && data.status !== lead.status) await recordLeadEvent({ ...who, kind: "status", fromStatus: lead.status, toStatus: data.status as LeadStatus });
  if ("lastContactedAt" in data) await recordLeadEvent({ ...who, kind: "corrected", field: "lastContactedAt", after: day(data.lastContactedAt as Date) });
  for (const k of ["appointmentAt", "nextFollowUpAt"] as const) if (k in data && day(data[k] as Date | null) !== day(lead[k])) await recordLeadEvent({ ...who, kind: "corrected", field: k, before: day(lead[k]), after: day(data[k] as Date | null) });
  for (const k of ["estimatedValueCents", "valueCents"] as const) if (k in data && data[k] !== lead[k]) await recordLeadEvent({ ...who, kind: "value", field: k, before: dollars(lead[k]), after: dollars(data[k] as number | null) });
  if ("lostReason" in data && data.lostReason !== lead.lostReason) await recordLeadEvent({ ...who, kind: "corrected", field: "lostReason", after: data.lostReason ? lostReasonLabel(String(data.lostReason)) : null });
  if ("notes" in data && data.notes !== lead.notes) await recordLeadEvent({ ...who, kind: "note" });

  await db.lead.update({ where: { id: leadId }, data });
  revalidatePath("/dashboard/leads");
  return { ok: true };
}

/** The business's own names for its lead stages. Empty names fall back to MAIRO's. */
export async function saveLeadStagesAction(labels: Record<string, string>): Promise<{ ok: boolean; error?: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { ok: false, error: denied };
  const session = await auth();
  if (!session?.user?.organizationId) return { ok: false, error: "Not signed in." };
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;
  if (!(await planAllows(organizationId, "advanced_tracking"))) return { ok: false, error: TRACKING_REFUSAL };
  const clean = cleanStageLabels(labels);
  await db.organization.update({ where: { id: organizationId }, data: { leadStagesJson: Object.keys(clean).length ? JSON.stringify(clean) : null } });
  revalidatePath("/dashboard/leads");
  revalidatePath("/dashboard/coach");
  return { ok: true };
}

async function leadScope() {
  const session = await auth();
  if (!session?.user?.organizationId) return null;
  return { organizationId: (await activeOrganizationId()) ?? session.user.organizationId, userId: session.user.id ?? null };
}

/** A lead typed in by the owner. Refused, with which one, if that person is already a lead. */
export async function addLeadAction(input: { name: string; email: string; phone: string; status: string; valueDollars: string; notes: string; receivedOn: string }): Promise<ManualResult> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { ok: false, error: denied };
  const scope = await leadScope();
  if (!scope) return { ok: false, error: "Not signed in." };
  const clip = (v: unknown, n: number) => String(v ?? "").slice(0, n);
  if (String(input.valueDollars ?? "").trim() && !(await planAllows(scope.organizationId, "advanced_tracking"))) return { ok: false, error: TRACKING_REFUSAL };
  const r = await addLeadManually(scope.organizationId, scope.userId, { name: clip(input.name, 120), email: clip(input.email, 200), phone: clip(input.phone, 40), status: clip(input.status, 40), valueDollars: clip(input.valueDollars, 20), notes: clip(input.notes, 2000), receivedOn: clip(input.receivedOn, 30) });
  if (r.ok) {
    revalidatePath("/dashboard/leads");
    revalidatePath("/dashboard");
  }
  return r;
}

/** Re-checks a spreadsheet on the server — what the import would do, before anything is saved. */
export async function previewLeadImportAction(text: string): Promise<ImportPreview | { error: string }> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { error: denied };
  const scope = await leadScope();
  if (!scope) return { error: "Not signed in." };
  if (!(await planAllows(scope.organizationId, "advanced_tracking"))) return { error: TRACKING_REFUSAL };
  if (typeof text !== "string") return { error: "That file couldn't be read." };
  return previewImport(text);
}

/** Imports the spreadsheet the owner previewed, checking every row again here. */
export async function importLeadsAction(text: string, fileName: string): Promise<ImportSummary> {
  // Role check: campaign.edit (lib/members/roles.ts).
  const denied = await deniedFor("campaign.edit");
  if (denied) return { ok: false, error: denied };
  const scope = await leadScope();
  if (!scope) return { ok: false, error: "Not signed in." };
  if (!(await planAllows(scope.organizationId, "advanced_tracking"))) return { ok: false, error: TRACKING_REFUSAL };
  if (typeof text !== "string") return { ok: false, error: "That file couldn't be read." };
  const r = await importLeads(scope.organizationId, scope.userId, text, String(fileName ?? "").replace(/[^\w .()-]/g, "").slice(0, 80));
  if (r.ok) {
    revalidatePath("/dashboard/leads");
    revalidatePath("/dashboard");
  }
  return r;
}
