import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { activeOrganizationId } from "@/lib/active-org";
import { FeedbackFlow } from "./feedback-flow";

export const metadata = { title: "Not happy with your results?" };

/** "I'm not happy with my results" — MAIRO investigates, asks, and proposes a better plan. */
export default async function CampaignFeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.organizationId) redirect("/sign-in");
  const organizationId = (await activeOrganizationId()) ?? session.user.organizationId;
  const { id } = await params;
  const campaign = await db.mairoCampaign.findFirst({ where: { id: id.slice(0, 64), organizationId }, select: { id: true, name: true } });
  if (!campaign) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href={`/dashboard/campaigns/${campaign.id}`} className="text-[12.5px] text-muted hover:text-white">← {campaign.name}</Link>
      <h1 className="mt-4 text-[24px] font-semibold text-white">Not happy with your results?</h1>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">
        Tell MAIRO what&rsquo;s disappointing. It looks at the ad, the audience, the budget, timing, competition, your offer,
        your page and your tracking — and says what the numbers show, and what they don&rsquo;t. Nothing changes without your approval.
      </p>
      <FeedbackFlow campaignId={campaign.id} />
    </div>
  );
}
