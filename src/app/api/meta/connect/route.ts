import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { auth } from "@/lib/auth";
import { buildMetaAuthUrl, INSTAGRAM_POSTS_SCOPE, LEAD_FORMS_SCOPES } from "@/lib/meta/oauth";
import { activeOrganizationId } from "@/lib/active-org";
import { RETURN_COOKIE, safeReturnTo } from "@/lib/meta/return-to";

const STATE_COOKIE = "myro_meta_oauth_state";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.organizationId) {
    return NextResponse.redirect(new URL("/sign-in", req.nextUrl.origin));
  }

  const organizationId =
    (await activeOrganizationId()) ?? session.user.organizationId;

  const nonce = randomBytes(16).toString("hex");
  const state = `${organizationId}.${nonce}`;

  const cookieStore = await cookies();
  cookieStore.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 10,
    path: "/",
  });

  // Somewhere to come back to afterwards, like the campaign being planned.
  const returnTo = safeReturnTo(req.nextUrl.searchParams.get("returnTo"));
  if (returnTo) {
    cookieStore.set(RETURN_COOKIE, returnTo, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 10,
      path: "/",
    });
  } else {
    cookieStore.delete(RETURN_COOKIE);
  }

  try {
    // ?rerequest=1: connecting again after switching a permission off.
    // ?also=instagram_posts: also allow MAIRO to read the business's Instagram
    // posts, to run one as an ad (see INSTAGRAM_POSTS_SCOPE) — asked again even
    // if it was declined before. MAIRO no longer asks to post to Instagram or a
    // Facebook Page (the old ?also=instagram / ?also=page_posts is ignored).
    // ?also=lead_forms: also allow MAIRO to create Meta instant forms on the
    // business's Page and read their leads (see LEAD_FORMS_SCOPES).
    const also = req.nextUrl.searchParams.get("also");
    const instagramPosts = also === "instagram_posts";
    const leadForms = also === "lead_forms";
    const authUrl = buildMetaAuthUrl(state, {
      rerequest: instagramPosts || leadForms || req.nextUrl.searchParams.get("rerequest") === "1",
      origin: req.nextUrl.origin,
      extraScopes: instagramPosts ? [INSTAGRAM_POSTS_SCOPE] : leadForms ? LEAD_FORMS_SCOPES : [],
    });
    return NextResponse.redirect(authUrl);
  } catch (error) {
    // Usually a missing setting on this deployment. The business goes back
    // to the step it was on, told plainly; the setting is in the details.
    const message = error instanceof Error ? error.message : "Failed to start Meta connect";
    console.error("Meta connect couldn't start:", message);
    const url = new URL(returnTo ?? "/dashboard/meta", req.nextUrl.origin);
    url.searchParams.set("metaError", "setup");
    url.searchParams.set("metaDetail", message.slice(0, 600));
    if (!returnTo) url.searchParams.set("error", "MAIRO's connection to Meta isn't working right now. This is a problem on MAIRO's side, not something you did — try again later.");
    return NextResponse.redirect(url);
  }
}
