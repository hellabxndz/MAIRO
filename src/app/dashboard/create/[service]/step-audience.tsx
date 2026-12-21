"use client";

import { useState, useTransition } from "react";
import type { SpecialAdCategory } from "@/generated/prisma/enums";
import { searchPlacesAction } from "@/lib/actions/campaign-actions";
import { AGE_CEILING, AGE_FLOOR, SPECIAL_CATEGORY_MIN_RADIUS, type GeoTarget, type LocationScope } from "@/lib/campaigns/audience";
import { describePlanGeo, LOCATION_SCOPES, locationProblems, planGeo, scopeOf, SERVICE_RADII } from "@/lib/campaigns/locations";
import { PLACEMENT_OPTIONS } from "@/lib/campaigns/placements";
import type { CampaignPlan } from "@/lib/campaigns/plan";
import type { Place, PlaceKind } from "@/lib/meta/places";
import { inputClass } from "@/components/ui";
import { Choice, Note, Question, SubQuestion } from "./wizard-parts";
import { AudienceDescriber } from "./audience-describer";

const CATEGORIES: { value: SpecialAdCategory | null; label: string }[] = [
  { value: null, label: "None of these" },
  { value: "HOUSING", label: "Housing — homes for sale or rent" },
  { value: "EMPLOYMENT", label: "Jobs — hiring or job listings" },
  { value: "FINANCIAL_PRODUCTS_SERVICES", label: "Credit, loans or financial services" },
  { value: "ISSUES_ELECTIONS_POLITICS", label: "Social issues, elections or politics" },
];

/** A business people visit or call, where reaching the whole country wastes the budget. */
export function isLocal(plan: CampaignPlan): boolean {
  return plan.promotes === "SERVICE" || plan.destinationType === "PHONE_CALL";
}

/** What "Let MAIRO find my customers" will do, said before they rely on it. */
export function aiAudienceStrategy(plan: CampaignPlan): string {
  const geo = planGeo(plan);
  const where = geo.geoKey
    ? `people within ${plan.specialAdCategory ? Math.max(SPECIAL_CATEGORY_MIN_RADIUS, geo.geoRadius ?? 10) : geo.geoRadius} miles of ${geo.geoLabel}`
    : geo.places.length
      ? `people in ${describePlanGeo(plan)}`
      : "adults across the US";
  const widen = plan.specialAdCategory
    ? "Because of the special category, Meta keeps to exactly this area and every adult age."
    : "Meta's Advantage+ audience then finds the people within it most likely to respond — it learns from who actually clicks and buys.";
  return `Start with ${where}, 18 and over. ${widen}`;
}

/** Step 3 — who sees the ad. */
export function StepAudience({
  plan,
  update,
  mode,
}: {
  plan: CampaignPlan;
  update: (patch: Partial<CampaignPlan>) => void;
  mode: "simple" | "advanced";
}) {
  const special = plan.specialAdCategory !== null;
  const local = isLocal(plan);

  return (
    <Question title="Who do you want to reach?" sub="You can always review this before anything launches.">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Choice
          selected={plan.audienceMode === "ai"}
          onClick={() => update({ audienceMode: "ai" })}
          label="Let MAIRO find my customers"
          sub="MAIRO suggests an audience from your business, and Meta refines it as results come in"
        />
        <Choice
          selected={plan.audienceMode === "manual"}
          onClick={() => update({ audienceMode: "manual" })}
          label="I want to choose my audience"
          sub="Set the place, ages and who to reach yourself"
        />
      </div>

      <SubQuestion title="Who is your ideal customer?" sub="Describe them in your own words. MAIRO turns it into an audience and the ad's message.">
        <AudienceDescriber plan={plan} update={update} local={local} />
      </SubQuestion>

      <SubQuestion title="Where do you want to advertise?"
        sub={local ? "Your customers come to you or call you, so the ad should stay near you." : undefined}>
        <LocationPicker plan={plan} update={update} />
      </SubQuestion>

      {plan.audienceMode === "ai" ? (
        <SubQuestion title="Based on your business, here's the audience strategy I recommend">
          <Note>{aiAudienceStrategy(plan)}</Note>
        </SubQuestion>
      ) : (
        <SubQuestion title="Your audience">

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-[13px] text-white">How old are they?</p>
              <div className="mt-2 flex items-center gap-2">
                <input type="number" min={AGE_FLOOR} max={AGE_CEILING} value={plan.ageMin} disabled={special}
                  onChange={(e) => update({ ageMin: Number(e.target.value) })} aria-label="Youngest" className={`${inputClass} w-20`} />
                <span className="text-[13px] text-muted">to</span>
                <input type="number" min={AGE_FLOOR} max={AGE_CEILING} value={plan.ageMax} disabled={special}
                  onChange={(e) => update({ ageMax: Number(e.target.value) })} aria-label="Oldest" className={`${inputClass} w-20`} />
                {plan.ageMax >= AGE_CEILING && <span className="text-[12px] text-faint">and over</span>}
              </div>
            </div>
            <div>
              <p className="text-[13px] text-white">Anyone in particular?</p>
              <div className="mt-2 flex gap-2">
                {[{ v: 0, l: "Everyone" }, { v: 2, l: "Women" }, { v: 1, l: "Men" }].map((g) => (
                  <button key={g.v} type="button" disabled={special} aria-pressed={plan.genders === g.v}
                    onClick={() => update({ genders: g.v })}
                    className="rounded-lg border px-3 py-2 text-[13px] transition disabled:opacity-40"
                    style={{
                      borderColor: plan.genders === g.v ? "rgba(238,238,238,0.5)" : "var(--v3-line)",
                      background: plan.genders === g.v ? "rgba(214,214,214,0.08)" : "transparent",
                      color: plan.genders === g.v ? "var(--color-white)" : undefined,
                    }}>
                    {g.l}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {mode === "advanced" && (
            <p className="mt-4 text-[11.5px] text-faint">
              Interests, custom audiences, lookalikes and exclusions are coming in a later update — they&rsquo;re not
              shown until they actually change the campaign.
            </p>
          )}
        </SubQuestion>
      )}

      <SubQuestion
        title="Is this ad about any of these?"
        sub="Meta has stricter rules for these ads. Saying so up front keeps the ad from being rejected."
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          {CATEGORIES.map((c) => (
            <Choice key={c.label} selected={plan.specialAdCategory === c.value} onClick={() => update({ specialAdCategory: c.value })} label={c.label} />
          ))}
        </div>
        {special && plan.specialAdCategory !== "ISSUES_ELECTIONS_POLITICS" && (
          <div className="mt-3">
            <Note>
              Meta doesn&rsquo;t allow these ads to target by age or gender, or within less than {SPECIAL_CATEGORY_MIN_RADIUS} miles,
              so MAIRO shows them to every adult in the area.
            </Note>
          </div>
        )}
        {plan.specialAdCategory === "ISSUES_ELECTIONS_POLITICS" && (
          <div className="mt-3">
            <Note tone="warn">
              Political and social-issue ads need Meta&rsquo;s ad authorization and a &ldquo;Paid for by&rdquo; disclaimer, which
              MAIRO doesn&rsquo;t set up yet — so this campaign can&rsquo;t be built here.
            </Note>
          </div>
        )}
      </SubQuestion>

      {mode === "advanced" && (
        <SubQuestion title="Where should it show?" sub="Meta usually gets more for your money when it can choose.">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Choice selected={!plan.choosingPlacements} onClick={() => update({ choosingPlacements: false })}
              label="Let Meta choose (recommended)" sub="Facebook, Instagram, Stories, Reels — wherever it works best" />
            <Choice selected={plan.choosingPlacements}
              onClick={() => update({ choosingPlacements: true, placements: plan.placements.length ? plan.placements : ["FACEBOOK_FEED", "INSTAGRAM_FEED"] })}
              label="I'll choose" sub="Only the places you tick" />
          </div>
          {plan.choosingPlacements && (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {PLACEMENT_OPTIONS.map((p) => {
                const on = plan.placements.includes(p.value);
                return (
                  <Choice key={p.value} selected={on} label={`${on ? "✓ " : ""}${p.label}`} sub={p.sub}
                    onClick={() => update({ placements: on ? plan.placements.filter((x) => x !== p.value) : [...plan.placements, p.value] })} />
                );
              })}
            </div>
          )}
        </SubQuestion>
      )}
    </Question>
  );
}

/** Where the ad runs: six plain choices, each with only the input it needs. */
export function LocationPicker({ plan, update }: { plan: CampaignPlan; update: (patch: Partial<CampaignPlan>) => void }) {
  const scope = scopeOf(plan);
  const places = plan.places ?? [];
  const problems = locationProblems(plan);
  const setScope = (locationScope: LocationScope) => update({ locationScope });
  const add = (p: GeoTarget) => update({ places: [...places.filter((x) => !(x.kind === p.kind && "key" in x && "key" in p && x.key === p.key)), p] });
  const remove = (i: number) => update({ places: places.filter((_, j) => j !== i) });
  const ofKind = (kind: GeoTarget["kind"]) => places.map((p, i) => ({ p, i })).filter((x) => x.p.kind === kind);
  const radius = plan.geoRadius;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Where to advertise">
        {LOCATION_SCOPES.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={scope === o.value} title={o.sub} onClick={() => setScope(o.value)}
            className="rounded-full border px-3.5 py-2 text-[12.5px] transition"
            style={{
              borderColor: scope === o.value ? "rgba(238,238,238,0.5)" : "var(--v3-line)",
              background: scope === o.value ? "rgba(214,214,214,0.1)" : "transparent",
              color: scope === o.value ? "var(--color-white)" : undefined,
            }}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11.5px] text-faint">{LOCATION_SCOPES.find((o) => o.value === scope)?.sub}</p>

      <div className="mt-4">
        {scope === "local" && (
          <div className="space-y-3">
            {ofKind("point").length > 0 && !plan.geoKey ? (
              <Chips items={ofKind("point").map(({ p, i }) => ({ label: p.kind === "point" ? `${p.label} + ${p.radius} mi` : "", i }))} onRemove={remove} />
            ) : (
              <PlaceSearch kind="city" placeholder="Your town or city" selected={plan.geoKey ? plan.geoLabel : null}
                onPick={(p) => update({ geoKey: p.key, geoLabel: p.label })} onClear={() => update({ geoKey: null, geoLabel: null })} />
            )}
            <RadiusSelect value={radius} onChange={(r) => update({ geoRadius: r, places: places.map((p) => (p.kind === "point" ? { ...p, radius: r } : p)) })} label="How far will you travel, or will customers come from?" />
            {!plan.geoKey && ofKind("point").length === 0 && (
              <UseMyLocation radius={radius} onPin={(p) => update({ places: [...places.filter((x) => x.kind !== "point"), p] })} />
            )}
          </div>
        )}

        {scope === "cities" && (
          <div className="space-y-3">
            <Chips items={ofKind("city").map(({ p, i }) => ({ label: p.kind === "city" ? `${p.label} + ${p.radius} mi` : "", i }))} onRemove={remove} />
            <PlaceSearch kind="city" placeholder="Add a town or city" onPick={(p) => add({ kind: "city", key: p.key, label: p.label, radius })} />
            <RadiusSelect value={radius} onChange={(r) => update({ geoRadius: r, places: places.map((p) => (p.kind === "city" ? { ...p, radius: r } : p)) })} label="Distance around each city" />
          </div>
        )}

        {scope === "zips" && <ZipEntry chosen={ofKind("zip")} onAdd={(list) => update({ places: [...places, ...list] })} onRemove={remove} />}

        {scope === "state" && (
          <div className="space-y-3">
            <Chips items={ofKind("region").map(({ p, i }) => ({ label: p.label, i }))} onRemove={remove} />
            <PlaceSearch kind="region" placeholder="Add a state, e.g. Texas" onPick={(p) => add({ kind: "region", key: p.key, label: p.label })} />
          </div>
        )}

        {scope === "nationwide" && <Note>Your ad can show to people anywhere in the US. Meta finds the ones most likely to respond.</Note>}

        {scope === "custom" && (
          <div className="space-y-3">
            <Chips items={ofKind("point").map(({ p, i }) => ({ label: p.kind === "point" ? `${p.label} + ${p.radius} mi` : "", i }))} onRemove={remove} />
            <RadiusSelect value={radius} onChange={(r) => update({ geoRadius: r, places: places.map((p) => (p.kind === "point" ? { ...p, radius: r } : p)) })} label="Distance around the pin" />
            <UseMyLocation radius={radius} onPin={(p) => update({ places: [...places, p] })} />
            <PinEntry radius={radius} onPin={(p) => update({ places: [...places, p] })} />
          </div>
        )}
      </div>

      {problems.map((p) => (
        <p key={p} className="mt-3 text-[12px] text-amber-200/90">{p}</p>
      ))}
    </div>
  );
}

function Chips({ items, onRemove }: { items: { label: string; i: number }[]; onRemove: (i: number) => void }) {
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((it) => (
        <li key={it.i} className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12.5px] text-white" style={{ borderColor: "rgba(238,238,238,0.4)" }}>
          {it.label}
          <button type="button" aria-label={`Remove ${it.label}`} onClick={() => onRemove(it.i)} className="text-muted hover:text-white">×</button>
        </li>
      ))}
    </ul>
  );
}

function RadiusSelect({ value, onChange, label }: { value: number; onChange: (r: number) => void; label: string }) {
  return (
    <label className="flex flex-wrap items-center gap-2 text-[12.5px] text-muted">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}
        className="rounded-lg border bg-transparent px-2 py-1.5 text-[13px] text-white outline-none" style={{ borderColor: "var(--v3-line)" }}>
        {[...new Set([...SERVICE_RADII, value])].sort((a, b) => a - b).map((r) => (
          <option key={r} value={r} className="bg-neutral-900">{r} miles</option>
        ))}
      </select>
    </label>
  );
}

/** A pin where the owner is now — the browser asks them first; nothing is guessed. */
function UseMyLocation({ radius, onPin }: { radius: number; onPin: (p: GeoTarget) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  function locate() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("This browser can't share a location. Search for your town instead.");
      return;
    }
    setBusy(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false);
        onPin({ kind: "point", latitude: pos.coords.latitude, longitude: pos.coords.longitude, radius, label: "Around where you are now" });
      },
      () => {
        setBusy(false);
        setError("The location wasn't shared. Search for your town instead.");
      },
      { timeout: 10_000 },
    );
  }
  return (
    <div>
      <button type="button" onClick={locate} disabled={busy}
        className="rounded-lg border px-3 py-2 text-[12.5px] text-white/85 transition hover:text-white disabled:opacity-40" style={{ borderColor: "var(--v3-line)" }}>
        {busy ? "Finding you…" : "Use where I am now"}
      </button>
      {error && <p className="mt-2 text-[12px] text-amber-200/90">{error}</p>}
    </div>
  );
}

/** A pin typed as latitude and longitude — for an address MAIRO can't look up. */
function PinEntry({ radius, onPin }: { radius: number; onPin: (p: GeoTarget) => void }) {
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [name, setName] = useState("");
  const la = Number(lat);
  const lo = Number(lng);
  const valid = lat.trim() !== "" && lng.trim() !== "" && Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180;
  return (
    <details className="rounded-lg border px-3 py-2" style={{ borderColor: "var(--v3-line)" }}>
      <summary className="cursor-pointer text-[12.5px] text-muted">Enter a pin by coordinates</summary>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name, e.g. Our warehouse" aria-label="Pin name" className={`${inputClass} w-48`} />
        <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="Latitude" aria-label="Latitude" inputMode="decimal" className={`${inputClass} w-28`} />
        <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="Longitude" aria-label="Longitude" inputMode="decimal" className={`${inputClass} w-28`} />
        <button type="button" disabled={!valid}
          onClick={() => { onPin({ kind: "point", latitude: la, longitude: lo, radius, label: name.trim() || "Your pin" }); setLat(""); setLng(""); setName(""); }}
          className="rounded-lg border px-3 py-2 text-[12.5px] text-white/85 transition hover:text-white disabled:opacity-40" style={{ borderColor: "var(--v3-line)" }}>
          Add pin
        </button>
      </div>
    </details>
  );
}

/** ZIP codes typed or pasted; Meta keys a US ZIP as "US:12345", so no lookup is needed. */
function ZipEntry({ chosen, onAdd, onRemove }: { chosen: { p: GeoTarget; i: number }[]; onAdd: (list: GeoTarget[]) => void; onRemove: (i: number) => void }) {
  const [text, setText] = useState("");
  const have = new Set(chosen.map(({ p }) => p.label));
  const found = [...new Set(text.match(/\b\d{5}\b/g) ?? [])].filter((z) => !have.has(z));
  return (
    <div className="space-y-3">
      <Chips items={chosen.map(({ p, i }) => ({ label: `ZIP ${p.label}`, i }))} onRemove={onRemove} />
      <div className="flex flex-wrap gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. 33101, 33139, 33140" aria-label="ZIP codes" className={`${inputClass} max-w-sm`} />
        <button type="button" disabled={found.length === 0}
          onClick={() => { onAdd(found.map((z) => ({ kind: "zip", key: `US:${z}`, label: z }))); setText(""); }}
          className="rounded-lg border px-3 py-2 text-[13px] text-white/85 transition hover:text-white disabled:opacity-40" style={{ borderColor: "var(--v3-line)" }}>
          Add {found.length > 1 ? `${found.length} ZIP codes` : "ZIP code"}
        </button>
      </div>
    </div>
  );
}

/** A place searched against Meta — it targets by its own id, and there are eleven Austins. */
function PlaceSearch({ kind, placeholder, selected = null, onPick, onClear }: {
  kind: PlaceKind;
  placeholder: string;
  selected?: string | null;
  onPick: (p: Place) => void;
  onClear?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function search() {
    start(async () => {
      setError(null);
      const result = await searchPlacesAction(query, kind);
      if (result.ok) setPlaces(result.places);
      else setError(result.error);
    });
  }

  if (selected) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-lg border px-3 py-2 text-[13px] text-white" style={{ borderColor: "rgba(238,238,238,0.5)" }}>{selected}</span>
        {onClear && (
          <button type="button" onClick={() => { onClear(); setPlaces(null); setQuery(""); }}
            className="text-[12px] text-muted underline underline-offset-4 hover:text-white">
            Change
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); search(); } }}
          placeholder={placeholder} aria-label={placeholder} className={`${inputClass} max-w-xs`} />
        <button type="button" onClick={search} disabled={pending || query.trim().length < 2}
          className="rounded-lg border px-3 py-2 text-[13px] text-white/85 transition hover:text-white disabled:opacity-40" style={{ borderColor: "var(--v3-line)" }}>
          {pending ? "Looking…" : "Find it"}
        </button>
      </div>
      {error && <p className="mt-2 text-[12px] text-amber-200/90">{error}</p>}
      {places && places.length === 0 && <p className="mt-2 text-[12px] text-amber-200/90">Meta doesn&rsquo;t know that one. Try a different spelling or the nearest bigger town.</p>}
      {places && places.length > 0 && (
        <ul className="mt-2 max-w-md overflow-hidden rounded-lg border" style={{ borderColor: "var(--v3-line)" }}>
          {places.map((p) => (
            <li key={p.key}>
              <button type="button" onClick={() => { onPick(p); setPlaces(null); setQuery(""); }}
                className="w-full px-3 py-2 text-left text-[13px] text-white/85 transition hover:bg-white/[0.04] hover:text-white">
                {p.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
