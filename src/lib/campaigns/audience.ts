// Who an ad is shown to, in the three things a business can actually answer.
//
// Ads Manager asks this as a screen of its own: a map, a radius, sliders, a
// dozen interest boxes and a reach estimate that moves as you touch them. Most
// of it is not answerable by somebody who runs a shop, and the part that is —
// where my customers are, roughly how old they are — was the part MAIRO never
// asked at all.
//
// So every campaign MAIRO built targeted the whole United States, every age,
// everyone. That is not a neutral default. For a plumber in Austin it is the
// entire budget spent on people who will never call him, and it looks exactly
// like an ad that simply did not work.
//
// Three questions, in the words a customer would use. Interests are
// deliberately not among them: picking them well needs knowledge of Meta's
// taxonomy, picking them badly narrows an audience until it cannot deliver, and
// Meta's own advice for small budgets is to leave them alone.

/**
 * One place an ad is shown, beyond the single city with a radius that the
 * first three fields of Audience describe. Each kind is a different field in
 * Meta's geo_locations, and a key sent to the wrong one is refused at launch.
 */
export type GeoTarget =
  /** A city from Meta's targeting search, with miles around it (geo_locations.cities). */
  | { kind: "city"; key: string; label: string; radius: number }
  /** A US state (geo_locations.regions). */
  | { kind: "region"; key: string; label: string }
  /** A ZIP code, keyed as Meta returns it, e.g. "US:33101" (geo_locations.zips). */
  | { kind: "zip"; key: string; label: string }
  /** A pin and a radius (geo_locations.custom_locations). */
  | { kind: "point"; latitude: number; longitude: number; radius: number; label: string };

/** How the owner described where their customers are. */
export type LocationScope = "local" | "cities" | "zips" | "state" | "nationwide" | "custom";

/** Meta's own bounds: a city or pin radius in miles. */
export const MAX_RADIUS = 50;
/** Enough for any real business; Meta allows far more, but a list this long is no longer a choice. */
export const MAX_PLACES = 50;

export type Audience = {
  /** Meta's own id for the place, from its targeting search. Null is nationwide. */
  geoKey: string | null;
  /** What that place is called, to say it back to them. */
  geoLabel: string | null;
  /** Miles around it. Meta's own unit for this field. */
  geoRadius: number | null;
  ageMin: number;
  ageMax: number;
  /** 0 everyone, 1 men, 2 women — Meta's numbering, kept rather than translated. */
  genders: number;
  /**
   * Several places, ZIP codes, a state or a pin. Empty means the single city
   * above (or nationwide), which stays where it was so MAIRO's optimizer can
   * keep widening one city's radius the way it always has.
   */
  places?: GeoTarget[];
};

/** Meta will not target under-18s, and 65 is where its top bucket starts. */
export const AGE_FLOOR = 18;
export const AGE_CEILING = 65;

/** The distances Meta accepts around a city, and that a person can picture. */
export const RADIUS_CHOICES = [5, 10, 25, 50] as const;

export const AUDIENCE_DEFAULTS: Audience = {
  geoKey: null,
  geoLabel: null,
  geoRadius: 10,
  ageMin: AGE_FLOOR,
  ageMax: AGE_CEILING,
  genders: 0,
  places: [],
};

/**
 * Brings an answer inside what Meta will accept, rather than letting it be
 * refused at launch.
 *
 * A form can be posted from a console, and an age of 4 or a range the wrong way
 * round is rejected by Meta with a message about a field the customer never saw.
 * Swapping a reversed range is deliberate: somebody who typed 65 and 25 meant
 * 25 to 65, and refusing them over the order is pedantry.
 */
export function normalizeAudience(input: Partial<Audience> & { geoTargetsJson?: string | null }): Audience {
  const min = clampAge(input.ageMin ?? AUDIENCE_DEFAULTS.ageMin);
  const max = clampAge(input.ageMax ?? AUDIENCE_DEFAULTS.ageMax);

  const places = cleanPlaces(input.places ?? parsePlaces(input.geoTargetsJson ?? null));
  // A list of places replaces the single city: Meta takes one geo_locations,
  // and two sources for it would be a campaign showing one place and running in another.
  const geoKey = places.length ? null : input.geoKey?.trim() || null;
  const radius = input.geoRadius ?? AUDIENCE_DEFAULTS.geoRadius;

  return {
    places,
    geoKey,
    // A label with no key is a place Meta cannot target, so it is not kept —
    // showing somebody "Austin, TX" under an ad running nationwide is a lie.
    geoLabel: geoKey ? input.geoLabel?.trim() || null : null,
    // Meaningless without a place, and Meta rejects a radius with no city.
    geoRadius: geoKey ? clampRadius(radius) : null,
    ageMin: Math.min(min, max),
    ageMax: Math.max(min, max),
    genders: input.genders === 1 || input.genders === 2 ? input.genders : 0,
  };
}

/** Places read from storage or a form; anything malformed is dropped rather than sent to Meta. */
export function parsePlaces(raw: string | null | undefined): GeoTarget[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? cleanPlaces(v as GeoTarget[]) : [];
  } catch {
    return [];
  }
}

const ZIP_KEY = /^[A-Z]{2}:[A-Z0-9 -]{3,10}$/;

/** Each place checked against what Meta accepts for its kind, duplicates removed. */
export function cleanPlaces(list: unknown[]): GeoTarget[] {
  const out: GeoTarget[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    const p = raw as Partial<GeoTarget> & Record<string, unknown>;
    if (!p || typeof p !== "object") continue;
    const label = typeof p.label === "string" ? p.label.trim().slice(0, 120) : "";
    let place: GeoTarget | null = null;
    if (p.kind === "city" && typeof p.key === "string" && /^\d{1,15}$/.test(p.key.trim())) {
      place = { kind: "city", key: p.key.trim(), label: label || p.key.trim(), radius: clampRadius(Number(p.radius)) };
    } else if (p.kind === "region" && typeof p.key === "string" && /^\d{1,15}$/.test(p.key.trim())) {
      place = { kind: "region", key: p.key.trim(), label: label || p.key.trim() };
    } else if (p.kind === "zip" && typeof p.key === "string" && ZIP_KEY.test(p.key.trim().toUpperCase())) {
      const key = p.key.trim().toUpperCase();
      place = { kind: "zip", key, label: label || key.split(":")[1] };
    } else if (p.kind === "point") {
      const lat = Number(p.latitude);
      const lng = Number(p.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        place = { kind: "point", latitude: Math.round(lat * 1e5) / 1e5, longitude: Math.round(lng * 1e5) / 1e5, radius: clampRadius(Number(p.radius)), label: label || "A pin you dropped" };
      }
    }
    if (!place) continue;
    const id = place.kind === "point" ? `point:${place.latitude},${place.longitude}` : `${place.kind}:${place.key}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(place);
    if (out.length >= MAX_PLACES) break;
  }
  return out;
}

/** What a campaign row stores for the places: null when there's no list. */
export function placesJson(audience: Audience): string | null {
  return audience.places && audience.places.length ? JSON.stringify(audience.places) : null;
}

/** The audience as the campaign's own columns. */
export function audienceColumns(audience: Audience) {
  return {
    geoKey: audience.geoKey,
    geoLabel: audience.geoLabel,
    geoRadius: audience.geoRadius,
    ageMin: audience.ageMin,
    ageMax: audience.ageMax,
    genders: audience.genders,
    geoTargetsJson: placesJson(audience),
  };
}

function clampAge(value: number): number {
  if (!Number.isFinite(value)) return AUDIENCE_DEFAULTS.ageMin;
  return Math.min(AGE_CEILING, Math.max(AGE_FLOOR, Math.round(value)));
}

function clampRadius(value: number | null): number {
  if (value === null || !Number.isFinite(value)) return 10;
  // Meta's own bounds for a city radius in miles.
  return Math.min(MAX_RADIUS, Math.max(1, Math.round(value)));
}

/**
 * The targeting spec Meta is sent.
 *
 * genders is omitted entirely for "everyone" rather than sent as [1,2]: the two
 * mean the same delivery, but an explicit list tells Meta the advertiser made a
 * choice, and Meta's own guidance is that an unset field lets it optimize.
 */
export function metaTargeting(audience: Audience): Record<string, unknown> {
  // `cities`, not `custom_locations`. They are different fields: a key from
  // Meta's targeting search belongs in cities, while custom_locations takes a
  // latitude and longitude. Meta rejects a key sent to the wrong one, at
  // launch, with a message that names neither.
  const places = audience.places ?? [];
  const geo = places.length
    ? placesGeo(places)
    : audience.geoKey
    ? {
        cities: [
          { key: audience.geoKey, radius: audience.geoRadius ?? 10, distance_unit: "mile" },
        ],
      }
    : { countries: ["US"] };

  return {
    geo_locations: geo,
    age_min: audience.ageMin,
    age_max: audience.ageMax,
    ...(audience.genders === 0 ? {} : { genders: [audience.genders] }),
  };
}

/** A list of places as Meta's geo_locations: each kind in its own field. */
export function placesGeo(places: GeoTarget[]): Record<string, unknown> {
  const cities = places.filter((p): p is Extract<GeoTarget, { kind: "city" }> => p.kind === "city");
  const regions = places.filter((p) => p.kind === "region");
  const zips = places.filter((p) => p.kind === "zip");
  const points = places.filter((p): p is Extract<GeoTarget, { kind: "point" }> => p.kind === "point");
  return {
    ...(cities.length ? { cities: cities.map((c) => ({ key: c.key, radius: c.radius, distance_unit: "mile" })) } : {}),
    ...(regions.length ? { regions: regions.map((r) => ({ key: (r as { key: string }).key })) } : {}),
    ...(zips.length ? { zips: zips.map((z) => ({ key: (z as { key: string }).key })) } : {}),
    ...(points.length
      ? { custom_locations: points.map((p) => ({ latitude: p.latitude, longitude: p.longitude, radius: p.radius, distance_unit: "mile" })) }
      : {}),
  };
}

/** The smallest radius Meta allows around a place for a special-category ad. */
export const SPECIAL_CATEGORY_MIN_RADIUS = 15;

/**
 * The audience brought inside Meta's rules for housing, jobs and credit ads.
 *
 * Meta refuses those ads when they narrow by age or gender, or draw a circle
 * tighter than 15 miles, so the answer is widened rather than refused at launch.
 */
export function restrictForSpecialCategory(audience: Audience): Audience {
  return {
    ...audience,
    ageMin: AGE_FLOOR,
    ageMax: AGE_CEILING,
    genders: 0,
    geoRadius: audience.geoKey
      ? Math.max(SPECIAL_CATEGORY_MIN_RADIUS, audience.geoRadius ?? SPECIAL_CATEGORY_MIN_RADIUS)
      : null,
    // ZIP codes are not allowed for these categories at all, and circles
    // must be at least 15 miles. A ZIP is dropped here as a last line of
    // defence; the review blocks the plan before it gets this far.
    places: (audience.places ?? [])
      .filter((p) => p.kind !== "zip")
      .map((p) => (p.kind === "city" || p.kind === "point" ? { ...p, radius: Math.max(SPECIAL_CATEGORY_MIN_RADIUS, p.radius) } : p)),
  };
}

/** The places in a few words: "Austin + 10 mi, Dallas + 25 mi", "ZIP 33101, 33139", "Texas". */
export function describePlaces(places: GeoTarget[]): string {
  if (places.length === 0) return "everywhere in the US";
  const words = places.map((p) =>
    p.kind === "city" || p.kind === "point" ? `${p.label} + ${p.radius} mi` : p.kind === "zip" ? `ZIP ${p.label}` : p.label,
  );
  return words.length > 4 ? `${words.slice(0, 3).join(", ")} and ${words.length - 3} more` : words.join(", ");
}

/** How the audience reads back on the campaign, in a line. */
export function describeAudience(audience: Audience): string {
  const where = audience.places?.length
    ? describePlaces(audience.places)
    : audience.geoLabel
    ? `${audience.geoLabel} + ${audience.geoRadius ?? 10} miles`
    : "everywhere in the US";
  const who =
    audience.genders === 1 ? "men" : audience.genders === 2 ? "women" : "people";
  const age =
    audience.ageMax >= AGE_CEILING ? `${audience.ageMin}+` : `${audience.ageMin}–${audience.ageMax}`;
  return `${who} aged ${age}, ${where}`;
}
