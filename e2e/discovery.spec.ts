import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.route("https://*.wikimedia.org/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>',
    }),
  );
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({ json: { items: [], next: null } }),
  );
});
test("localizes with permission without sending coordinates", async ({ page, context }) => {
  await context.setGeolocation({ latitude: 30.26715, longitude: -97.74306 });
  await context.grantPermissions(["geolocation"]);
  const sent: string[] = [];
  page.on("request", (r) => sent.push(r.url() + (r.postData() ?? "")));
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Austin", { timeout: 15000 });
  expect(sent.join(" ")).not.toMatch(/30.26715|97.74306/);
  await expect(page.locator(".hero")).toContainText("01 / 10");
  await page.getByRole("button", { name: "Renovar destinos" }).click();
  await page.getByRole("button", { name: "Ciudad siguiente" }).click();
  await expect(page.locator("h1")).not.toHaveText("Austin");
  await page.getByRole("button", { name: "Ciudad anterior" }).click();
  await expect(page.locator("h1")).toHaveText("Austin");
  await page.getByRole("button", { name: "Mi ubicación" }).click();
  const action = page.getByRole("button", { name: "Buscar mi ciudad ahora" });
  await expect(action).toBeVisible();
  const radius = await action.evaluate((button) => getComputedStyle(button).borderRadius);
  const radii = await page
    .locator(".app button:not(.geography *)")
    .evaluateAll((buttons) => buttons.map((button) => getComputedStyle(button).borderRadius));
  expect([...new Set(radii)]).toEqual([radius]);
  await page.getByRole("checkbox").uncheck();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Radio Arias, volver al inicio" }).click();
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Gran San Juan");
  await expect(page.locator("time").first()).toHaveText(/\d\d:\d\d/);
  await expect(page.locator("h1")).toHaveText("Gran San Juan");
});
test("refreshes recommendations without changing the destination", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("arias.auto", "false"));
  const coverage = page.waitForResponse("**/coverage.json");
  await page.goto("/");
  await coverage;
  await expect(page.locator("time").first()).toHaveText(/\d\d:\d\d/);
  const cards = page.locator(".tile strong");
  const before = await cards.allTextContents();
  await page.getByRole("button", { name: "Renovar destinos" }).click();
  await expect.poll(() => cards.allTextContents()).not.toEqual(before);
  await expect(page.locator("h1")).toHaveText("Gran San Juan");
});

test("rotates the city cover on return and keeps it when refreshing suggestions", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("arias.auto", "false"));
  await page.goto("/");
  const image = page.locator(".city-backdrop img");
  await expect(image).toBeVisible();
  const initial = await image.getAttribute("src");
  await page.getByRole("button", { name: "Ciudad siguiente" }).click();
  await page.getByRole("button", { name: "Radio Arias, volver al inicio" }).click();
  await expect(image).toBeVisible();
  await expect(image).not.toHaveAttribute("src", initial!);
  const rotated = await image.getAttribute("src");
  await page.getByRole("button", { name: "Renovar destinos" }).click();
  await expect(image).toHaveAttribute("src", rotated!);
});

test("uses the default background if the remote cover fails", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("arias.auto", "false"));
  await page.route("https://*.wikimedia.org/**", (route) => route.abort());
  const request = page.waitForRequest(
    (item) => item.resourceType() === "image" && item.url().includes("Vista_de_la_ciudad"),
  );
  await page.goto("/");
  expect(new URL((await request).url()).hostname).toMatch(/\.wikimedia\.org$/);
  await expect(page.locator(".city-backdrop img")).toHaveCount(0);
  await expect(page.locator(".city-backdrop .geo-art")).toBeVisible();
});

test("search rotates ten destinations and keeps its scroll while appending results", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.addInitScript(() => localStorage.setItem("arias.auto", "false"));
  await page.route("**/api/search?*", (route) =>
    route.fulfill({ json: { stations: { items: [], more: false } } }),
  );
  let allowNext: () => void = () => {};
  const nextPage = new Promise<void>((resolve) => {
    allowNext = resolve;
  });
  await page.route("**/api/locations?*", async (route) => {
    const offset = Number(new URL(route.request().url()).searchParams.get("offset"));
    if (offset > 0) await nextPage;
    const items = Array.from({ length: 20 }, (_, i) => ({
      id: "g" + (offset + i + 1),
      name: "Destino " + (offset + i + 1),
      code: "AR",
      country: "Argentina",
      region: "San Juan",
      timeZone: "America/Argentina/San_Juan",
      latitude: -31.5,
      longitude: -68.5,
    }));
    await route.fulfill({ json: { items, total: 40 } });
  });
  await page.goto("/");
  const openSearch = page.getByRole("button", { name: "Buscar", exact: true });
  const dialog = page.getByRole("dialog");
  const suggestions = dialog
    .getByRole("region", { name: "Ciudades para explorar" })
    .getByRole("button");
  await openSearch.click();
  await expect(suggestions).toHaveCount(10);
  await expect(dialog.getByText("FM en vivo · Argentina")).toHaveCount(0);
  const previous = await suggestions.allTextContents();
  await page.keyboard.press("Escape");
  await openSearch.click();
  await expect(suggestions).toHaveCount(10);
  expect((await suggestions.allTextContents()).filter((name) => previous.includes(name))).toEqual(
    [],
  );
  await dialog.getByRole("searchbox").fill("Destino");
  const list = dialog.getByRole("region", { name: "Más destinos de América" });
  const next = list.getByRole("button", { name: "Más resultados" });
  await expect(list.locator(".result")).toHaveCount(20);
  await next.scrollIntoViewIfNeeded();
  const before = await dialog.evaluate((element) => element.scrollTop);
  await next.click();
  await expect(list.getByRole("button", { name: "Cargando resultados…" })).toBeVisible();
  await expect(list.locator(".result")).toHaveCount(20);
  allowNext();
  await expect(list.locator(".result")).toHaveCount(40);
  await expect(list.locator(".result").first()).toContainText("Destino 1");
  const after = await dialog.evaluate((element) => element.scrollTop);
  expect(Math.abs(after - before)).toBeLessThanOrEqual(8);
});

test("map rotates ranked destinations even without WebGL", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("arias.auto", "false"));
  await page.route("https://tiles.openfreemap.org/**", (route) => route.abort());
  await page.goto("/");
  const open = page.getByRole("button", { name: "Ver mapa" });
  const highlights = page.getByRole("region", { name: "Destinos destacados" }).getByRole("button");
  await open.click();
  await expect(highlights).toHaveCount(8);
  const previous = await highlights.allTextContents();
  const counts = previous.map((row) => Number(row.match(/(\d+) FM/)?.[1]));
  expect(counts).toEqual([...counts].sort((a, b) => b - a));
  await page.keyboard.press("Escape");
  await open.click();
  await expect(highlights).toHaveCount(8);
  expect((await highlights.allTextContents()).filter((name) => previous.includes(name))).toEqual(
    [],
  );
});
