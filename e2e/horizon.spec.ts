import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({ json: { items: [], next: null } }),
  );
  await page.route("**/api/search?*", (route) =>
    route.fulfill({ json: { stations: { items: [], more: false } } }),
  );
  await page.goto("/");
  await expect(page.locator("time").first()).toHaveText(/\d\d:\d\d/);
});
test("explore independently, restore paused and return to station", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(page.locator("h1")).toHaveText("Gran San Juan");
  await button("Sintonizar Light FM 97.3 FM").click();
  await button("Favorita Light FM").click();
  await button("Luz ambiente").click();
  await button("Ciudad siguiente").click();
  await expect(page.locator("h1")).toHaveText("Ciudad de Panamá");
  await expect(page.locator("footer")).toContainText("Simulando");
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Ciudad de Panamá");
  await expect(page.locator("footer")).toContainText("Light FM");
  await expect(button("Simular reproducción")).toBeVisible();
  await expect(button("Luz ambiente")).toHaveAttribute("aria-pressed", "true");
  await button("Favoritas").click();
  await expect(page.getByRole("dialog")).toContainText("Light FM");
  await page.keyboard.press("Escape");
  await button("Volver a Gran San Juan, Light FM").click();
  await expect(button("Favorita Light FM")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("audio")).toHaveCount(0);
});
test("search by keyboard, disambiguate and recover from no results", async ({ page }) => {
  await page.getByRole("button", { name: "Buscar", exact: true }).press("Enter");
  const input = page.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("zzz");
  await expect(page.getByRole("dialog")).toContainText("Sin coincidencias");
  await input.fill("San Juan");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /San Juan.*Puerto Rico/ })
    .press("Enter");
  await expect(page.locator("h1")).toHaveText("San Juan");
  await expect(page.locator("main")).toContainText("Hot 102");
});
test("mobile, reduced motion, storage disabled and offline map fallback", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await page.route("https://tiles.openfreemap.org/**", (route) => route.abort());
  await page.reload();
  await page.getByRole("button", { name: "Ver mapa" }).click();
  await page
    .locator(".city-list")
    .getByRole("button", { name: /Nueva York/ })
    .click();
  await expect(page.locator("h1")).toHaveText("Nueva York");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
