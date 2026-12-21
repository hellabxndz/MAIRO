// Every new enquiry from the ads reaches the owner straight away: an email to
// the owners and admins and — when they agreed to texts — a text with the
// name, the number and what they want. Said once per lead; the first is the
// "first enquiry" notice; spam, stale leads and floods are not texted.
// Nothing is sent: email goes to a capturing transport, texts to a stub.
//
//   npm run check:lead-alerts        (local database)

import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { withEmailTransport } from "../src/lib/email/send";
import { submitLead } from "../src/lib/leads/forms";
import { alertNewLead, leadAlertText, TEXTS_PER_HOUR } from "../src/lib/leads/alert";
import type { LeadField } from "../src/lib/leads/fields";

const TAG = `leadalert-${Date.now()}`;
const ORG = `${TAG}-org`;
const SLUG = `${TAG}-form`;

// Stand-ins for the providers: nothing leaves this process.
process.env.RESEND_API_KEY = "re_test_not_real";
process.env.EMAIL_FROM = "MAIRO <alerts@example.test>";
process.env.TWILIO_ACCOUNT_SID = "AC_test_not_real";
process.env.TWILIO_AUTH_TOKEN = "test_not_real";
process.env.TWILIO_FROM_NUMBER = "+15005550006";
const texts: { to: string; body: string }[] = [];
const emails: { to: string; subject: string; text: string }[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  if (url.includes("api.twilio.com")) {
    const p = new URLSearchParams(String(init?.body ?? ""));
    texts.push({ to: p.get("To") ?? "", body: p.get("Body") ?? "" });
    return new Response(JSON.stringify({ sid: "SM_test" }), { status: 201, headers: { "content-type": "application/json" } });
  }
  return realFetch(input, init);
}) as typeof fetch;
const capture = <T,>(fn: () => Promise<T>) =>
  withEmailTransport(async (body) => {
    emails.push({ to: String((body.to as string[])[0]), subject: String(body.subject), text: String(body.text) });
    return { ok: true, status: 200 };
  }, fn);

const FIELDS: LeadField[] = [
  { key: "name", type: "FULL_NAME", label: "Your name", required: true },
  { key: "phone", type: "PHONE", label: "Phone", required: true },
  { key: "email", type: "EMAIL", label: "Email", required: false },
  { key: "job", type: "SHORT_TEXT", label: "What needs removing", required: false },
  { key: "when", type: "CHOICE", label: "When", required: false, options: ["Today", "This week", "Just looking"] },
];

let passed = 0;
async function check(name: string, fn: () => Promise<void> | void) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}

async function main() {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");

  await check("the alert says who, how to reach them and what they want — the text in one line", () => {
    const t = leadAlertText(FIELDS, { name: "Sam Rivera", phone: "+13055550199", job: "A couch and a fridge", when: "Today" }, { first: false, campaignName: "Junk removal — Enquiries", instantForm: false });
    assert.equal(t.title, "New enquiry from Sam Rivera");
    assert.match(t.body, /Phone: \+13055550199/);
    assert.match(t.body, /What needs removing: A couch and a fridge/);
    assert.match(t.body, /from “Junk removal — Enquiries”/);
    assert.equal(t.sms, "MAIRO: New enquiry from Sam, +13055550199 — A couch and a fridge. Details under Leads in MAIRO.");
    const first = leadAlertText(FIELDS, { name: "Sam Rivera", phone: "+13055550199" }, { first: true, campaignName: null, instantForm: true });
    assert.equal(first.title, "Your first enquiry from your ads");
    assert.match(first.body, /through your instant form/);
    assert.match(first.body, /Mark what becomes of it/);
    const none = leadAlertText(FIELDS, { job: "Shed" }, { first: false, campaignName: null, instantForm: false });
    assert.match(none.body, /left no phone or email/);
    assert.match(none.sms, /from someone — Shed/);
  });

  const now = new Date();
  try {
    await db.organization.create({ data: { id: ORG, name: "Miami Junk Removal", notifyEmail: true } });
    const owner = await db.user.create({ data: { email: `${TAG}@example.test`, name: "Owner", role: "CLIENT", organizationId: ORG } });
    await db.organizationMember.create({ data: { organizationId: ORG, userId: owner.id, role: "OWNER" } });
    await db.smsPreference.create({ data: { organizationId: ORG, phone: "+13055550100", verifiedAt: now, consentAt: now, consentText: "test consent" } });
    const form = await db.leadForm.create({ data: { organizationId: ORG, slug: SLUG, name: "Enquiries", headline: "Get a quote", description: "Tell us about the job.", thankYou: "Thanks.", fieldsJson: JSON.stringify(FIELDS) } });
    const campaign = await db.mairoCampaign.create({ data: { organizationId: ORG, name: "Junk removal — Enquiries", objective: "LEADS", status: "ACTIVE", totalDailyBudgetCents: 5000, destinationType: "LEAD_FORM" } });

    const submit = async (values: Record<string, string>) => {
      const r = await submitLead({ slug: SLUG, values, campaignRef: campaign.id });
      assert.ok(r.ok && r.leadId, JSON.stringify(r));
      return r.ok ? r.leadId! : "";
    };

    let firstId = "";
    await check("the first enquiry is the 'first enquiry' notice — emailed and texted at once", async () => {
      firstId = await submit({ name: "Sam Rivera", phone: "(305) 555-0199", job: "A couch and a fridge", when: "Today" });
      const r = await capture(() => alertNewLead(firstId));
      assert.deepEqual(r, { alerted: true });
      const n = await db.notification.findFirstOrThrow({ where: { organizationId: ORG, dedupeKey: "first-result" } });
      assert.equal(n.title, "Your first enquiry from your ads");
      assert.equal(emails.length, 1);
      assert.equal(emails[0].to, `${TAG}@example.test`);
      assert.match(emails[0].text, /Phone: \(305\) 555-0199/, "the number as they typed it");
      assert.equal(texts.length, 1);
      assert.equal(texts[0].to, "+13055550100");
      assert.match(texts[0].body, /New enquiry from Sam, \(305\) 555-0199 — A couch and a fridge/);
      assert.match(texts[0].body, /Reply STOP/);
    });

    await check("every later enquiry is its own alert, and none is said twice", async () => {
      const id = await submit({ name: "Ana Diaz", phone: "305 555 0142", job: "Garage cleanout" });
      assert.deepEqual(await capture(() => alertNewLead(id)), { alerted: true });
      assert.deepEqual(await capture(() => alertNewLead(id)), { alerted: false, reason: "already told" });
      assert.deepEqual(await capture(() => alertNewLead(firstId)), { alerted: false, reason: "already told" });
      assert.ok(await db.notification.findFirst({ where: { organizationId: ORG, dedupeKey: `lead:${id}`, title: "New enquiry from Ana Diaz" } }));
      assert.equal(texts.length, 2);
    });

    await check("spam and leads MAIRO only learned about days later aren't announced", async () => {
      const spam = await submit({ name: "Bot", phone: "+15550000000" });
      await db.lead.update({ where: { id: spam }, data: { status: "SPAM" } });
      assert.equal((await capture(() => alertNewLead(spam))).alerted, false);
      const old = await submit({ name: "Old Lead", phone: "+13055550111" });
      await db.lead.update({ where: { id: old }, data: { createdAt: new Date(now.getTime() - 3 * 86_400_000) } });
      assert.deepEqual(await capture(() => alertNewLead(old)), { alerted: false, reason: "too old to announce" });
    });

    await check(`a flood stops texting after ${TEXTS_PER_HOUR} an hour — every one is still emailed and listed`, async () => {
      const before = { texts: texts.length, emails: emails.length };
      for (let i = 0; i < TEXTS_PER_HOUR + 3; i++) {
        const id = await submit({ name: `Flood ${i}`, phone: `+1305555${String(1000 + i)}` });
        await capture(() => alertNewLead(id));
      }
      const sent = texts.length - before.texts;
      assert.ok(sent <= TEXTS_PER_HOUR - 2, `texts this hour stay under the cap (sent ${sent})`);
      assert.equal(emails.length - before.emails, TEXTS_PER_HOUR + 3);
    });

    await check("an owner who switched texts off gets the email only", async () => {
      await db.notification.deleteMany({ where: { organizationId: ORG, dedupeKey: { startsWith: "lead:" } } });
      await db.smsPreference.update({ where: { organizationId: ORG }, data: { onCampaignLive: false } });
      const before = texts.length;
      const id = await submit({ name: "Quiet Hours", phone: "+13055550177" });
      assert.deepEqual(await capture(() => alertNewLead(id)), { alerted: true });
      assert.equal(texts.length, before);
    });
  } finally {
    await db.user.deleteMany({ where: { email: `${TAG}@example.test` } });
    await db.organization.deleteMany({ where: { id: ORG } });
    globalThis.fetch = realFetch;
  }
  console.log(`\nLead alerts: ${passed} checks passed. Nothing was sent: email and texts were captured.`);
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
