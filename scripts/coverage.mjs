import fs from "node:fs";
import { fmEvidence } from "../lib/fm.ts";
(async () => {
  const codes = new Set(fs.readdirSync("data/locations").map((s) => s.split(".")[0]));
  const items = new Map();
  if (process.argv.includes("--cached")) {
    for (const row of JSON.parse(fs.readFileSync(".next/dev/points.json"))) items.set(row[0], row);
  } else
    for (let offset = 0; offset < 150000; offset += 3000) {
      const url =
        "https://de1.api.radio-browser.info/json/stations/search?has_geo_info=true&limit=3000&order=stationuuid&offset=" +
        offset;
      const response = await fetch(url, {
        headers: { "User-Agent": "RadioArias/0.3 map metadata" },
        signal: AbortSignal.timeout(45000),
      });
      if (!response.ok) throw Error(response.status);
      const rows = await response.json();
      for (const r of rows)
        if (codes.has(r.countrycode))
          items.set(r.stationuuid, [
            r.stationuuid,
            r.countrycode,
            r.name,
            r.tags,
            r.geo_lat,
            r.geo_long,
            r.state,
          ]);
      console.log(offset, rows.length, items.size);
      if (rows.length < 3000) break;
      await new Promise((r) => setTimeout(r, 750));
    }
  const rows = [...items.values()];
  const repeats = new Map();
  for (const [, , , , x, y] of rows) repeats.set(x + "," + y, (repeats.get(x + "," + y) || 0) + 1);
  const towns = new Map(),
    counts = new Map();
  for (const cc of codes) {
    const places = JSON.parse(fs.readFileSync("data/locations/" + cc + ".json"));
    for (const [, country, name, tags, x, y] of rows) {
      if (
        cc !== country ||
        !fmEvidence(name, tags) ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        repeats.get(x + "," + y) >= 20
      )
        continue;
      const scale = Math.cos((x * Math.PI) / 180);
      let nearest,
        km = 19.9;
      for (const p of places) {
        if (Math.abs(x - p[4]) > 0.18) continue;
        const distance = 111.2 * Math.hypot(x - p[4], (y - p[5]) * scale);
        if (distance < km) {
          nearest = p;
          km = distance;
        }
      }
      if (!nearest) continue;
      const [id, label, , region, latitude, longitude, timeZone] = nearest;
      towns.set(id, {
        id,
        name: label,
        code: cc,
        region,
        latitude,
        longitude,
        timeZone,
        country: new Intl.DisplayNames(["es"], { type: "region" }).of(cc),
      });
      counts.set(id, (counts.get(id) || 0) + 1);
    }
  }
  if (!towns.size) throw Error("No coverage");
  const points = Array.from(towns.values(), (p) => ({ ...p, count: counts.get(p.id) })).sort(
    (a, b) => b.count - a.count,
  );
  console.log(
    points.length,
    points.reduce((s, p) => s + p.count, 0),
    points.filter((p) => p.id === "g3837213"),
  );
  fs.writeFileSync(
    "public/coverage.json",
    JSON.stringify({ date: new Date().toISOString().slice(0, 10), points }) + "\n",
  );
})();
