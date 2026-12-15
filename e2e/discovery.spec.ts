import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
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
  expect(sent.join(" ")).not.toMatch(/30\.26715|97\.74306/);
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
  await page.goto("/");
  await page.waitForFunction(() => !!sessionStorage.getItem("arias.itinerary.v1"));
  const cards = page.locator(".tile strong");
  const before = await cards.allTextContents();
  await page.getByRole("button", { name: "Renovar destinos" }).click();
  await expect.poll(() => cards.allTextContents()).not.toEqual(before);
  await expect(page.locator("h1")).toHaveText("Gran San Juan");
});
