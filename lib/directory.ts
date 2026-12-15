import { normalize } from "./catalog";
import type { Place } from "./geography";
export const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export type Listing = {
  id: string;
  name: string;
  country: string;
  region: string;
  frequency: number | null;
  explicit: boolean;
  secure: boolean;
  checked: boolean;
  match: "name" | "nearby" | "region" | "search";
};
export function classify(value: unknown, place?: Place, regional = false): Listing | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const { stationuuid: id, name, countrycode: country } = row;
  if (
    typeof id !== "string" ||
    !uuid.test(id) ||
    typeof name !== "string" ||
    !name.trim() ||
    typeof country !== "string" ||
    !/^[A-Z]{2}$/.test(country) ||
    (place && country !== place.code)
  )
    return null;
  const region = typeof row.state === "string" ? row.state.trim().slice(0, 100) : "";
  const explicit =
    /\bfm\b/i.test(name) ||
    (typeof row.tags === "string" &&
      row.tags.split(",").some((t) => t.trim().toLowerCase() === "fm"));
  const f = name.match(/(?:^|[^\d.,])(8[789]|9\d|10[0-7])[.,](\d)(?!\d)/);
  const frequency = f ? Number(f[1] + "." + f[2]) : null;
  if (!explicit && (!frequency || frequency < 87.5 || /\bam\b/i.test(name))) return null;
  const result: Listing = {
    id,
    name: name.trim().slice(0, 180),
    country,
    region,
    frequency,
    explicit,
    checked: row.lastcheckok === 1,
    secure: typeof row.url_resolved === "string" && row.url_resolved.startsWith("https://"),
    match: "search",
  };
  if (!place) return result;
  const state = normalize(region);
  const regionName = normalize(place.region);
  const same = !!state && (state === regionName || state === normalize(place.name));
  if (regional) return same ? { ...result, match: "region" } : null;
  const label = " " + normalize(name).replace(/[^\p{L}\d]+/gu, " ") + " ";
  const aliases = [
    place.name,
    ...((
      {
        g3837213: ["San Juan", "Chimbas", "Rawson", "Rivadavia", "Santa Lucia"],
        g5128581: ["New York", "NYC"],
        g3703443: ["Panama City"],
        g3530597: ["CDMX", "Mexico City"],
      } as Record<string, string[]>
    )[place.id] ?? []),
  ];
  const named = aliases.some((a) => label.includes(" " + normalize(a) + " "));
  const lat = row.geo_lat,
    lon = row.geo_long;
  const valid =
    typeof lat === "number" &&
    typeof lon === "number" &&
    Math.abs(lat) <= 90 &&
    Math.abs(lon) <= 180;
  const generic =
    (lat === -38.4161 && lon === -63.6167) ||
    (lat === 40.7128 && lon === -74.006) ||
    (lat === 0 && lon === 0);
  const distance =
    valid && !generic
      ? 111.2 *
        Math.hypot(
          lat - place.latitude,
          (lon - place.longitude) * Math.cos((place.latitude * Math.PI) / 180),
        )
      : null;
  if (distance !== null && distance > 21) return null;
  if (named && (!state || same || distance !== null)) return { ...result, match: "name" };
  if (distance !== null && distance <= 20) return { ...result, match: "nearby" };
  return null;
}
export function merge(rows: (Listing | null)[]) {
  const unique = new Map<string, Listing>();
  for (const r of rows) if (r && !unique.has(r.id)) unique.set(r.id, r);
  const score = (r: Listing) =>
    Number(r.match === "name") * 8 +
    Number(r.checked) * 4 +
    Number(r.secure) * 2 +
    Number(r.explicit);
  return [...unique.values()].sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
}
