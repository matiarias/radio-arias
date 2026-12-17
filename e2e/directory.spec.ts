import { expect } from "@playwright/test";
import { test, useSilentRadio } from "./fixture-audio";
test("search the continental index and open a destination outside the sample", async ({ page }) => {
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({
      json: {
        items: [
          {
            id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1",
            name: "Local 98.1",
            country: "US",
            region: "Texas",
            match: "nearby",
            frequency: 98.1,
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
  await expect(page.locator("footer")).toContainText("Austin");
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
test("light list opens the destination without WebGL", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/**", (route) => route.abort());
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({ json: { items: [], next: null } }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Ver mapa" }).click();
  await page.getByRole("searchbox", { name: "Filtrar luces" }).fill("Gran San Juan");
  await page
    .locator(".city-list")
    .getByRole("button", { name: /Gran San Juan .* FM/ })
    .click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.locator("h1")).toHaveText("Gran San Juan");
});

test("isolates city and region results, cancels late pages and reuses fresh listings", async ({
  page,
  silentUrl,
}) => {
  await useSilentRadio(page, silentUrl);
  await page.addInitScript(() => localStorage.setItem("arias.auto", "false"));
  await page.route("**/api/search?*", (r) =>
    r.fulfill({ json: { stations: { items: [], more: false } } }),
  );
  await page.route("**/api/photos?*", (r) => r.fulfill({ json: { photo: null } }));
  let resolveRegion = () => {};
  const region = new Promise<void>((resolve) => {
    resolveRegion = resolve;
  });
  let sanJuanRequests = 0;
  await page.route("**/api/stations?*", async (r) => {
    const params = new URL(r.request().url()).searchParams;
    const brooklyn = params.get("city") === "g5110302";
    const regional = params.get("scope") === "region";
    if (regional) await region;
    else if (!brooklyn) sanJuanRequests++;
    const item = brooklyn
      ? {
          id: "0ea3de36-41ff-4049-a8e9-24c6e024490e",
          name: "La Mega 97.9",
          country: "US",
          area: "Zona de Brooklyn, Estados Unidos",
          match: "nearby",
          frequency: 97.9,
        }
      : {
          id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1",
          name: regional ? "FM Jáchal" : "Light FM",
          country: "AR",
          match: "name",
          frequency: 97.3,
        };
    await r.fulfill({ json: { items: [item], next: null } });
  });
  await page.goto("/");
  const list = page.locator("main .directory");
  await expect(list).toContainText("Light FM");
  const pending = page.waitForRequest("**/api/stations?*scope=region*");
  await page.getByRole("button", { name: "Ampliar a la región" }).click();
  await pending;
  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox").fill("Brooklyn New York");
  await dialog
    .getByRole("button", { name: /Brooklyn.*New York/ })
    .first()
    .click();
  await expect(list).toContainText("Zona de Brooklyn, Estados Unidos");
  resolveRegion();
  await list.getByRole("button", { name: "Escuchar emisora La Mega 97.9" }).click();
  await expect(page.locator("footer")).toContainText("Zona de Brooklyn, Estados Unidos");
  await expect(list).not.toContainText("FM Jáchal");
  await page.getByRole("button", { name: "Radio Arias, volver al inicio" }).click();
  await expect(list).toContainText("Light FM");
  await expect(list).not.toContainText("La Mega");
  await expect(page.locator("footer")).toContainText("La Mega");
  expect(sanJuanRequests).toBe(1);
});
