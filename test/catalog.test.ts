import { expect, it } from "vitest";
import { sampleCatalog } from "@/lib/sample";
import { search, neighbors } from "@/lib/catalog";
import { restore, reducer, serialize } from "@/lib/preferences";
const { cities } = sampleCatalog();
it("matches accents, unique destinations, station names and frequencies", () => {
  expect(search(cities, "san juan").map((r) => r.city.country)).toEqual([
    "Argentina",
    "Puerto Rico",
  ]);
  expect(search(cities, "medellin")[0].city.country).toBe("Colombia");
  expect(search(cities, "FM 97.3").map((r) => r.station?.name)).toContain("Light FM");
  expect(search(cities, "Tampa WUSF")[0].station?.frequency).toBe(89.7);
  expect(search(cities, "zzz")).toEqual([]);
});
it("cycles through any size catalog", () => {
  const subset = cities.slice(0, 3);
  expect(neighbors(subset, subset[0], -1)).toBe(subset[2]);
  expect(neighbors(subset, subset[2], 1)).toBe(subset[0]);
});
it("ignores damaged and obsolete data", () => {
  expect(restore(cities, "{")).toEqual(restore(cities));
  expect(restore(cities, '{"city":"ny","favorites":[null,"old"],"station":"gone"}')).toMatchObject({
    city: "ny",
    station: cities[2].stations[0].id,
    favorites: [],
  });
});
it("keeps tuning independent and never restores playing state", () => {
  const initial = { ...restore(cities), ready: true, active: false };
  const tuned = reducer(initial, { type: "tune", id: initial.station });
  const away = reducer(tuned, { type: "visit", id: "pa" });
  expect(away).toMatchObject({ active: true, station: initial.station, city: "pa" });
  expect(reducer(away, { type: "restore", value: restore(cities, serialize(away)) })).toEqual({
    ...away,
    active: false,
  });
});
