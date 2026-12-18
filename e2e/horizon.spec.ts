import { test, useSilentRadio } from "./fixture-audio";
import { expect } from "@playwright/test";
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
test("explore independently, restore selection and return to station", async ({
  page,
  silentUrl,
}) => {
  await useSilentRadio(page, silentUrl);
  await page.reload();
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(page.locator("h1")).toHaveText("Gran San Juan");
  await button("Escuchar emisora Light FM").click();
  await button("Favorita Light FM").click();
  await button("Privacidad").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("En este dispositivo");
  await page.keyboard.press("Escape");
  await expect(button("Privacidad")).toBeFocused();
  const expected = await page.locator(".tile strong").first().innerText();
  await button("Ciudad siguiente").click();
  await expect(page.locator("h1")).toHaveText(expected);
  await expect(button("Detener radio")).toBeVisible();
  await page.reload();
  await expect(page.locator("h1")).toHaveText(expected);
  await expect(page.locator("footer")).toContainText("Light FM");
  await expect(page.getByText("Radios de muestra")).toHaveCount(0);
  await expect(button("Luz ambiente")).toHaveCount(0);
  await button("Homenaje").hover();
  await expect(button("Homenaje")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await button("Homenaje").click();
  await expect(page.getByRole("dialog")).toContainText("Lo llevo todos los días en mi corazón.");
  await expect(page.locator(".studio-strip output")).toHaveText("01 / 10");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".studio-strip output")).toHaveText("10 / 10");
  await button("Ver foto completa").click();
  const fullPhoto = page.getByRole("dialog", { name: "Ver foto completa" });
  await expect(fullPhoto.locator("img")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(fullPhoto.getByRole("button", { name: "Cerrar" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button("Ver foto completa")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button("Homenaje")).toBeFocused();
  await button("Favoritas").click();
  await expect(page.getByRole("dialog")).toContainText("Light FM");
  await page.keyboard.press("Escape");
  await button("Radio Atlas, volver al inicio").click();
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
  await page.getByRole("searchbox", { name: "Filtrar luces" }).fill("Nueva York");
  await page
    .locator(".city-list")
    .getByRole("button", { name: /Nueva York/ })
    .last()
    .click();
  await expect(page.locator("h1")).toHaveText("Nueva York");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("long station details fit the dock and retain their full text", async ({ page }) => {
  const name = "FM del Valle y la Cordillera para todas las localidades de Gran San Juan";
  const location = "Gran San Juan y localidades cercanas de la provincia de San Juan";
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(
    ({ name, location }) => {
      localStorage.setItem("arias.auto", "false");
      localStorage.setItem(
        "radio-arias.horizonte.v1",
        JSON.stringify({
          station: { id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1", name, location, frequency: 97.3 },
        }),
      );
    },
    { name, location },
  );
  await page.reload();
  const origin = page.locator("footer").getByRole("button", { name: name + " " + location });
  await expect(origin).toBeVisible();
  await expect(origin).toHaveAttribute("title", name + " · " + location);
  for (const label of await origin.locator("b, small").all()) {
    await expect(label).toHaveCSS("text-overflow", "ellipsis");
    expect(await label.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("Onda persists volume without audio", async ({ page }) => {
  const level = page.getByRole("slider", { name: "Volumen de radio" });
  await level.fill("55");
  await page.addInitScript(() => {
    function sample() {
      const slider = document.querySelector<HTMLInputElement>('.mixer input[type="range"]');
      if (slider && getComputedStyle(slider).visibility === "visible") {
        slider.dataset.firstVisibleValue = slider.value;
        return;
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await page.reload();
  await expect(level).toHaveValue("55");
  await expect(level).toHaveAttribute("data-first-visible-value", "55");
});
test("Onda retries once", async ({ page }) => {
  await page.getByRole("button", { name: "Elegir señal en vivo" }).click();

  await page.evaluate(() => {
    Object.defineProperty(HTMLMediaElement.prototype, "src", { set: () => {} });
    let calls = 0;
    HTMLMediaElement.prototype.play = () => {
      document.body.dataset.attempts = String(++calls);
      return Promise.reject(new Error("Playback unavailable"));
    };
  });
  await page.getByRole("button", { name: "Escuchar emisora FM Activa 90.5" }).click();
  const retry = page.getByRole("button", { name: "Reintentar" });
  const status = page.locator("footer").getByRole("status");
  await expect(retry).toBeVisible();
  await expect(status).toHaveText("Sin señal");
  const [statusBox, retryBox] = await Promise.all([status.boundingBox(), retry.boundingBox()]);
  expect(statusBox!.y + statusBox!.height).toBeLessThan(retryBox!.y);
  const centers = await page
    .locator("footer :is(.origin, .transport > button, .mixer)")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const { top, height } = element.getBoundingClientRect();
        return top + height / 2;
      }),
    );
  expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);
  await expect(page.locator("body")).toHaveAttribute("data-attempts", "2");
});

test("volume endpoints and local directory navigation", async ({ page }) => {
  const volume = page.getByRole("slider", { name: "Volumen de radio" });
  const box = await volume.boundingBox();
  if (!box) throw new Error("Missing volume");
  for (const [x, value] of [
    [box.width - 1, "100"],
    [1, "0"],
  ] as const) {
    await volume.click({ position: { x, y: box.height / 2 } });
    await expect(volume).toHaveValue(value);
  }
  await volume.press("End");
  await expect(volume).toHaveValue("100");
  await volume.press("Home");
  await expect(volume).toHaveValue("0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Ver radios", exact: true }).click();
  await expect(page.locator("#stations")).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test("dock cycles local choices and keeps mute separate from volume", async ({ page }) => {
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({
      json: {
        items: ["Norte", "Sur"].map((name, i) => ({
          id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc" + i,
          name,
          frequency: 90 + i,
          match: "name",
          explicit: true,
        })),
        next: null,
      },
    }),
  );
  await page.reload();
  const dock = page.locator("footer");
  await expect(page.getByRole("button", { name: "Escuchar emisora Norte" })).toBeVisible();
  const next = dock.getByRole("button", { name: "Emisora siguiente" });
  await next.focus();
  await next.press("Enter");
  await expect(dock).toContainText("Norte");
  await expect(next).toBeFocused();
  await next.press("Enter");
  await expect(dock).toContainText("Sur");
  await dock.getByRole("button", { name: "Emisora anterior" }).click();
  await expect(dock).toContainText("Norte");
  await dock.getByRole("button", { name: "Favorita del reproductor" }).click();
  await expect(page.getByRole("button", { name: "Favorita Norte" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const mute = dock.getByRole("button", { name: "Silenciar" });
  await dock.getByRole("slider").fill("67");
  await mute.click();
  await expect(mute).toHaveAttribute("aria-pressed", "true");
  await mute.click();
  await expect(dock.getByRole("slider")).toHaveValue("67");
});

test("a fixed FM releases audio when switching to a catalog FM", async ({ page, silentUrl }) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await page.addInitScript((fixture: string) => {
    const Base = window.Audio;
    window.Audio = class extends Base {
      constructor() {
        super();
        Object.defineProperty(this, "src", {
          set: (url: string) => {
            document.body.dataset.audioSource = url;
            this.setAttribute("src", fixture);
          },
        });
        this.addEventListener("emptied", () => {
          document.body.dataset.disconnected = "true";
        });
      }
    };
  }, silentUrl);
  await page.reload();
  await btn("Elegir señal en vivo").click();
  await btn("Escuchar emisora FM Activa 90.5").click();
  await btn("Favorita del reproductor").click();
  await btn("Silenciar").click();
  await expect(btn("Detener radio")).toBeVisible();
  await expect(page.locator("footer")).toContainText("En vivo");
  await expect(page.locator("body")).toHaveAttribute(
    "data-audio-source",
    "https://emisoras.fmbrother.com/8204/;/",
  );
  await btn("Escuchar emisora Light FM").click();
  await expect(page.locator("body")).toHaveAttribute("data-disconnected", "true");
  await expect(btn("Silenciar")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("footer")).toContainText("Light FM");
  await page.reload();
  await expect(btn("Escuchar")).toBeVisible();
  await btn("Favoritas").click();
  await btn("Escuchar emisora FM Activa 90.5").click();
  await expect(btn("Favorita del reproductor")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("body")).toHaveAttribute("data-audio-source", /8204/);
});

test("one click starts the fixed FM from the picker", async ({ page, silentUrl }) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await page.addInitScript((fixture: string) => {
    const NativeAudio = window.Audio;
    window.Audio = class extends NativeAudio {
      constructor() {
        super();
        Object.defineProperty(this, "src", {
          set: (value: string) => {
            document.body.dataset.stationSource = value;
            this.setAttribute("src", fixture);
          },
        });
      }
    };
  }, silentUrl);
  await page.goto("/");
  await btn("Elegir señal en vivo").click();
  await btn("Escuchar emisora FM Activa 90.5").click();
  await expect(page.locator("footer .meter")).toBeVisible();
  await expect(btn("Detener radio")).toBeVisible();
  await expect(page.locator("footer")).toContainText("En vivo");
  await expect(page.locator("body")).toHaveAttribute(
    "data-station-source",
    "https://emisoras.fmbrother.com/8204/;/",
  );
  await btn("Detener radio").click();
  await expect(btn("Escuchar")).toBeVisible();
});

test("Onda keeps its signal picker when no FM is selected", async ({ page }) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await page.evaluate(() => {
    window.Audio = class extends Audio {
      constructor() {
        super();
        document.body.dataset.audioCreated = "true";
      }
    };
  });
  await expect(page.locator(".directory a")).toHaveCount(0);
  await expect(page.locator("footer .meter")).toBeVisible();
  await btn("Elegir señal en vivo").click();
  await expect(page.getByRole("dialog")).toContainText("Tocá una emisora para escucharla.");
  await expect(page.locator("body")).not.toHaveAttribute("data-audio-created", "true");
  await page.keyboard.press("Escape");
  await expect(btn("Elegir señal en vivo")).toBeVisible();
  expect((await page.request.get("/sound-check")).status()).toBe(404);
});

test("restored San Juan FM plays in Onda and disconnects on stop", async ({ page, silentUrl }) => {
  await page.addInitScript((fixture) => {
    const NativeAudio = window.Audio;
    window.Audio = class extends NativeAudio {
      constructor() {
        super();
        Object.defineProperty(this, "src", {
          set: (url: string) => {
            document.body.dataset.stationSource = url;
            this.setAttribute("src", fixture);
          },
        });
        this.addEventListener("emptied", () => {
          document.body.dataset.disconnected = "true";
        });
      }
    };
  }, silentUrl);
  await page.reload();
  await page.getByRole("button", { name: "Escuchar emisora Light FM" }).click();
  await expect(page.locator(".live-label")).toHaveText("En vivo");
  await page.reload();
  const dock = page.locator("footer");
  await expect(dock).toContainText("Light FM");
  await expect(page.locator("body")).not.toHaveAttribute("data-station-source", /.+/);
  await dock.getByRole("button", { name: "Escuchar" }).click();
  await expect(dock).toContainText("En vivo");
  await expect(page.locator("body")).toHaveAttribute(
    "data-station-source",
    "/api/stations/f34ae431-42cd-4ef1-8a24-f4eca8a70cc1/stream",
  );
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await dock.getByRole("button", { name: "Detener radio" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-disconnected", "true");
  await expect(dock.getByRole("button", { name: "Escuchar" })).toBeVisible();
});

test("one tap starts Onda and both arrows keep playing until explicitly stopped", async ({
  page,
  silentUrl,
}) => {
  await useSilentRadio(page, silentUrl);
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({
      json: {
        items: ["Norte", "Sur"].map((name, i) => ({
          name,
          id: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc" + i,
          frequency: 90 + i,
          match: "name",
          explicit: true,
        })),
        next: null,
      },
    }),
  );
  await page.reload();
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const status = page.locator(".live-label");
  await btn("Escuchar emisora Norte").click();
  await expect(status).toHaveText("En vivo");
  for (const [action, name] of [
    ["Emisora siguiente", "Sur"],
    ["Emisora anterior", "Norte"],
  ]) {
    await btn(action).click();
    await expect(page.locator("footer .origin b")).toHaveText(name);
    await expect(status).toHaveText("En vivo");
    await expect(btn("Detener radio")).toBeVisible();
  }
  await btn("Detener radio").click();
  await btn("Emisora siguiente").click();
  await expect(page.locator("footer .origin b")).toHaveText("Sur");
  await expect(status).toBeEmpty();
  await expect(btn("Escuchar")).toBeVisible();
});
