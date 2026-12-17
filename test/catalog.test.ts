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
    station: null,
    favorites: [],
  });
});
it("persists real FM selection independently of destination", () => {
  const item = {
    id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1",
    name: "WNYC",
    location: "NY",
    frequency: 93.9,
  };
  const state = { ...restore(cities), ready: true };
  const saved = reducer(reducer(state, { type: "favorite", item }), { type: "tune", item });
  const away = reducer(saved, { type: "visit", id: "pa" });
  const legacy = restore(cities, JSON.stringify({ ...away, light: true }));
  expect(serialize(legacy)).toBe(serialize(away));
  expect(legacy).not.toHaveProperty("light");
  expect(restore(cities, serialize(away))).toMatchObject({
    station: item,
    city: "pa",
    favorites: [item],
  });
  expect(reducer(away, { type: "favorite", item }).favorites).toEqual([]);
});
