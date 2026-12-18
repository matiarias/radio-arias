import { describe, expect, it, vi } from "vitest";
import { guides, pageInfo } from "@/lib/guides";
import { sampleCatalog } from "@/lib/sample";
import { siteOrigin } from "@/lib/site";
import { params } from "@/lib/locations";
describe("public indexing", () => {
  it("rejects noncanonical origins", () => {
    expect(siteOrigin(undefined)).toBeNull();
    for (const url of [
      "http://demo.test",
      "https://demo.test/extra",
      "https://user@demo.test",
      "https://localhost",
    ])
      expect(() => siteOrigin(url)).toThrow();
  });
  it("publishes one reciprocal pair per destination plus both homepages", async () => {
    vi.stubEnv("SITE_URL", "https://atlas.example/");
    vi.resetModules();
    try {
      const { default: sitemap } = await import("@/app/sitemap");
      const { default: robots } = await import("@/app/robots");
      expect(robots().sitemap).toBe("https://atlas.example/sitemap.xml");
      const { metadata } = await import("@/lib/site");
      for (const lang of ["es", "en"] as const) {
        const home = metadata(lang);
        expect(home.openGraph?.siteName).toBe("Radio Atlas");
        expect(home.openGraph?.description).toBe(home.description);
        expect(home.twitter?.description).toBe(home.description);
        expect(home.openGraph?.images).toMatchObject([
          { url: "/share/" + lang, width: 1200, height: 630 },
        ]);
      }
      const pages = sitemap();
      const urls = new Set(pages.map((p) => p.url));
      expect(urls.size).toBe((guides.length + 1) * 2);
      for (const page of pages) {
        const links = page.alternates!.languages!;
        expect(links.es).toBe(links["x-default"]);
        expect([links.es, links.en]).toContain(page.url);
        for (const url of Object.values(links)) expect(urls.has(String(url))).toBe(true);
      }
      for (const guide of guides) {
        expect(sampleCatalog().cities.some((c) => c.id === guide.id)).toBe(true);
        expect(pageInfo("en", guide).description).not.toBe(pageInfo("es", guide).description);
      }
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
  it("rejects duplicate parameters and malformed pagination", () => {
    for (const q of ["q=a&q=b", "limit=2e1", "offset=-1", "city=x&city=y"])
      expect(params("https://atlas.example/?" + q)).toBeNull();
  });
});
