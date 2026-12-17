import { hasGallery } from "./photos";
import type { City } from "./catalog";
import { describe, featured, type CoverageSpot, type Place } from "./geography";
export function asCity(p: Place, cities: City[]): City {
  return (
    cities.find((c) => featured[c.id] === p.id) ?? {
      id: p.id,
      name: p.name,
      country: describe(p),
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timeZone,
    }
  );
}
export type PositionRow = [string, number, number];
export function closest(rows: PositionRow[], lat: number, lon: number) {
  let best = 50,
    id: string | undefined;
  const cos = Math.cos((lat * Math.PI) / 180);
  for (const [key, x, y] of rows) {
    if (Math.abs(x - lat) > 0.46) continue;
    const km = 111.2 * Math.hypot(lat - x, (lon - y) * cos);
    if (km < best) {
      id = key;
      best = km;
    }
  }
  return id;
}
function shuffle<T>(list: T[], seed: number) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function diverse<T extends Place>(places: T[]) {
  const countries = new Set<string>();
  return places.filter((place) => {
    if (countries.has(place.code)) return false;
    countries.add(place.code);
    return true;
  });
}

export function searchSuggestions(points: CoverageSpot[], previous: string[], seed: number) {
  const old = new Set(previous);
  const ordered = shuffle(points, seed);
  const fresh = ordered.filter((place) => !old.has(place.id));
  const mixed = [...new Set([...diverse(fresh), ...fresh, ...ordered])];
  return mixed.slice(0, 10);
}

export function mapHighlights(points: CoverageSpot[], previous: string[], seed: number) {
  const ranked = diverse(points.toSorted((a, b) => b.count - a.count)).slice(0, 24);
  const old = new Set(previous);
  const ordered = shuffle(ranked, seed);
  return [
    ...ordered.filter((place) => !old.has(place.id)),
    ...ordered.filter((place) => old.has(place.id)),
  ]
    .slice(0, 8)
    .sort((a, b) => b.count - a.count);
}

export function itinerary(cities: City[], points: Place[], seed: number) {
  const photos = shuffle(cities.slice(1), seed);
  const used = new Set<string>();
  const editorial = new Set(Object.values(featured));
  const shuffled = shuffle(points, seed);
  const fresh = [
    ...shuffled.filter((p) => hasGallery(p.id)),
    ...shuffled.filter((p) => !hasGallery(p.id)),
  ]
    .filter((p) => {
      if (used.has(p.code) || editorial.has(p.id)) return false;
      used.add(p.code);
      return true;
    })
    .map((p) => asCity(p, cities));
  const result = [cities[0]];
  while (result.length < 10) {
    const next =
      result.length % 2 ? (fresh.shift() ?? photos.shift()) : (photos.shift() ?? fresh.shift());
    if (!next) break;
    result.push(next);
  }
  return result;
}

export function anchorItinerary(route: City[], home: City) {
  const suggestions = route.slice(1).filter((city) => city.id !== home.id);
  if (suggestions.length < 9 && route[0].id !== home.id) suggestions.push(route[0]);
  return [home, ...suggestions];
}
