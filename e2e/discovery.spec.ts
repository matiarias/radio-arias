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
