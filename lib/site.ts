import type { Metadata } from "next";
import { shareLines, type Locale } from "./languages";
import { pageInfo, type Guide } from "./guides";

export function siteOrigin(value?: string) {
  if (!value) return null;
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.origin !== value.replace(/\/$/, "") ||
    url.hostname === "localhost"
  )
    throw Error("SITE_URL must be the public HTTPS origin without a path");
  return url.origin;
}
export const origin = siteOrigin(process.env.SITE_URL);
export function metadata(lang: Locale, guide?: Guide): Metadata {
  const { title, description, path, languages } = pageInfo(lang, guide);
  const images = [
    {
      url: "/share/" + lang,
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "Radio Atlas · " + shareLines[lang],
    },
  ];
  return {
    title,
    description,
    applicationName: "Radio Atlas",
    robots: origin
      ? { index: true, follow: true, "max-image-preview": "large" }
      : { index: false, follow: true },
    ...(origin && {
      metadataBase: new URL(origin),
      alternates: { canonical: path, languages },
      openGraph: {
        type: "website",
        url: path,
        siteName: "Radio Atlas",
        title,
        description,
        images,
      },
      twitter: { card: "summary_large_image", title, description, images },
    }),
  };
}
