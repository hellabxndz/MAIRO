// MAIRO evaluation fixtures, LOCAL database only: one simulated business per
// scenario — a paid account, a (stand-in) Meta connection, the Business Brain
// facts it gave, and a campaign draft holding the plan MAIRO prefilled.
//
//   npx tsx scripts/eval/fixtures.ts create <scenario.json> <03-campaign-plan.json>   → prints { email, password, organizationId, draftId }
//   npx tsx scripts/eval/fixtures.ts cleanup

import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { db } from "../../src/lib/db";
import { saveMetaConnection } from "../../src/lib/meta/connection";
import { ownerEconomics } from "./owner-answers";

const PREFIX = "zz-eval-";
const PASSWORD = "eval-only-correct-horse-42";

async function cleanup() {
  await db.user.deleteMany({ where: { email: { startsWith: "mairo-eval-" } } });
  await db.organization.deleteMany({ where: { id: { startsWith: PREFIX } } });
}

async function create(scenarioPath: string, planPath: string) {
  if (/neon\.tech|vercel|amazonaws/.test(process.env.DATABASE_URL ?? "")) throw new Error("Local database only.");
  const s = JSON.parse(readFileSync(scenarioPath, "utf8"));
  const plan = JSON.parse(readFileSync(planPath, "utf8")).finalPlan;
  const id = `${PREFIX}${s.id}`;
  const email = `mairo-eval-${s.id}@example.test`;
  await db.user.deleteMany({ where: { email } });
  await db.organization.deleteMany({ where: { id } });
  const now = Date.now();
  await db.organization.create({
    // The industry the owner picks at sign-up (onboarding and /plan/start both record it).
    data: { id, name: s.businessName, industry: s.industry, website: s.website, phone: s.phone, subscriptionTier: "PRO", subscriptionStatus: "active", hasPaid: true, currentPeriodEnd: new Date(now + 25 * 86_400_000) },
  });
  const user = await db.user.create({ data: { email, name: "Eval Owner", passwordHash: await bcrypt.hash(PASSWORD, 10), role: "CLIENT", organizationId: id } });
  await db.organizationMember.create({ data: { organizationId: id, userId: user.id, role: "OWNER" } });
  await db.onboardingIntake.create({
    data: { organizationId: id, primaryGoal: s.goal, monthlyBudgetCents: s.monthlyBudgetUsd * 100, offering: s.offering, targetAudience: s.customer, customerLocation: s.location.label, economicsJson: JSON.stringify(ownerEconomics(s)) },
  });
  await saveMetaConnection({ organizationId: id, metaAdAccountId: "act_eval", pageId: "eval-page", pageName: s.businessName, accessToken: "eval-token-not-real", tokenExpiresAt: null });
  const draft = await db.campaignDraft.create({
    data: { organizationId: id, createdByUserId: user.id, service: "meta", label: `${s.businessName} (eval)`, step: "review", data: plan },
  });
  console.log(JSON.stringify({ email, password: PASSWORD, organizationId: id, userId: user.id, draftId: draft.id }));
}

const [cmd, a, b] = process.argv.slice(2);
(cmd === "cleanup" ? cleanup() : create(a, b)).then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
