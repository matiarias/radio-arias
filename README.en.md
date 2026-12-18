# Radio Atlas

[Español](README.md) · **English**

**At this hour, in another city.** Explore over 71,000 places across the Americas, starting in Gran San Juan, Argentina. Tap an FM station to listen in Onda. You can explore other cities while listening. Choose **ES** or **EN** next to My location in the header. Spanish is the default. Switching languages keeps the radio playing and stores your preference in the `arias.lang` cookie for one year when cookies are enabled. You can also open `/es` or `/en` directly.

![Horizonte · Gran San Juan](docs/home-en-1150.png)

A check mark identifies the selected station. Hover over another station or focus it with the keyboard to see the antenna change to Play.

Open **Privacy** at the bottom of the page to see what your browser stores, how location is used and which services receive data.

## Explore Radio Atlas

**Search** suggests ten cities from different countries and territories with FM listings. Reopening the dialog avoids the previous ten when enough places are available. Type to find places and stations. **More results** appends up to 20 places without moving the viewport. If a request fails, retry the same page.
**Map** rotates eight highlights from the top 24 destinations by FM listing count, with one candidate per country or territory. Select a cluster to zoom in or use **Filter lights** even without WebGL. Lights estimate directory coverage. Live availability depends on each broadcaster.
**My location** lets you start the tour near your location. **Refresh destinations** refreshes the other nine stops while keeping the current city and station.
**Find stations** focuses the directory. Expand to the region for more stations. Use the heart to save favorites. With no selection, Onda opens the station picker. While listening, Previous and Next keep the current station playing until the new one starts. If the switch fails, Onda keeps the previous station when available. When stopped, the arrows browse silently. After reloading, press Play to resume. If **No signal** appears, retry or choose another station.

If the browser pauses or blocks playback, you can restart it from Onda. Expanding to the region keeps local matches. The directory prioritizes listings with a compatible HTTPS link and indicates when the catalog has none. Playback availability is checked when you start listening.

The directory requests stations immediately when you open a city and waits 300 ms after your last keystroke when searching. Each server instance shares identical requests while they are in progress.

Nearby listings show the catalog region and country. When the region is missing, a label such as “Area around Brooklyn, United States” identifies the area you are exploring. The station’s actual location may differ.

**Contact** links to LinkedIn, GitHub and email. To correct or remove a listing, email the station name, location and reason. **Terms of use** explains the scope of the directory.

Studio features the dedication to Carlos Alberto Arias in Spanish and English, with ten approved photographs. Use the arrows or swipe to browse the album. [Design](DESIGN.md).

**Tribute** opens the dedication from the information links at the bottom of the page. Destination cards with guides link to the city and keep playback active during navigation.

## Screenshots

| Screen                               | Desktop                               | Mobile                                 |
| ------------------------------------ | ------------------------------------- | -------------------------------------- |
| Tribute                              | [Desktop](docs/tribute-en-1150.png)   | [Mobile](docs/tribute-en-390.png)      |
| Tribute in Spanish                   | [Desktop](docs/tribute-es-1150.png)   | [Mobile](docs/tribute-es-390.png)      |
| Stations and destinations            | [Desktop](docs/cities-en-1150.png)    | [Mobile](docs/cities-en-390.png)       |
| Stations and destinations in Spanish | [Desktop](docs/cities-es-1150.png)    | [Mobile](docs/cities-es-390.png)       |
| Contact                              | [Desktop](docs/contact-en-1150.png)   | [Mobile](docs/contact-en-390.png)      |
| Contact in Spanish                   | [Desktop](docs/contact-es-1150.png)   | [Mobile](docs/contact-es-390.png)      |
| Home                                 | [Desktop](docs/horizonte.png)         | [Mobile](docs/movil.png)               |
| Home in English                      | [Desktop](docs/home-en-1150.png)      | [Mobile](docs/home-en-390.png)         |
| Directory in English                 | [Desktop](docs/directory-en-1150.png) | [Mobile](docs/directory-en-390.png)    |
| Search                               | [Desktop](docs/buscar.png)            | [Mobile](docs/buscar-movil.png)        |
| More results                         | [Desktop](docs/resultados.png)        | [Mobile](docs/resultados-movil.png)    |
| My location                          | [Desktop](docs/ubicacion.png)         | [Mobile](docs/ubicacion-movil.png)     |
| Regional map                         | [Desktop](docs/region.png)            | [Mobile](docs/mapa-movil.png)          |
| Station picker                       | [Desktop](docs/selector-onda.png)     | [Mobile](docs/selector-onda-movil.png) |
| Selected station                     | [Desktop](docs/onda1150.png)          | [Mobile](docs/onda390.png)             |
| Directory and blocked playback       | [Desktop](docs/directorio-1150.png)   | [Mobile](docs/directorio-390.png)      |

[Continental map](docs/america.png)

## Local development

With Node.js 24 and npm, run these commands from a clean checkout.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For [localhost:3218](http://localhost:3218), run `npm run dev -- --port 3218`. No keys or database are required. Photos, map tiles and radio rely on external services. For agent workflows, `npm run skills:install` restores the five guides pinned in the lockfile.

## Architecture and data

Next.js App Router, React, strict TypeScript, Tailwind CSS and locally hosted DM Sans. Horizonte tracks the explored city separately from the selected station. Preferences and favorites live in localStorage. Clear site data to reset them.

| GET request                              | Result                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `/api/locations?q=San&offset=0&limit=20` | Geographic index by country. Supports ISO `country` and limits of 1–50.                          |
| `/api/search?q=WNYC`                     | Places and stations by text.                                                                     |
| `/api/stations?city=g3837213`            | Radio Browser listings by UUID. Expand with `scope=region` and pass `next` as the next `offset`. |
| `/api/stations/{uuid}`                   | Station metadata.                                                                                |
| `/api/stations/{uuid}/stream`            | Temporary redirect to the HTTPS stream when listening starts.                                    |
| `/api/coordinates`                       | Town centers for in-browser proximity matching.                                                  |
| `/api/photos?id=g5368361`                | Remote cover metadata or `null`.                                                                 |

TanStack Query manages browser JSON requests using native fetch. Directory results are fresh for one minute per city, scope and page or search. Inactive queries leave memory after five minutes. Onda resolves audio separately when you start listening.

### Photography

The catalog stores metadata for 219 photos covering 120 destinations. Of these, 83 rotate through multiple covers on repeat visits during the session. For other places, Next.js validates names and coordinates against Wikipedia and queries Wikimedia Commons on demand. The browser loads images directly from the provider. A graphic background remains when a suitable photo is unavailable or fails to load. Unsplash is an editorial fallback through `scripts/photo-candidates.mjs` and the private `UNSPLASH_ACCESS_KEY` variable. Keep `.env` out of Git.

[Research in Spanish](docs/FOTOGRAFIA.md) · [Pilot](docs/piloto-fotos.csv) · [Batch 1](docs/tanda-fm-01.csv) · [Batch 2](docs/tanda-fm-02.csv)

### Privacy and availability

With permission on HTTPS or localhost, the browser compares a single location reading with town centers within 50 km. Personal coordinates stay in memory. The server receives the selected place ID. If there is no match, the previous selection or Gran San Juan remains. Disable detection in Mi ubicación.

MapLibre loads when you open the map and requests data from OpenFreeMap and Mapzen. Photo and audio providers receive the browser’s IP through direct connections. Next.js does not record or relay audio. Playback depends on format support, server availability and HTTPS. Station names and proximity matches may be inaccurate.

### Refresh indexes

Run `npm run geo:refresh` with network access and ZIP-capable tar to import GeoNames cities500, Georef and Census 2025. Then run `npm run map:refresh`. The map deduplicates UUIDs, excludes coordinates shared by 20 or more records and uses the nearest center in the same country within 19.9 km. The live directory also matches names, so counts may differ.

## Indexing and web quality

Set **SITE_URL** to the final HTTPS origin without a path before building for production. Leave it unset for development, CI and previews. Without it pages use noindex, the sitemap stays empty and no placeholder domain is published. Rebuild after a domain change. Automatic location on the homepage requires prior permission. Use My location to enable it.

Radio Atlas offers live FM radio across the Americas. The sitemap includes ten destination guides with individual titles and descriptions. City cards link to their guides when available. Both homepages and the guides in lib/guides.ts have ES and EN versions. /en/radio/new-york and /es/radio/new-york open the requested destination even with a saved city. Navigation preserves Onda. The live directory is fetched separately. Check /robots.txt, /sitemap.xml, canonical URLs, language links and /share/en before requesting indexing in Search Console. Radio Atlas uses Open Graph and Twitter Cards with 1200 × 630 images. [English preview](docs/atlas-en.png) · [Spanish preview](docs/atlas-es.png).

The CSP permits inline Next bootstrap scripts and HTTPS radio redirects. Directory concurrency limits apply per instance. Configure global limits and HSTS with the hosting provider. Measure LCP, INP and CLS with field data. Axe tests complement manual screen reader checks.

## Branches

Use `feat/`, `fix/`, `refactor/`, `chore/`, `docs/`, `test/` or `ci/` according to the change. For example, `git switch -c feat/privacy-and-station-requests`. After `npm ci`, Husky checks local branch creation, commits and push destinations. CI checks the same rule. Rename with `git branch -m type/name`.

## Verification

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
npm audit --package-lock-only --include=dev --audit-level=high
```

Playwright serves the production build on port 3100 or uses `PLAYWRIGHT_BASE_URL`. Tests use controlled media. Use `npm run test:watch` for watch mode, `npm run format` for formatting and `npm start` to serve production. Husky runs lint-staged before commits.

[CI](https://github.com/matiarias/radio-atlas/actions/workflows/ci.yml) · [Radio Browser](https://docs.radio-browser.info/) · [Project notes in Spanish](docs/CONTINUIDAD.md)

## Licensing

The [MIT license](LICENSE) covers the code. Broadcasters retain rights to their streams. See [credits and licenses](CREDITS.md) for photos, fonts, maps and data.
