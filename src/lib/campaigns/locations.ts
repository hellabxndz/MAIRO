import {
  cleanPlaces,
  describePlaces,
  MAX_RADIUS,
  type GeoTarget,
  type LocationScope,
} from "@/lib/campaigns/audience";

// Where the ad runs, as the owner chose it, turned into what MAIRO stores and
// Meta targets. Six plain choices: my local area, specific cities, ZIP codes,
// a whole state, nationwide, or a pin with a radius. The owner never sees
// geo_locations, keys or distance units.
//
// One rule holds throughout: only the places that belong to the chosen scope
// count. Somebody who picked three cities, then switched to "nationwide",
// gets nationwide, not nationwide with three cities still attached.
//
// Pure, so the wizard, the form, the review and the Budget Advisor read the
// same answer, and scripts/check-campaign-guide.ts pins it.

export type { GeoTarget, LocationScope };

export const LOCATION_SCOPES: { value: LocationScope; label: string; sub: string }[] = [
  { value: "local", label: "My local area", sub: "Around your town, or around where you are now" },
  { value: "cities", label: "Specific cities", sub: "One or more towns, each with a distance around it" },
  { value: "zips", label: "Specific ZIP codes", sub: "Exactly the ZIP codes you serve" },
  { value: "state", label: "An entire state", sub: "Everyone in the state, or several states" },
  { value: "nationwide", label: "Nationwide", sub: "Anywhere in the US — right for shipping or online services" },
  { value: "custom", label: "A custom location", sub: "A pin on the map with the distance you choose" },
];

/** Distances a person can picture, for a city or a pin. */
export const SERVICE_RADII = [5, 10, 15, 25, 50] as const;

type PlanGeoInput = {
  locationScope?: LocationScope | null;
  places?: GeoTarget[];
  geoKey: string | null;
  geoLabel: string | null;
  geoRadius: number;
};

export type PlanGeo = {
  scope: LocationScope;
  /** The one city, when the plan is one city with a radius. */
  geoKey: string | null;
  geoLabel: string | null;
  geoRadius: number | null;
  /** Everything else: several cities, ZIP codes, states or pins. */
  places: GeoTarget[];
};

const KINDS: Record<LocationScope, GeoTarget["kind"][]> = {
  local: ["point"],
  cities: ["city"],
  zips: ["zip"],
  state: ["region"],
  nationwide: [],
  custom: ["point"],
};

/** The scope a plan is in, including drafts saved before the choice existed. */
export function scopeOf(plan: PlanGeoInput): LocationScope {
  if (plan.locationScope) return plan.locationScope;
  return plan.geoKey ? "local" : "nationwide";
}

/** Where the plan runs, as the campaign will store it. */
export function planGeo(plan: PlanGeoInput): PlanGeo {
  const scope = scopeOf(plan);
  const places = cleanPlaces((plan.places ?? []).filter((p) => KINDS[scope].includes(p.kind)));
  if (scope === "nationwide") return { scope, geoKey: null, geoLabel: null, geoRadius: null, places: [] };
  if (scope === "local") {
    // Their town and a radius, which the optimizer can widen later; or a pin
    // from "use where I am now" when they'd rather not search.
    if (plan.geoKey) {
      return { scope, geoKey: plan.geoKey, geoLabel: plan.geoLabel, geoRadius: Math.min(MAX_RADIUS, Math.max(1, plan.geoRadius)), places: [] };
    }
    return { scope, geoKey: null, geoLabel: null, geoRadius: null, places: places.slice(0, 1) };
  }
  if (scope === "cities") {
    // A single city is stored the way "my local area" stores it, so the
    // optimizer's radius changes keep working for the commonest case.
    if (places.length === 1 && places[0].kind === "city") {
      const c = places[0];
      return { scope, geoKey: c.key, geoLabel: c.label, geoRadius: c.radius, places: [] };
    }
  }
  return { scope, geoKey: null, geoLabel: null, geoRadius: null, places };
}

/** True when the plan has somewhere to run: nationwide always does; the others need a place. */
export function hasLocation(plan: PlanGeoInput): boolean {
  const g = planGeo(plan);
  return g.scope === "nationwide" || Boolean(g.geoKey) || g.places.length > 0;
}

/** Where it runs, in words the owner used. */
export function describePlanGeo(plan: PlanGeoInput): string {
  const g = planGeo(plan);
  if (g.scope === "nationwide") return "Anywhere in the US";
  if (g.geoKey) return `Within ${g.geoRadius ?? 10} miles of ${g.geoLabel ?? "your area"}`;
  if (g.places.length === 0) return "Not chosen yet";
  return describePlaces(g.places);
}

/** Where it runs, to go mid-sentence: "across the US", "within 15 miles of Tampa", "in Tampa + 10 mi, …". */
export function geoPhrase(plan: PlanGeoInput): string {
  const g = planGeo(plan);
  if (g.scope === "nationwide") return "across the US";
  if (g.geoKey) return `within ${g.geoRadius ?? 10} miles of ${g.geoLabel ?? "your area"}`;
  if (g.places.length === 0) return "in a place not chosen yet";
  return `in ${describePlaces(g.places)}`;
}

/** Local, regional or national, for sizing a budget and choosing a default. */
export function geoReach(plan: PlanGeoInput): "local" | "regional" | "national" {
  const g = planGeo(plan);
  if (g.scope === "nationwide") return "national";
  if (g.scope === "state" || g.places.length > 3) return "regional";
  return "local";
}

/** The Meta-side problems with a location choice, said before launch rather than by Meta at launch. */
export function locationProblems(plan: PlanGeoInput & { specialAdCategory: string | null }): string[] {
  const g = planGeo(plan);
  const out: string[] = [];
  if (g.scope !== "nationwide" && !g.geoKey && g.places.length === 0) {
    out.push("Choose at least one place, or pick Nationwide.");
  }
  if (plan.specialAdCategory && plan.specialAdCategory !== "ISSUES_ELECTIONS_POLITICS" && g.places.some((p) => p.kind === "zip")) {
    out.push("Meta doesn't allow ZIP code targeting for housing, jobs or credit ads. Choose cities or a state instead.");
  }
  return out;
}
