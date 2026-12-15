import type { City } from "./catalog";
export const storageKey = "radio-arias.horizonte.v1";
export type Preferences = { city: string; station: string; favorites: string[]; light: boolean };
export function restore(cities: City[], raw?: string | null): Preferences {
  const fallback = {
    city: cities[0].id,
    station: cities[0].stations[0].id,
    favorites: [],
    light: false,
  };
  if (!raw) return fallback;
  try {
    const p = JSON.parse(raw);
    const known = new Set(cities.flatMap((c) => c.stations.map((s) => s.id)));
    const city = cities.find((c) => c.id === p.city) ?? cities[0];
    return {
      city: city.id,
      station: known.has(p.station) ? p.station : city.stations[0].id,
      favorites: Array.isArray(p.favorites)
        ? Array.from(new Set<string>(p.favorites.filter((id: string) => known.has(id))))
        : [],
      light: p.light === true,
    };
  } catch {
    return fallback;
  }
}
type State = Preferences & { active: boolean; ready: boolean };
type Action =
  | { type: "restore"; value: Preferences }
  | { type: "visit" | "tune" | "favorite"; id: string }
  | { type: "light" };
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "restore":
      return { ...action.value, active: false, ready: true };
    case "visit":
      return { ...state, city: action.id };
    case "tune":
      return { ...state, station: action.id, active: state.station !== action.id || !state.active };
    case "favorite":
      return {
        ...state,
        favorites: state.favorites.includes(action.id)
          ? state.favorites.filter((id) => id !== action.id)
          : [...state.favorites, action.id],
      };
    case "light":
      return { ...state, light: !state.light };
  }
}
export function serialize({ city, station, favorites, light }: Preferences) {
  return JSON.stringify({ city, station, favorites, light });
}
