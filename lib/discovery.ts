import type { City } from "./catalog";
import { describe, featured, type Place } from "./geography";
export function asCity(p: Place, cities: City[]): City {
  return (
    cities.find((c) => featured[c.id] === p.id) ?? {
      id: p.id,
      name: p.name,
      country: describe(p),
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timeZone,
      image: { src: "", author: "", license: "", url: "" },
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
export function itinerary(cities: City[], points: Place[], seed: number) {
  function shuffle<T>(list: T[]) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((seed / 4294967296) * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  const photos = shuffle(cities.slice(1));
  const used = new Set<string>();
  const fresh = shuffle(points)
    .filter((p) => {
      if (used.has(p.code) || Object.values(featured).includes(p.id)) return false;
      used.add(p.code);
      return true;
    })
    .map((p) => asCity(p, cities));
  const result = [cities[0]];
  for (let i = 0; i < 3; i++) {
    result.push(...photos.splice(0, 2));
    const next = fresh.shift() ?? photos.shift();
    if (next) result.push(next);
  }
  return result;
}
