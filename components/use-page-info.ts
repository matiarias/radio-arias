import { useEffect } from "react";
import { shareLines, type Locale } from "@/lib/languages";
import { pageInfo, type Guide } from "@/lib/guides";

// Keep the player mounted when changing language or following a destination.
export function usePageInfo(lang: Locale, guide?: Guide) {
  useEffect(() => {
    const { path, title, description, languages } = pageInfo(lang, guide);
    const url = new URL(location.href);
    if (url.pathname === path) return;
    url.pathname = path;
    window.history.replaceState(null, "", url);
    document.title = title;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const set = (selector: string, value: string) =>
      document.querySelectorAll(selector).forEach((el) => el.setAttribute("content", value));
    set('meta[property="og:title"],meta[name="twitter:title"]', title);
    set(
      'meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]',
      description,
    );
    if (!canonical) return;
    canonical.href = new URL(path, canonical.href).href;
    set('meta[property="og:url"]', canonical.href);
    set(
      'meta[property="og:image"],meta[name="twitter:image"]',
      new URL("/share/" + lang, canonical.href).href,
    );
    set(
      'meta[property="og:image:alt"],meta[name="twitter:image:alt"]',
      "Radio Atlas · " + shareLines[lang],
    );
    for (const [locale, href] of Object.entries(languages)) {
      document
        .querySelector('link[hreflang="' + locale + '"]')
        ?.setAttribute("href", new URL(href, canonical.href).href);
    }
  }, [lang, guide]);
}
