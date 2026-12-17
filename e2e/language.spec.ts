import { test } from "./fixture-audio";
import { expect } from "@playwright/test";

test("keeps the active radio mounted across language changes and remembers English", async ({
  page,
  silentUrl,
}) => {
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({ json: { items: [], next: null } }),
  );
  await page.addInitScript((fixture) => {
    localStorage.setItem("arias.auto", "false");
    window.Audio = class extends Audio {
      constructor() {
        super();
        this.loop = true;
        document.body.dataset.players = String(Number(document.body.dataset.players ?? 0) + 1);
        Object.defineProperty(this, "src", { set: () => this.setAttribute("src", fixture) });
      }
    };
  }, silentUrl);
  await page.goto("/");
  await expect(page).toHaveURL(/\/es$/);
  await page.getByLabel("Elegir señal en vivo").click();
  await page.getByLabel("Seleccionar FM Activa 90.5").click();
  await page.getByRole("button", { name: "Escuchar", exact: true }).click();
  await expect(page.locator(".live-label")).toHaveText("En vivo");
  const selector = page.locator("header").getByRole("group", { name: "Idioma" });
  await expect(selector.getByRole("button", { name: "Español" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".end button")).toHaveCount(1);
  const english = selector.getByRole("button", { name: "English" });
  await english.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".live-label")).toHaveText("Live");
  await expect(page.locator("body")).toHaveAttribute("data-players", "1");
  await page.getByLabel("Stop radio").click();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  await expect(page.locator("body")).not.toHaveAttribute("data-players", "1");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByRole("searchbox", { name: "City, country or station" })).toBeVisible();
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const group = page.locator("header").getByRole("group", { name: "Language" });
  await expect(group.getByRole("button", { name: "English" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: "My location" })).toBeVisible();
  await group.getByRole("button", { name: "Español" }).click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(selector.getByRole("button", { name: "Español" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: "Escuchar", exact: true })).toBeVisible();
});

test("English dialogs, map filtering, directory details and saved stations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("arias.auto", "false"));
  await page.route("**/api/stations?*", (r) =>
    r.fulfill({
      json: {
        items: [
          {
            name: "Radio del Sur",
            id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1",
            country: "US",
            area: "Zona de Brooklyn, Estados Unidos",
            frequency: 97.9,
            match: "nearby",
            checked: false,
            secure: false,
          },
        ],
        next: null,
        partial: true,
      },
    }),
  );
  await page.route("**/coverage.json", (r) =>
    r.fulfill({
      json: {
        date: "2026-12-15",
        points: [
          {
            id: "g5110302",
            name: "Brooklyn",
            country: "Estados Unidos",
            code: "US",
            region: "New York",
            latitude: 40.65,
            longitude: -73.95,
            timeZone: "America/New_York",
            count: 18,
          },
        ],
      },
    }),
  );
  await page.route("https://tiles.openfreemap.org/**", (r) => r.abort());
  await page.goto("/en");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const dialog = page.getByRole("dialog");
  async function open(trigger: string, title: string) {
    await button(trigger).click();
    await expect(dialog).toHaveAccessibleName(title);
  }
  async function close() {
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dialog).toBeHidden();
  }
  await expect(button("Select Radio del Sur")).toHaveAccessibleDescription(
    "Area around Brooklyn, United States · Possible FM · 97.9 MHz · Unverified · No compatible HTTPS link",
  );
  await expect(page.locator("main .directory")).toContainText("Some results are missing");
  await open("Choose a live station", "Live stations");
  await expect(dialog).toContainText("Choose a station and press Play in Onda.");
  await close();
  await open("Search", "Search");
  await expect(dialog).toContainText("New York, United States");
  await close();
  await open("My location", "My location");
  await expect(dialog).toContainText("Your coordinates stay on this device.");
  await close();
  await open("View all", "Cities");
  await expect(dialog).toContainText("California, United States");
  await close();
  await open("Credits and sources", "Credits");
  await expect(dialog).toContainText("Cover photo credits");
  await close();
  await open("View map", "Map");
  await expect(dialog).toContainText("December 15, 2026");
  await dialog.getByRole("searchbox", { name: "Filter lights" }).fill("United States");
  await expect(dialog).toContainText("Brooklyn");
  await expect(dialog).toContainText("New York, United States");
  await close();
  await button("Favorite Radio del Sur").click();
  await open("Favorites", "Favorites");
  await expect(dialog).toContainText("Area around Brooklyn, United States");
  await close();
  await button("Select Radio del Sur").click();
  await expect(page.locator("footer")).toContainText("Area around Brooklyn, United States");
  await button("Español").click();
  await expect(page.locator("footer")).toContainText("Zona de Brooklyn, Estados Unidos");
});

test("aligns local and regional directory text in both languages on narrow screens", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("arias.auto", "false"));
  await page.route("**/api/stations?*", (r) => r.fulfill({ json: { items: [], next: null } }));
  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  const directory = page.locator("main .directory");
  for (const language of ["en", "es"]) {
    await page.locator('.language-switch [lang="' + language + '"]').click();
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const regional of [false, true]) {
        const action = directory.locator(".directory-heading button");
        await expect(action).toHaveText(
          language === "en"
            ? regional
              ? "Back to local stations"
              : "Expand to the region"
            : regional
              ? "Volver a la zona"
              : "Ampliar a la región",
        );
        const bounds = await directory.evaluate((el) => {
          function textRect(selector: string) {
            const range = document.createRange();
            range.selectNodeContents(el.querySelector(selector)!);
            return range.getBoundingClientRect();
          }
          const title = textRect("h3"),
            button = textRect("button"),
            description = textRect("small");
          return {
            edges: [title.left, button.left, description.left],
            stacked: title.bottom <= button.top && button.bottom <= description.top,
          };
        });
        expect(bounds.stacked).toBe(true);
        expect(Math.max(...bounds.edges) - Math.min(...bounds.edges)).toBeLessThanOrEqual(1);
        await action.click();
      }
    }
  }
});
