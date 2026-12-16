import { it, expect } from "vitest";
import { closest, itinerary } from "@/lib/discovery";
import { sampleCatalog } from "@/lib/sample";
it("chooses nearby localities and rejects out-of-area coordinates", () => {
  expect(
    closest(
      [
        ["a", 40.71, -74],
        ["b", -31.54, -68.52],
      ],
      -31.53,
      -68.5,
    ),
  ).toBe("b");
  expect(closest([["a", 40.71, -74]], 0, 0)).toBeUndefined();
});
it("keeps routes stable per seed and rotates without duplicates", () => {
  const { cities } = sampleCatalog();
  const a = itinerary(cities, [], 700);
  expect(a).toEqual(itinerary(cities, [], 700));
  expect(a).not.toEqual(itinerary(cities, [], 900));
  expect(new Set(a.map((c) => c.id)).size).toBe(a.length);
});
