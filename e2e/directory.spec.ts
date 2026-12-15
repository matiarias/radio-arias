import { test, expect } from "@playwright/test";
test("search the continental index and open a destination outside the sample", async ({ page }) => {
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({
      json: {
        items: [
          { name: "Local 98.1", country: "US", region: "Texas", match: "nearby", frequency: 98.1 },
        ],
        next: null,
      },
    }),
  );
  await page.route("**/api/search?*", (route) =>
    route.fulfill({ json: { stations: { items: [], more: false } } }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.getByRole("searchbox").fill("Austin Texas");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Austin.*Texas/ })
    .first()
    .click();
  await expect(page.locator("h1")).toHaveText("Austin");
  await expect(page.locator("main .directory")).toContainText("Local 98.1");
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Austin");
  await expect(page.locator("footer")).toContainText("Gran San Juan");
});
test("handles an unavailable directory and retry", async ({ page }) => {
  let failed = true;
  await page.route("**/api/stations?*", (route) =>
    failed ? route.fulfill({ status: 503 }) : route.fulfill({ json: { items: [], next: null } }),
  );
  await page.goto("/");
  await expect(page.locator("main .directory")).toContainText("Directorio no disponible");
  failed = false;
  await page.getByRole("button", { name: "Reintentar" }).click();
  await expect(page.locator("main .directory")).toContainText("Sin candidatas");
});
