import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
const dir = ".next/geo/";
mkdirSync(dir, { recursive: true });
const sources = {
  "cities.zip": "https://download.geonames.org/export/dump/cities500.zip",
  "admin.txt": "https://download.geonames.org/export/dump/admin1CodesASCII.txt",
  "ar.json":
    "https://apis.datos.gob.ar/georef/api/localidades?max=5000&campos=id,nombre,provincia,centroide,departamento",
  "us.zip":
    "https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/2025_Gaz_place_national.zip",
};
await Promise.all(
  Object.entries(sources).map(async ([file, url]) => {
    if (process.argv.includes("--cached") && existsSync(dir + file)) return;
    const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
    if (!response.ok) throw Error(url + " " + response.status);
    writeFileSync(dir + file, new Uint8Array(await response.arrayBuffer()));
  }),
);
const unzip = (f) =>
  execFileSync("tar", ["-xOf", dir + f], { maxBuffer: 180e6, encoding: "utf8" })
    .trim()
    .split(/\r?\n/);
const countries =
  "AG AR BS BB BZ BO BR CA CL CO CR CU DM DO EC SV GD GT GY HT HN JM MX NI PA PY PE KN LC VC SR TT US UY VE AI AW BL BM BQ CW FK GF GL GP GS KY MF MQ MS PM PR SX TC VG VI".split(
    " ",
  );
const areas = new Map(
  readFileSync(dir + "admin.txt", "utf8")
    .split("\n")
    .map((line) => line.split("\t").slice(0, 2)),
);
const names = {
  5128581: "Nueva York",
  3530597: "Ciudad de México",
  3703443: "Ciudad de Panamá",
  5368361: "Los Ángeles",
  3837213: "Gran San Juan",
};
const groups = new Map(),
  rows = [];
const norm = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function add(row) {
  const key = row[2] + ":" + norm(row[1]).replace(/ city$/, "");
  const same = groups.get(key) ?? [];
  const duplicate = same.find((p) => Math.hypot(p[4] - row[4], p[5] - row[5]) < 0.09);
  if (duplicate) return;
  same.push(row);
  groups.set(key, same);
  rows.push(row);
}
const states = new Map();
for (const line of unzip("cities.zip")) {
  const r = line.split("\t"),
    cc = r[8],
    id = r[0];
  if (!countries.includes(cc) || r[6] !== "P" || ["PPLH", "PPLQ", "PPLW", "PPLX"].includes(r[7]))
    continue;
  const region = areas.get(cc + "." + r[10]) || "";
  const name = names[id] || r[1];
  const aliases = [
    r[1],
    ...r[3]
      .split(",")
      .filter((a) => /^[A-Za-zÀ-ÿ .'-]{3,40}$/.test(a))
      .slice(0, 4),
  ].filter((a) => norm(a) !== norm(name));
  const row = [
    "g" + id,
    name,
    cc,
    region,
    +r[4],
    +r[5],
    r[17],
    +r[14],
    aliases.join("|"),
    r[7] === "PPLC" ? 2 : r[7] === "PPLA" ? 1 : 0,
  ];
  if (cc === "US") {
    const list = states.get(r[10]) ?? [];
    list.push(row);
    states.set(r[10], list);
  }
  if (
    cc === "AR" &&
    r[10] === "18" &&
    ["Rawson", "Chimbas", "Rivadavia", "Santa Lucía"].includes(name)
  )
    continue;
  if (cc === "AR" && r[1] === "Buenos Aires") row[8] += "|CABA|Ciudad de Buenos Aires";
  add(row);
}
for (const line of unzip("us.zip").slice(1)) {
  const r = line.split("|"),
    list = states.get(r[0]);
  if (!list?.length) continue;
  const name = r[4].replace(
    / (CDP|city|town|village|borough|municipality|unified government|urban county|city and borough)$/i,
    "",
  );
  const lat = +r[11],
    lon = +r[12];
  const nearest = list.reduce((a, b) =>
    (a[4] - lat) ** 2 + (a[5] - lon) ** 2 < (b[4] - lat) ** 2 + (b[5] - lon) ** 2 ? a : b,
  );
  if (r[1] === "3651000") continue;
  add(["u" + r[1], name, "US", nearest[3], lat, lon, nearest[6], 0, "", 0]);
}
const ar = JSON.parse(readFileSync(dir + "ar.json", "utf8"));
if (ar.total !== ar.localidades.length) throw Error("Georef incompleto");
for (const p of ar.localidades.sort((a, b) => a.id.length - b.id.length)) {
  if (
    p.provincia.id === "70" &&
    ["San Juan", "Rawson", "Chimbas", "Rivadavia", "Santa Lucía"].includes(p.nombre)
  )
    continue;
  if (p.provincia.id === "02") continue;
  add([
    "a" + p.id,
    p.nombre,
    "AR",
    p.provincia.nombre,
    p.centroide.lat,
    p.centroide.lon,
    "America/Argentina/Buenos_Aires",
    0,
    p.departamento?.nombre || "",
    0,
  ]);
}
rows.sort((a, b) => b[9] - a[9] || b[7] - a[7] || a[0].localeCompare(b[0]));
const output = "data/locations/";
mkdirSync(output, { recursive: true });
for (const code of countries)
  writeFileSync(output + code + ".json", JSON.stringify(rows.filter((r) => r[2] === code)) + "\n");
console.log(rows.length, "lugares", new Set(rows.map((r) => r[2])).size, "países y territorios");
