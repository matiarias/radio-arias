import type { MetadataRoute } from "next";
import { origin } from "@/lib/site";
import { locales } from "@/lib/languages";
import { guides, pageInfo } from "@/lib/guides";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) return [];
  return [undefined, ...guides].flatMap((guide) =>
    locales.map((lang) => {
      const { path, languages } = pageInfo(lang, guide);
      return {
        url: origin + path,
        alternates: {
          languages: Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, origin + v])),
        },
      };
    }),
  );
}
