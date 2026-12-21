"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { activeOrganizationId } from "@/lib/active-org";
import { deniedFor } from "@/lib/members/authorize";
import { COMPLAINTS, type Complaint, type Investigation } from "@/lib/coach/feedback";
import { investigateCampaign, saveFeedbackAnswers } from "@/lib/coach/feedback-data";

// "I'm not happy with my results": the investigation, and saving the owner's
// answers to the Business Brain. Neither changes a campaign or its spend.

/** The Brain fields a feedback answer may be saved to — the ones lib/coach/feedback.ts asks about. */
const SAVE_TO = new Set(["excludedCustomers", "offers", "usps", "painPoints", "customerPraise", "averageOrderValue", "creativeAssets"]);

async function scope(): Promise<string | null> {
  const session = await auth();
  if (!session?.user?.organizationId) return null;
  return (await activeOrganizationId()) ?? session.user.organizationId;
}

const asComplaint = (v: unknown): Complaint | null => (COMPLAINTS.some((c) => c.value === v) ? (v as Complaint) : null);

export async function investigateCampaignAction(campaignId: string, complaint: string | null): Promise<{ ok: true; investigation: Investigation } | { ok: false; error: string }> {
  const organizationId = await scope();
  if (!organizationId) return { ok: false, error: "Not signed in." };
  try {
    const result = await investigateCampaign(organizationId, String(campaignId).slice(0, 64), asComplaint(complaint));
    return result ? { ok: true, investigation: result } : { ok: false, error: "That campaign wasn't found." };
  } catch (error) {
    console.error("Investigating a campaign failed:", error);
    return { ok: false, error: "MAIRO couldn't finish looking into it just now. Try again in a minute." };
  }
}

export async function saveFeedbackAction(input: {
  campaignId: string;
  complaint: string | null;
  answers: { saveTo: string; answer: string }[];
}): Promise<{ ok: true; saved: string[] } | { ok: false; error: string }> {
  const denied = await deniedFor("business.edit");
  if (denied) return { ok: false, error: denied };
  const organizationId = await scope();
  if (!organizationId) return { ok: false, error: "Not signed in." };
  const campaign = await db.mairoCampaign.findFirst({ where: { id: String(input?.campaignId ?? "").slice(0, 64), organizationId }, select: { name: true } });
  if (!campaign) return { ok: false, error: "That campaign wasn't found." };
  const answers = (Array.isArray(input?.answers) ? input.answers : [])
    .filter((a) => a && SAVE_TO.has(String(a.saveTo)) && typeof a.answer === "string" && a.answer.trim())
    .map((a) => ({ saveTo: String(a.saveTo), answer: a.answer.slice(0, 300) }));
  const { saved } = await saveFeedbackAnswers(organizationId, campaign.name, asComplaint(input?.complaint), answers);
  revalidatePath("/dashboard/brain");
  return { ok: true, saved };
}
