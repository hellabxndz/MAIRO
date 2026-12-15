import { metaGraphRequest } from "@/lib/meta/client";
import { loadMetaConnection } from "@/lib/meta/connection";
import { LEAD_FORMS_SCOPES } from "@/lib/meta/oauth";

// Whether this business can run a campaign on Meta's own instant form right
// now — asked before the choice is offered, so nobody picks the better form
// and only finds out at launch that MAIRO can't create it.
//
// The answer comes from Meta (/me/permissions on the person's token), not from
// what MAIRO asked for at login: a person can untick a permission in the
// dialog, and Meta only grants an unapproved permission to people with a role
// on the app.

export type InstantFormAccess =
  | { state: "ready" }
  | { state: "needs_permission"; missing: string[] }
  | { state: "no_page" }
  | { state: "not_connected" }
  /** Meta couldn't say just now. The choice is offered; launch checks again. */
  | { state: "unknown" };

/** Pure: what the granted permissions mean. Exported for scripts/check-instant-forms.ts. */
export function accessFrom(granted: Set<string> | null, hasPage: boolean): InstantFormAccess {
  if (!hasPage) return { state: "no_page" };
  if (!granted) return { state: "unknown" };
  const missing = LEAD_FORMS_SCOPES.filter((s) => !granted.has(s));
  return missing.length === 0 ? { state: "ready" } : { state: "needs_permission", missing };
}

export async function instantFormAccess(organizationId: string): Promise<InstantFormAccess> {
  const connection = await loadMetaConnection(organizationId);
  if (!connection) return { state: "not_connected" };
  if (!connection.pageId) return { state: "no_page" };
  try {
    const res = await metaGraphRequest<{ data?: { permission: string; status: string }[] }>("/me/permissions", { accessToken: connection.accessToken });
    const granted = new Set((res.data ?? []).filter((p) => p.status === "granted").map((p) => p.permission));
    return accessFrom(granted, true);
  } catch {
    return { state: "unknown" };
  }
}

/** Where "Allow instant forms" goes: Meta's dialog for the extra permissions, then back to `returnTo`. */
export function instantFormConnectUrl(returnTo: string): string {
  return `/api/meta/connect?also=lead_forms&returnTo=${encodeURIComponent(returnTo)}`;
}
