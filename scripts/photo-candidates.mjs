import { setTimeout as delay } from "node:timers/promises";

const [source, ...args] = process.argv.slice(2);
const unsplashKey = process.env.UNSPLASH_ACCESS_KEY;
const userAgent = "RadioAtlas/0.6 (https://github.com/matiarias/radio-arias; photo selection)";

async function json(url, headers = {}) {
  const response = await fetch(url, {
    headers: { "User-Agent": userAgent, ...headers },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error("HTTP " + response.status + " de " + new URL(url).hostname);
  return response.json();
}

function unsplashLink(value) {
  const url = new URL(value);
  url.searchParams.set("utm_source", "radio_arias");
  url.searchParams.set("utm_medium", "referral");
  return url.href;
}

const unsplashHeaders = () => {
  if (!unsplashKey) throw Error("Configurá UNSPLASH_ACCESS_KEY en el entorno local.");
  return { Authorization: "Client-ID " + unsplashKey, "Accept-Version": "v1" };
};

async function searchUnsplash(query) {
  const params = new URLSearchParams({ query, orientation: "landscape", per_page: "12" });
  const result = await json("https://api.unsplash.com/search/photos?" + params, unsplashHeaders());
  return result.results.map((p) => ({
    id: p.id,
    title: p.description || p.alt_description,
    preview: p.urls.small,
    original: unsplashLink(p.links.html),
  }));
}

async function approveUnsplash(id) {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw Error("Identificador de foto inválido.");
  const headers = unsplashHeaders();
  const photo = await json("https://api.unsplash.com/photos/" + id, headers);
  const tracking = new URL(photo.links.download_location);
  if (tracking.origin !== "https://api.unsplash.com") throw Error("URL de seguimiento inválida.");
  await json(tracking, headers);
  return {
    provider: "unsplash",
    title: photo.description || photo.alt_description || "Fotografía urbana",
    src: photo.urls.regular,
    thumb: photo.urls.small,
    url: unsplashLink(photo.links.html),
    author: photo.user.name,
    authorUrl: unsplashLink(photo.user.links.html),
    license: "Unsplash",
    link: unsplashLink("https://unsplash.com/"),
  };
}

async function searchCommons(lat, lon) {
  if (
    !lat ||
    !lon ||
    Math.abs(Number(lat)) > 90 ||
    Math.abs(Number(lon)) > 180 ||
    !Number.isFinite(Number(lat)) ||
    !Number.isFinite(Number(lon))
  ) {
    throw Error("Indicá latitud y longitud decimales.");
  }
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    maxlag: "5",
    generator: "geosearch",
    ggscoord: lat + "|" + lon,
    ggsnamespace: "6",
    ggslimit: "24",
    ggsradius: "4000",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl",
  });
  const endpoint = "https://commons.wikimedia.org/w/api.php?";
  const variants = new Map();
  for (const width of [400, 1280]) {
    params.set("iiurlwidth", String(width));
    const result = await json(endpoint + params);
    if (result.error) throw Error(result.error.info);
    for (const page of result.query?.pages ?? []) {
      const i = page.imageinfo?.[0];
      const meta = i?.extmetadata;
      const license = meta?.LicenseShortName?.value;
      if (
        !i ||
        i.width < 1000 ||
        i.width / i.height < 1.2 ||
        !["image/jpeg", "image/png", "image/webp"].includes(i.mime) ||
        !meta?.Artist?.value ||
        !license ||
        !meta.LicenseUrl?.value
      )
        continue;
      const item = variants.get(page.pageid) ?? {
        provider: "wikimedia",
        title: page.title.slice(5),
        author: meta.Artist.value.replace(/<[^>]*>/g, "").trim(),
        license,
        link: meta.LicenseUrl.value.replace(/^http:/, "https:"),
        url: i.descriptionurl,
      };
      const image = new URL(i.thumburl ?? i.url);
      image.search = "";
      item[width === 400 ? "thumb" : "src"] = image.href;
      variants.set(page.pageid, item);
    }
    if (width === 400) await delay(500);
  }
  return [...variants.values()].filter((photo) => photo.src && photo.thumb);
}

try {
  let result;
  if (source === "commons") result = await searchCommons(...args);
  else if (source === "unsplash" && args.length) result = await searchUnsplash(args.join(" "));
  else if (source === "approve-unsplash" && args.length === 1)
    result = await approveUnsplash(args[0]);
  else throw Error("Usá commons LAT LON, unsplash CIUDAD PAÍS PAISAJE o approve-unsplash ID.");
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
