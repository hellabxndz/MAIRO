/* eslint-disable @next/next/no-img-element -- remote blob URLs, see studio-workspace.tsx */
"use client";

import { useActionState, useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { archiveAssetAction, saveAdDetailsAction, startCampaignFromCreativeAction } from "@/lib/actions/creative-studio-actions";
import { AdDetailsFields } from "@/components/creative-studio/ad-details-fields";
import { hasAnyDetails } from "@/lib/creative-studio/ad-details";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui";
import type { LibraryItem } from "@/lib/creative-studio/library";
import { presetInfo } from "@/lib/creative-studio/presets";
import { FORMAT_LABEL } from "@/lib/creative-studio/format-info";

const SOURCE_LABEL: Record<string, string> = {
  PROMPT: "Generated",
  PRODUCT_UPLOAD: "Product transform",
  OWN_UPLOAD: "Your upload",
};

export function LibraryGrid({ items }: { items: LibraryItem[] }) {
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<LibraryItem | null>(null);
  const [error, setError] = useState<{ id: string; text: string } | null>(null);
  const router = useRouter();
  const closeEditor = useCallback(() => setEditing(null), []);

  if (items.length === 0) {
    return (
      <div className="rounded-[var(--radius-panel)] border border-dashed p-10 text-center" style={{ borderColor: "var(--v3-line)" }}>
        <p className="text-[14px] text-white/85">Nothing here yet</p>
        <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-relaxed text-neutral-500">
          Everything you generate or upload is saved here automatically — your library fills in as you create.
        </p>
      </div>
    );
  }

  function archive(id: string) {
    setBusyId(id);
    startTransition(async () => {
      await archiveAssetAction(id);
      setBusyId(null);
    });
  }

  // A new campaign draft with this creative as the ad and its saved words
  // filled in, opened in the campaign builder. Nothing launches from here.
  function startCampaign(id: string) {
    setBusyId(id);
    setError(null);
    startTransition(async () => {
      const r = await startCampaignFromCreativeAction(id);
      if (r.ok) router.push(r.href);
      else {
        setError({ id, text: r.error });
        setBusyId(null);
      }
    });
  }

  return (
    <>
    {editing && <AdDetailsDialog item={editing} onClose={closeEditor} />}
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => {
        const busy = pending && busyId === item.assetId;
        const image = item.latestVersion;
        return (
          <div key={item.assetId} className="group overflow-hidden rounded-xl border" style={{ borderColor: "var(--v3-line)" }}>
            <div className="relative aspect-square bg-field-3">
              {image?.status === "COMPLETE" && image.imageUrl ? (
                <img src={image.imageUrl} alt={image.instruction ?? "Creative"} className="h-full w-full object-cover" />
              ) : image?.status === "FAILED" ? (
                <div className="flex h-full items-center justify-center px-3 text-center text-[11px] text-red-400">
                  Failed
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-[11px] text-neutral-500">Pending…</div>
              )}
              {item.linkedCreativeRequestId && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-live/90 px-2 py-0.5 text-[9px] font-medium text-black">
                  In campaign
                </span>
              )}
            </div>
            <div className="p-2.5">
              <p className="truncate text-[11px] text-neutral-400">
                {SOURCE_LABEL[item.source] ?? item.source}
                {item.preset ? ` · ${presetInfo(item.preset as never).label}` : ""}
              </p>
              <p className="mt-0.5 text-[10px] text-neutral-600">
                {FORMAT_LABEL[item.format as keyof typeof FORMAT_LABEL]?.ratio} · v{image?.version ?? 1}
                {item.versionCount > 1 ? ` (${item.versionCount})` : ""}
              </p>
              <div className="mt-2 flex items-center gap-2.5">
                {image?.imageUrl && (
                  <a href={image.imageUrl} download className="text-[10.5px] text-neutral-400 hover:text-white">
                    Download
                  </a>
                )}
                {image?.status === "COMPLETE" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => startCampaign(item.assetId)}
                    className="text-[10.5px] text-white/90 hover:text-white disabled:opacity-50"
                  >
                    {busy ? "Opening…" : "Use in campaign"}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => archive(item.assetId)}
                  className="ml-auto text-[10.5px] text-neutral-600 hover:text-red-400 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
              {item.source === "OWN_UPLOAD" && (
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  data-edit-details={item.assetId}
                  className="mt-2 flex min-h-8 w-full items-center justify-between rounded-lg border px-2 text-left text-[10.5px] text-neutral-300 hover:text-white"
                  style={{ borderColor: "var(--v3-line)" }}
                >
                  <span>{hasAnyDetails(item.details) ? "Edit ad details" : "Add ad details"}</span>
                  {hasAnyDetails(item.details) && <span className="text-live" aria-label="Details saved">●</span>}
                </button>
              )}
              {error?.id === item.assetId && <p className="mt-1.5 text-[10.5px] leading-snug text-red-400">{error.text}</p>}
            </div>
          </div>
        );
      })}
    </div>
    </>
  );
}

/**
 * Editing the details saved with an uploaded ad. A sheet from the bottom on
 * phones, a centred panel on wider screens; closes on Escape, on the
 * backdrop, or once saved.
 */
function AdDetailsDialog({ item, onClose }: { item: LibraryItem; onClose: () => void }) {
  const [state, action, saving] = useActionState(saveAdDetailsAction.bind(null, item.assetId), undefined);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state?.ok) onClose();
  }, [state, onClose]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("textarea, input, select")?.focus();
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const image = item.latestVersion?.imageUrl;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-6" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ad-details-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border bg-[rgb(var(--mairo-bg-rgb))] p-5 sm:max-w-lg sm:rounded-2xl"
        style={{ borderColor: "var(--v3-line)" }}
      >
        <div className="mb-4 flex items-center gap-3">
          {image && <img src={image} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />}
          <div className="min-w-0">
            <h2 id="ad-details-title" className="text-[15px] font-medium text-white">Ad details</h2>
            <p className="text-[11.5px] text-neutral-500">Optional. Used to fill in a campaign started from this ad.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="ml-auto flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 hover:text-white">
            ✕
          </button>
        </div>
        <form action={action} className="space-y-5">
          <AdDetailsFields idPrefix={`lib-${item.assetId}`} initial={item.details} />
          {state?.error && <p role="alert" className="text-[12.5px] text-red-400">{state.error}</p>}
          <div className="sticky bottom-0 -mx-5 -mb-5 flex gap-3 border-t bg-[rgb(var(--mairo-bg-rgb))] px-5 py-4" style={{ borderColor: "var(--v3-line)" }}>
            <button type="button" onClick={onClose} className={secondaryButtonClass}>Cancel</button>
            <button type="submit" disabled={saving} className={`${primaryButtonClass} flex-1`}>{saving ? "Saving…" : "Save details"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
