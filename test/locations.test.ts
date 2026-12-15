import { it, expect } from "vitest";
import { lookup, params, placeById } from "@/lib/locations";
import { featured } from "@/lib/geography";
it("covers featured locations and regional names", () => {
  for (const id of Object.values(featured)) expect(placeById(id)).toBeDefined();
  expect(lookup("texas", "US", 0, 50).items.map((p) => p.name)).toContain("Austin");
  expect(lookup("cordoba", "AR", 0, 1).items[0].name).toBe("Córdoba");
  expect(lookup("sao paulo", "BR", 0, 1).items[0].name).toBe("São Paulo");
  expect(lookup("", "US", 0, 1).total).toBeGreaterThan(20000);
  expect(params("http://localhost?limit=500")).toBeNull();
});
