import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { normalize } from "./catalog";
import type { Place } from "./geography";
type Row = [string, string, string, string, number, number, string, number, string, number];
const root = join(process.cwd(), "data", "locations");
const names = new Intl.DisplayNames(["es"], { type: "region" });
const english = new Intl.DisplayNames(["en"], { type: "region" });
const entries = new Map<
  string,
  {
    place: Place;
    label: string;
    name: string;
    priority: number;
    population: number;
    aliases: string[];
  }
>();
function index() {
  if (entries.size) return entries;
  for (const file of readdirSync(root).filter((f) => /^[A-Z]{2}\.json$/.test(f))) {
    const rows: Row[] = JSON.parse(readFileSync(join(root, file), "utf8"));
    const code = file.slice(0, 2),
      country = names.of(code) ?? code;
    const countryKeys = normalize(
      [country, english.of(code), code, code === "US" ? "USA EEUU EE.UU." : ""].join(" "),
    );
    for (const [
      id,
      name,
      ,
      region,
      latitude,
      longitude,
      timeZone,
      population,
      alt,
      priority,
    ] of rows) {
      const aliases = normalize(alt).split("|");
      entries.set(id, {
        place: { id, name, code, region, country, latitude, longitude, timeZone },
        name: normalize(name),
        label: normalize([name, region, alt].join(" ")) + " " + countryKeys,
        priority,
        population,
        aliases,
      });
    }
  }
  return entries;
}
export function placeById(id: string) {
  return index().get(id)?.place;
}
export function lookup(q: string, country: string, offset: number, limit: number) {
  const query = normalize(q),
    words = query.split(/\s+/);
  const hits = [];
  for (const row of index().values()) {
    if (country && row.place.code !== country) continue;
    if (!words.every((w) => row.label.includes(w))) continue;
    const rank = query
      ? row.name === query
        ? 5
        : row.aliases.includes(query)
          ? 4
          : row.name.startsWith(query)
            ? 3
            : row.name.includes(query)
              ? 2
              : 0
      : 0;
    hits.push({
      row,
      rank:
        query &&
        [row.place.region, row.place.country].some((s) => normalize(s) === query) &&
        row.population > 50000
          ? 6
          : rank,
    });
  }
  hits.sort(
    (a, b) =>
      b.rank - a.rank || b.row.priority - a.row.priority || b.row.population - a.row.population,
  );
  return { items: hits.slice(offset, offset + limit).map((h) => h.row.place), total: hits.length };
}
export function params(url: string) {
  const p = new URL(url).searchParams,
    q = (p.get("q") ?? "").trim(),
    country = (p.get("country") ?? "").toUpperCase(),
    offset = Number(p.get("offset") ?? 0),
    limit = Number(p.get("limit") ?? 20);
  if (
    q.length > 80 ||
    ["q", "country", "offset", "limit", "city", "scope", "id"].some(
      (key) => p.getAll(key).length > 1,
    ) ||
    ["offset", "limit"].some((key) => p.has(key) && !/^\d{1,6}$/.test(p.get(key)!)) ||
    (country && !/^[A-Z]{2}$/.test(country)) ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset > 200000 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50
  )
    return null;
  return { q, country, offset, limit };
}

export function coordinates() {
  return Array.from(index().values(), ({ place }) => [place.id, place.latitude, place.longitude]);
}
