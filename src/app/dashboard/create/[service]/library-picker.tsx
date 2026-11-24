/* eslint-disable @next/next/no-img-element -- remote blob URLs, see studio-workspace.tsx */
"use client";

import { useEffect, useState, useTransition } from "react";
import { attachCreativeToCampaignAction, pickableCreativesAction, type PickableCreative } from "@/lib/actions/creative-studio-actions";
import type { PublicAdDetails } from "@/lib/creative-studio/ad-details";

const SOURCE: Record<string, string> = { OWN_UPLOAD: "Your upload", PROMPT: "Made with AI", PRODUCT_UPLOAD: "Product photo" };

// "From my Creative Library": a creative already saved in the Studio, chosen
// as this campaign's ad. Choosing attaches it the way the Studio's own "Use
// in Campaign" does, and hands back its saved words (never the private notes).
export function LibraryPicker({ onPicked }: { onPicked: (assetId: string, imageUrl: string, details?: PublicAdDetails) => void }) {
  const [items, setItems] = useState<PickableCreative[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    let live = true;
    pickableCreativesAction()
      .then((r) => live && (r.ok ? setItems(r.items) : setError(r.error)))
      .catch(() => live && setError("Couldn't load your Creative Library. Try again."));
    return () => {
      live = false;
    };
  }, []);

  function pick(item: PickableCreative) {
    setBusy(item.assetId);
    setError(null);
    start(async () => {
      const r = await attachCreativeToCampaignAction(item.assetId);
      if (r?.error) {
        setError(r.error);
        setBusy(null);
      } else onPicked(item.assetId, item.imageUrl, r?.details);
    });
  }

  if (error && !items) return <p className="text-[13px] text-amber-200/90">{error}</p>;
  if (!items) return <p className="text-[13px] text-muted">Loading your Creative Library…</p>;
  if (items.length === 0) {
    return (
      <p className="text-[13px] leading-relaxed text-muted">
        Nothing in your Creative Library yet. Upload a finished ad in Creative Studio and it shows up here.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {items.map((item) => (
          <li key={item.assetId}>
            <button
              type="button"
              data-library-pick={item.assetId}
              disabled={pending}
              onClick={() => pick(item)}
              className="block w-full overflow-hidden rounded-xl border text-left transition-colors hover:border-white/25 disabled:opacity-60"
              style={{ borderColor: "var(--v3-line)" }}
            >
              <img src={item.imageUrl} alt="" className="aspect-square w-full bg-field-3 object-cover" />
              <span className="block p-2.5">
                <span className="block truncate text-[12px] text-white/90">{item.headline || SOURCE[item.source] || "Creative"}</span>
                <span className="mt-0.5 block text-[11px] text-faint">
                  {busy === item.assetId ? "Attaching…" : item.hasDetails ? "Saved ad text fills in" : SOURCE[item.source] ?? ""}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="text-[12.5px] text-red-400">{error}</p>}
    </div>
  );
}
