import { test, expect } from "@playwright/test";
import axe from "axe-core";
import { guides } from "../lib/guides";
declare global {
  interface Window {
    axe: typeof axe;
  }
}
test("static city pages, headers and redirects", async ({ request }) => {
  const linked = new Set<string>();
  for (const guide of guides) {
    for (const lang of ["es", "en"] as const) {
      const response = await request.get("/" + lang + "/radio/" + guide.slug);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
      expect(response.headers()["x-content-type-options"]).toBe("nosniff");
      const html = await response.text();
      expect(html).toContain(guide[lang]);
      expect(html).not.toContain("atlas-guides");
      const links = Array.from(
        html.matchAll(/<a [^>]*href="([^"]+)"/g),
        (match) => match[1],
      ).filter((path) => path.startsWith("/" + lang + "/radio/"));
      expect(links.length).toBeGreaterThan(0);
      expect(links).not.toContain("/" + lang + "/radio/" + guide.slug);
      for (const href of links) linked.add(href);
      expect(html).toContain('name="description"');
    }
  }
  expect(linked).toEqual(
    new Set(guides.flatMap((g) => ["/es/radio/" + g.slug, "/en/radio/" + g.slug])),
  );
  expect((await request.get("/es/radio/unknown")).status()).toBe(404);
  const api = await request.get("/api/stations?city=g3837213&scope=broken");
  expect(api.status()).toBe(400);
  expect(api.headers()["x-robots-tag"]).toContain("noindex");
});
for (const lang of ["es", "en"] as const)
  test("accessible direct destination in " + lang, async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 30.26715, longitude: -97.74306 });
    await page.addInitScript(() => localStorage.setItem("arias.location", "g3837213"));
    await page.route("**/api/stations?*", (route) =>
      route.fulfill({ json: { items: [], next: null } }),
    );
    await page.route("https://*.wikimedia.org/**", (route) => route.abort());
    await page.goto("/" + lang + "/radio/new-york");
    await expect(page.locator("h1")).toHaveText(lang === "es" ? "Nueva York" : "New York City");
    await expect(page.locator(".destinations")).toHaveCount(0);
    await page.locator(".language-switch [lang=" + (lang === "es" ? "en" : "es") + "]").click();
    await expect(page).toHaveURL(
      new RegExp("/" + (lang === "es" ? "en" : "es") + "/radio/new-york$"),
    );
    await expect(page).toHaveTitle(/Nueva York|New York City/);
    await expect(page.locator("h1")).toHaveText(lang === "es" ? "New York City" : "Nueva York");
    await page.evaluate(axe.source);
    const violations = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        })
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    );
    expect(violations).toEqual([]);
  });
