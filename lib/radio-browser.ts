import { classify, merge, streamAddress } from "./directory";
import type { Place } from "./geography";
const servers = ["de1.api.radio-browser.info", "all.api.radio-browser.info"];
// Only share concurrent lookups. Next.js controls freshness after completion.
const pending = new Map<string, Promise<unknown[]>>();

function request(path: string) {
  const existing = pending.get(path);
  if (existing) return existing;
  // Bound simultaneous unique lookups per instance, reserving capacity for tuning.
  if (pending.size >= (path.startsWith("byuuid/") ? 96 : 80))
    return Promise.reject(Error("Directory busy"));
  const lookup = fetchStations(path).finally(() => pending.delete(path));
  pending.set(path, lookup);
  return lookup;
}

async function fetchStations(path: string) {
  for (const host of servers) {
    try {
      const response = await fetch("https://" + host + "/json/stations/" + path, {
        headers: { "User-Agent": "RadioArias/0.2 (+https://github.com/matiarias/radio-arias)" },
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 900 },
        redirect: "error",
      });
      if (!response.ok) continue;
      const body: unknown = await response.json();
      if (Array.isArray(body)) return body as unknown[];
    } catch {
      continue;
    }
  }
  throw Error("Directory unavailable");
}
export async function byId(id: string) {
  const rows = await request("byuuid/" + id);
  return classify(rows[0]);
}
export async function streamById(id: string) {
  const [row] = await request("byuuid/" + id);
  const item = classify(row);
  if (!item || item.id.toLowerCase() !== id.toLowerCase()) return null;
  return streamAddress((row as { url_resolved?: unknown }).url_resolved);
}

export async function findStations(q: string, country: string, offset: number, limit: number) {
  const rows = await request(
    "search?" +
      new URLSearchParams({
        name: q,
        ...(country ? { countrycode: country } : {}),
        limit: String(limit),
        offset: String(offset),
        order: "clickcount",
        reverse: "true",
      }),
  );
  return { items: merge(rows.map((r) => classify(r))), more: rows.length === limit };
}
export async function directory(p: Place, regional: boolean, offset: number, limit: number) {
  const base = {
    countrycode: p.code,
    limit: "100",
    offset: String(Math.floor(offset / 300) * 100),
    order: "clickcount",
    reverse: "true",
  };
  const label =
    (
      {
        g3837213: "San Juan",
        g5128581: "New York",
        g3530597: "CDMX",
        g3703443: "Panamá",
      } as Record<string, string>
    )[p.id] ?? p.name;
  const filters: Record<string, string>[] = [
    { geo_lat: String(p.latitude), geo_long: String(p.longitude), geo_distance: "20000" },
    { name: label },
  ];
  if (regional || p.id === "g3837213") {
    filters.push({ state: p.region, stateExact: "true" });
  }
  const pages = await Promise.allSettled(
    filters.map((f) => request("search?" + new URLSearchParams({ ...base, ...f }))),
  );
  const rows = pages.flatMap((page) => (page.status === "fulfilled" ? page.value : []));
  const failed = pages.filter((page) => page.status === "rejected").length;
  if (failed === pages.length) throw Error("Directory unavailable");
  const items = merge(
    rows.map((row) => classify(row, p) ?? (regional ? classify(row, p, true) : null)),
  );
  const start = offset % 300;
  const next =
    start + limit < items.length
      ? offset + limit
      : pages.some((r) => r.status === "fulfilled" && r.value.length === 100)
        ? offset - start + 300
        : null;
  return { items: items.slice(start, start + limit), partial: failed > 0, next };
}
