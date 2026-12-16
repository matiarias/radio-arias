import { normalize } from "./catalog";
import type { Place } from "./geography";
import type { Photograph } from "./photos";

const headers = {
  "User-Agent": "RadioArias/0.7 (https://github.com/matiarias/radio-arias; city photo lookup)",
};
const metadata = { action: "query", format: "json", formatversion: "2", maxlag: "5" };
const commons = "https://commons.wikimedia.org/w/api.php";
const unsuitable =
  /\b(flag|bandera|escudo|logo|map|mapa|diagram|portrait|retrato|montage|collage)\b/i;

type WikiPage = {
  title: string;
  pageimage?: string;
  index?: number;
  pageid?: number;
  images?: { title: string }[];
  coordinates?: { lat: number; lon: number }[];
  imageinfo?: {
    width: number;
    height: number;
    mime: string;
    thumburl?: string;
    url: string;
    descriptionurl: string;
    extmetadata?: Record<string, { value: string }>;
  }[];
};

async function pages(endpoint: string, params: Record<string, string>) {
  const response = await fetch(endpoint + "?" + new URLSearchParams({ ...metadata, ...params }), {
    headers,
    signal: AbortSignal.timeout(4500),
    next: { revalidate: 604800 },
  });
  if (!response.ok) throw Error("Wikimedia no disponible");
  const data: { error?: unknown; query?: { pages?: WikiPage[] } } = await response.json();
  if (data.error) throw Error("Wikimedia no disponible");
  return data.query?.pages ?? [];
}

function articleName(title: string) {
  return normalize(title.split(/[,(]/, 1)[0]);
}

function usableFilename(filename: string) {
  return /\.(?:jpe?g|png|webp)$/i.test(filename) && !unsuitable.test(filename.replaceAll("_", " "));
}

function distance(place: Place, latitude: number, longitude: number) {
  return (
    111 *
    Math.hypot(
      latitude - place.latitude,
      (longitude - place.longitude) * Math.cos((place.latitude * Math.PI) / 180),
    )
  );
}

async function cityImage(place: Place, language: string) {
  const endpoint = "https://" + language + ".wikipedia.org/w/api.php";
  const props = {
    prop: "pageimages|coordinates",
    piprop: "name",
    pilicense: "free",
    pilimit: "50",
  };
  const name = articleName(place.name);
  const match = (page: WikiPage) => {
    const point = page.coordinates?.[0];
    return articleName(page.title) === name && point && distance(place, point.lat, point.lon) <= 10;
  };
  const nearby = await pages(endpoint, {
    ...props,
    generator: "geosearch",
    ggscoord: place.latitude + "|" + place.longitude,
    ggsradius: "5000",
    ggsnamespace: "0",
    ggslimit: "50",
  });
  let article: WikiPage | undefined = nearby
    .filter(match)
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))[0];
  if (!article) {
    const titles = [
      ...new Set([
        place.name,
        place.name + ", " + place.region,
        place.name + " (" + place.region + ")",
      ]),
    ];
    article = (await pages(endpoint, { ...props, titles: titles.join("|"), redirects: "1" })).find(
      match,
    );
  }
  if (!article) return;
  if (article.pageimage && usableFilename(article.pageimage)) return article.pageimage;
  if (!article.pageid) return;
  const [files] = await pages(endpoint, {
    pageids: String(article.pageid),
    prop: "images",
    imlimit: "50",
  });
  const landscape =
    /\b(panor\w*|skyline|vista|cityscape|landscape|historic\w*|centre|centro|bay|bahia|beach|playa|puerto|harbour|harbor|plaza|catedral|cathedral)\b/i;
  return files?.images
    ?.map((image) => image.title.slice(5))
    .find((filename) => {
      const caption = normalize(filename.replaceAll("_", " "));
      return usableFilename(filename) && caption.includes(name) && landscape.test(caption);
    });
}
function thumbnail(value: string) {
  const url = URL.parse(value);
  if (
    !url ||
    url.protocol !== "https:" ||
    !["thumb.wikimedia.org", "upload.wikimedia.org"].includes(url.hostname)
  )
    return;
  url.search = "";
  return url.href;
}

export async function findCityPhoto(place: Place): Promise<Photograph | undefined> {
  const language =
    place.code === "BR"
      ? "pt"
      : [
            "CA",
            "US",
            "GB",
            "BZ",
            "JM",
            "BS",
            "BB",
            "AG",
            "GD",
            "LC",
            "DM",
            "VC",
            "GY",
            "TT",
            "KN",
          ].includes(place.code)
        ? "en"
        : ["GF", "GP", "HT", "MQ", "BL", "MF", "PM"].includes(place.code)
          ? "fr"
          : "es";
  const image =
    (await cityImage(place, language)) ??
    (language === "en" ? undefined : await cityImage(place, "en"));
  if (!image) return;

  const query = { titles: "File:" + image, prop: "imageinfo", redirects: "1" };
  const [large] = await pages(commons, {
    ...query,
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1280",
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl",
  });
  const i = large?.imageinfo?.[0];
  const meta = i?.extmetadata;
  const license = meta?.LicenseShortName?.value ?? "";
  const author = meta?.Artist?.value
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (
    !i ||
    i.width < 1000 ||
    i.width / i.height < 1.2 ||
    i.width / i.height > 4.2 ||
    !["image/jpeg", "image/webp", "image/png"].includes(i.mime) ||
    !author ||
    author.length > 160 ||
    /…|unknown author|desconocido/i.test(author) ||
    !/^CC BY(-SA)? [1-4]\.0$|^CC0$|^Public domain$/.test(license)
  )
    return;
  const link = URL.parse(
    meta?.LicenseUrl?.value.replace(/^http:/, "https:") ??
      "https://creativecommons.org/publicdomain/mark/1.0/",
  );
  const url = URL.parse(i.descriptionurl);
  if (
    link?.origin !== "https://creativecommons.org" ||
    url?.origin !== "https://commons.wikimedia.org"
  )
    return;
  const [small] = await pages(commons, { ...query, iiprop: "url", iiurlwidth: "400" });
  const src = thumbnail(i.thumburl ?? i.url);
  const thumb = thumbnail(small?.imageinfo?.[0]?.thumburl ?? "");
  if (!src || !thumb) return;
  return {
    provider: "wikimedia",
    author,
    title: large.title.slice(5),
    license,
    link: link.href,
    url: url.href,
    src,
    thumb,
  };
}
