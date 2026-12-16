import { stations } from "./live";
import type { City } from "./catalog";
import { uuid, type Listing } from "./directory";
export const storageKey = "radio-arias.horizonte.v1";
export type Choice = Pick<Listing, "id" | "name" | "frequency"> & { location: string };
export type Preferences = {
  city: string;
  station: Choice | null;
  favorites: Choice[];
  light: boolean;
};
export function choice(r: Listing, location: string): Choice {
  return { id: r.id, name: r.name, frequency: r.frequency, location };
}
function valid(value: unknown): value is Choice {
  if (!value || typeof value !== "object") return false;
  const v = value as Choice;
  return (
    typeof v.id === "string" &&
    (uuid.test(v.id) ||
      stations.some(
        (item) => item.id === v.id && item.location === v.location && item.name === v.name,
      )) &&
    typeof v.location === "string" &&
    typeof v.name === "string" &&
    (v.frequency === null || Number.isFinite(v.frequency))
  );
}
export function restore(cities: City[], raw?: string | null): Preferences {
  const fallback = { city: cities[0].id, station: null, favorites: [], light: false };
  if (!raw) return fallback;
  try {
    const p = JSON.parse(raw);
    return {
      city: cities.find((c) => c.id === p.city)?.id ?? fallback.city,
      station: valid(p.station) ? p.station : null,
      favorites: Array.isArray(p.favorites) ? p.favorites.filter(valid) : [],
      light: p.light === true,
    };
  } catch {
    return fallback;
  }
}
type State = Preferences & { ready: boolean };
type Action =
  | { type: "restore"; value: Preferences }
  | { type: "visit"; id: string }
  | { type: "tune" | "favorite"; item: Choice }
  | { type: "light" };
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "restore":
      return { ...action.value, ready: true };
    case "visit":
      return { ...state, city: action.id };
    case "tune":
      return { ...state, station: action.item };
    case "favorite":
      return {
        ...state,
        favorites: state.favorites.some((s) => s.id === action.item.id)
          ? state.favorites.filter((s) => s.id !== action.item.id)
          : [...state.favorites, action.item],
      };
    case "light":
      return { ...state, light: !state.light };
  }
}
export function serialize({ city, station, favorites, light }: Preferences) {
  return JSON.stringify({ city, station, favorites, light });
}
