import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({
      json: {
        items: [
          {
            id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1",
            name: "Light FM",
            frequency: 97.3,
            match: "name",
            explicit: true,
          },
        ],
        next: null,
      },
    }),
  );
  await page.route("**/api/search?*", (route) =>
    route.fulfill({ json: { stations: { items: [], more: false } } }),
  );
  await page.goto("/");
  await expect(page.locator("time").first()).toHaveText(/\d\d:\d\d/);
});
test("explore independently, restore selection and return to station", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(page.locator("h1")).toHaveText("Gran San Juan");
  await button("Seleccionar Light FM").click();
  await button("Favorita Light FM").click();
  await button("Luz ambiente").click();
  const expected = await page.locator(".tile strong").first().innerText();
  await button("Ciudad siguiente").click();
  await expect(page.locator("h1")).toHaveText(expected);
  await expect(page.locator("footer")).toContainText("FM sin emisión habilitada");
  await page.reload();
  await expect(page.locator("h1")).toHaveText(expected);
  await expect(page.locator("footer")).toContainText("Light FM");
  await expect(page.getByText("Radios de muestra")).toHaveCount(0);
  await expect(button("Luz ambiente")).toHaveAttribute("aria-pressed", "true");
  await button("Favoritas").click();
  await expect(page.getByRole("dialog")).toContainText("Light FM");
  await page.keyboard.press("Escape");
  await button("Radio Arias, volver al inicio").click();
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
  await expect(page.locator("main")).toContainText("Puerto Rico");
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
    .last()
    .click();
  await expect(page.locator("h1")).toHaveText("Nueva York");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("manual local sound check stops and remembers only volume", async ({ page }) => {
  const play = page.getByRole("button", { name: "Probar sonido" });
  const volume = page.getByRole("slider", { name: "Volumen de prueba" });
  await volume.fill("15");
  await play.click();
  await expect(page.locator(".sound-check")).toContainText("Estática");
  await page.getByRole("button", { name: "Detener prueba" }).click();
  await expect(play).toBeVisible();
  await page.reload();
  await expect(volume).toHaveValue("15");
  await expect(play).toBeVisible();
});
test("sound check retries once", async ({ page }) => {
  await page.evaluate(() => {
    let calls = 0;
    HTMLMediaElement.prototype.play = () => {
      document.body.dataset.attempts = String(++calls);
      return Promise.reject(new Error("Playback unavailable"));
    };
  });
  await page.getByRole("button", { name: "Probar sonido" }).click();
  await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-attempts", "2");
});
