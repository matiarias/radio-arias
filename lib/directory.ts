import { fmEvidence } from "./fm";
import { normalize } from "./catalog";
import type { Place } from "./geography";
export const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export function streamAddress(address: unknown) {
  if (typeof address !== "string") return null;
  const url = URL.parse(address);
  if (!url || url.protocol !== "https:" || url.username || url.password) return null;
  // URL normalizes numeric IPv4 addresses and encloses IPv6 literals in brackets.
  const host = url.hostname.replace(/\.$/, "");
  if (
    !host.includes(".") ||
    host.startsWith("[") ||
    /^\d+(?:\.\d+){3}$/.test(host) ||
    /\.(?:localhost|local|internal)$/.test(host)
  )
    return null;
  return url.href;
}
export type Listing = {
  id: string;
  name: string;
  country: string;
  region: string;
  frequency: number | null;
  explicit: boolean;
  secure: boolean;
  checked: boolean;
  distance?: number;
  area?: string;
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
  const evidence = fmEvidence(name, row.tags);
  if (!evidence) return null;
  const { explicit, frequency } = evidence;
  const result: Listing = {
    id,
    name: name.trim().slice(0, 180),
    country,
    region,
    frequency,
    explicit,
    checked: row.lastcheckok === 1,

    secure: streamAddress(row.url_resolved) !== null,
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
  if (named && (!state || same || distance !== null))
    return { ...result, match: "name", ...(distance === null ? {} : { distance }) };
  if (distance !== null && distance <= 20)
    return {
      ...result,
      match: "nearby",
      distance,
      area: region
        ? [region, place.country].join(", ")
        : "Zona de " + [place.name, place.country].join(", "),
    };
  return null;
}
const relevance = { name: 2, nearby: 1, region: 0, search: 0 };
function compare(a: Listing, b: Listing) {
  return (
    Number(b.secure) - Number(a.secure) ||
    relevance[b.match] - relevance[a.match] ||
    Number(b.checked) - Number(a.checked) ||
    Number(b.explicit) - Number(a.explicit) ||
    (a.distance ?? Infinity) - (b.distance ?? Infinity) ||
    a.name.localeCompare(b.name)
  );
}

export function merge(rows: (Listing | null)[]) {
  const unique = new Map<string, Listing>();
  for (const row of rows) {
    if (!row) continue;
    const id = row.id.toLowerCase();
    const previous = unique.get(id);
    if (!previous || compare(row, previous) < 0) unique.set(id, row);
  }
  return [...unique.values()].sort(compare);
}
