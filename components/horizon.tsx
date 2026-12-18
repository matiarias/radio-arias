"use client";
import { localizedPlace } from "@/lib/localized-geography";
import { useLanguage } from "./language";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson, placeQuery } from "./queries";
import { activa, sourceFor } from "@/lib/live";
import { OndaPlayer, type TuningControls } from "./onda-player";
import { discoverySeed, useDiscovery } from "./use-discovery";
import { anchorItinerary, asCity, mapHighlights, searchSuggestions } from "@/lib/discovery";
import { FiCrosshair, FiShuffle } from "react-icons/fi";
import { useRef, useState, useReducer, useEffect, useMemo } from "react";
import Image from "next/image";
import { guides, pageInfo } from "@/lib/guides";
import { usePageInfo } from "./use-page-info";
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiClock,
  FiHeart,
  FiMap,
  FiMapPin,
  FiSearch,
  FiX,
  FiRadio,
  FiActivity,
} from "react-icons/fi";
import dynamic from "next/dynamic";
import { neighbors, search, type Catalog, type City } from "@/lib/catalog";
import { type Choice, reducer, restore, serialize, storageKey } from "@/lib/preferences";
import { AtlasMark } from "./atlas-mark";
import { Memorial } from "./memorial";
import { MemorialEntry } from "./memorial-entry";
import { Contact } from "./contact";
import { PlaceSearch } from "./place-search";
import { Directory, StationRow } from "./directory";
import { cover, photographs, photoKey, type Photograph } from "@/lib/photos";
import { featured, describe, type Place } from "@/lib/geography";
const RegionMap = dynamic(() => import("./region-map"), {
  ssr: false,
  loading: MapLoading,
});
function MapLoading() {
  const { t } = useLanguage();
  return <p>{t("Preparando el mapa…")}</p>;
}
type Panel =
  | "Señales en vivo"
  | "Buscar"
  | "Favoritas"
  | "Mapa"
  | "Homenaje"
  | "Contacto"
  | "Términos de uso"
  | "Privacidad"
  | "Créditos"
  | "Ciudades"
  | "Mi ubicación";

function LocalTime({ zone }: { zone: string }) {
  const { locale } = useLanguage();
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        timeZone: zone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: locale === "es-AR" ? "h23" : "h12",
      }),
    [locale, zone],
  );
  const [date, setDate] = useState<Date>();
  useEffect(() => {
    const tick = () => setDate(new Date());
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return <time>{date ? formatter.format(date) : "--:--"}</time>;
}
export function Horizon({
  catalog: { cities },
  initialCity,
}: {
  catalog: Catalog;
  initialCity?: string;
}) {
  const { lang, change, t, area } = useLanguage();
  const [guide, setGuide] = useState(() => guides.find((g) => g.id === initialCity));
  usePageInfo(lang, guide);
  const [state, dispatch] = useReducer(reducer, {
    ...restore(cities),
    city: initialCity ?? cities[0].id,
    ready: false,
  });
  const [panel, setPanel] = useState<Panel>();
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const restoringRef = useRef(false);
  const [extra, setExtra] = useState<City>();
  const city = extra ?? cities.find((c) => c.id === state.city)!;
  const [positions, setPositions] = useState<Record<string, number>>({});
  const editorial = cover(city, positions);
  const photoCityId = photoKey(city);
  const client = useQueryClient();
  const { data: remote } = useQuery({
    queryKey: ["photo", photoCityId],
    enabled: !editorial,
    queryFn: ({ signal }) =>
      getJson<{ photo: Photograph | null }>(
        "/api/photos?" + new URLSearchParams({ id: photoCityId }),
        signal,
      ),
    staleTime: 900000,
  });
  const photo = editorial ?? remote?.photo ?? undefined;
  const discovery = useDiscovery(
    cities,
    (next) => {
      visit(next, false);
    },
    Boolean(initialCity),
  );
  const [start, setStart] = useState(initialCity);
  const destinations = anchorItinerary(
    discovery.route,
    cities.find((c) => c.id === start) ?? discovery.home,
  );
  const cityLabel = guide?.[lang] ?? city.name;
  const index = destinations.findIndex((destination) => destination.id === city.id);
  function destinationAt(offset: number) {
    return index < 0
      ? destinations.at(offset > 0 ? offset - 1 : offset)!
      : neighbors(destinations, destinations[index], offset);
  }
  function selectPlace(p: Place) {
    visit(asCity(p, cities));
  }
  const blankSearch = panel === "Buscar" && !query.trim();
  const results = panel === "Favoritas" || blankSearch ? [] : search(cities, query, area);
  const [searchRound, setSearchRound] = useState({ seed: 0, previous: [] as string[] });
  const [mapRound, setMapRound] = useState({ seed: 0, previous: [] as string[] });
  const suggestions = useMemo(
    () =>
      searchSuggestions(discovery.coverage?.points ?? [], searchRound.previous, searchRound.seed),
    [discovery.coverage, searchRound],
  );
  const highlights = useMemo(
    () =>
      mapRound.seed === 0
        ? []
        : mapHighlights(discovery.coverage?.points ?? [], mapRound.previous, mapRound.seed),
    [discovery.coverage, mapRound],
  );
  const tuner = useRef<TuningControls>(null);
  const current = state.station;
  const originDetail =
    (current?.location && area(current.location)) ||
    (current ? "Radio Browser" : cityLabel + " · " + t("Ver señales"));
  const [localQueue, setQueue] = useState<Choice[]>([]);
  const [muted, setMuted] = useState(false);
  const source = sourceFor(current?.id);
  const localFM = city.name === "Chivilcoy";
  const queue = localFM ? [activa, ...localQueue] : localQueue;
  const position = queue.findIndex((item) => item.id === current?.id);
  function step(direction: number) {
    const start = position < 0 && direction < 0 ? 0 : position;
    const next = queue[(start + direction + queue.length) % queue.length];
    if (next) tune(next, false);
  }
  function tune(item: Choice, play: boolean) {
    const address = sourceFor(item.id);
    if (!address) return;
    const select = () => dispatch({ type: "tune", item });
    select();
    tuner.current?.tune(address, select, play);
    dialog.current?.close();
  }
  const controls = {
    selected: current?.id,
    favorites: state.favorites,
    pick: (item: Choice) => tune(item, true),
    save: (item: Choice) => dispatch({ type: "favorite", item }),
  };
  const fmRow = (
    <section className="live-list">
      <h3>{t("FM en vivo · Argentina")}</h3>
      <ul>
        <StationRow item={activa} detail={activa.location} controls={controls} />
      </ul>
    </section>
  );
  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(storageKey);
    } catch {
      /* Private storage may be unavailable. */
    }
    const controller = new AbortController();
    try {
      const id = localStorage.getItem("arias.location");
      if (id && !initialCity) {
        restoringRef.current = true;
        client
          .fetchQuery(placeQuery(id))
          .then((p) => {
            if (p && restoringRef.current && !controller.signal.aborted)
              setExtra({
                id: p.id,
                name: p.name,
                country: describe(p),
                latitude: p.latitude,
                longitude: p.longitude,
                timeZone: p.timeZone,
              });
          })
          .catch(() => {});
      }
    } catch {}
    const preferences = restore(cities, raw);
    if (initialCity) {
      preferences.city = initialCity;
      try {
        localStorage.removeItem("arias.location");
      } catch {
        /* Storage may be disabled. */
      }
    }
    dispatch({ type: "restore", value: preferences });
    return () => controller.abort();
  }, [cities, client, initialCity]);
  useEffect(() => {
    if (!state.ready) return;
    try {
      localStorage.setItem(storageKey, serialize(state));
    } catch {
      /* Keep session state in memory. */
    }
  }, [state]);
  useEffect(() => {
    if (!panel) return;
    dialog.current?.showModal();
    if (panel === "Buscar" || panel === "Ciudades") dialog.current?.querySelector("input")?.focus();
  }, [panel]);
  function open(value: Panel) {
    if (value === "Buscar") {
      setSearchRound({ seed: discoverySeed(), previous: suggestions.map((place) => place.id) });
    }
    if (value === "Mapa") {
      setMapRound({ seed: discoverySeed(), previous: highlights.map((place) => place.id) });
    }
    setQuery("");
    setPanel(value);
  }
  function visit(destination: City, manual = true, fromLink = false) {
    if (fromLink) setStart(destination.id);
    else if (!manual || destination.id === discovery.home.id) setStart(undefined);
    setGuide(fromLink ? guides.find((g) => g.id === destination.id) : undefined);
    if (manual) discovery.cancel();
    const currentKey = photoKey(city);
    const nextKey = photoKey(destination);
    const count = photographs(destination).length;
    setPositions((previous) => {
      const next = { ...previous, [currentKey]: previous[currentKey] ?? 0 };
      if (manual && count > 1) next[nextKey] = ((next[nextKey] ?? -1) + 1) % count;
      return next;
    });
    restoringRef.current = false;
    if (manual) dialog.current?.close();
    const inCatalog = cities.some((item) => item.id === destination.id);
    setExtra(inCatalog ? undefined : destination);
    try {
      if (inCatalog) localStorage.removeItem("arias.location");
      else localStorage.setItem("arias.location", destination.id);
    } catch {}
    if (inCatalog) dispatch({ type: "visit", id: destination.id });
    if (manual) {
      title.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  function followGuide(event: React.MouseEvent<HTMLAnchorElement>, destination: City) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    visit(destination, true, true);
  }
  const tiles = useRef<HTMLDivElement>(null);
  const [nearTiles, setNearTiles] = useState(false);
  useEffect(() => {
    const target = tiles.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearTiles(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  const nearby = Array.from({ length: Math.min(3, destinations.length - 1) }, (_, i) =>
    guide && !discovery.tilesReady ? neighbors(cities, city, i + 1) : destinationAt(i + 1),
  );
  return (
    <div className="app">
      <a href="#stations" className="skip">
        {t("Ir a las emisoras")}
      </a>
      <header>
        <div className="wrap flex items-center justify-between">
          <button
            className="brand"
            onClick={() => visit(discovery.home)}
            aria-label={t("Radio Atlas, volver al inicio")}
          >
            <AtlasMark />
            <span className="atlas-word">
              <b>Radio</b> Atlas
            </span>
          </button>
          <nav aria-label={t("Explorar")} className="flex items-center">
            <button onClick={() => open("Buscar")}>
              <FiSearch />
              {t("Buscar")}
            </button>
            <button onClick={() => open("Mapa")}>
              <FiMap />
              {t("Mapa")}
            </button>
            <button onClick={() => open("Favoritas")}>
              <FiHeart />
              {t("Favoritas")}
            </button>
          </nav>
          <div className="header-actions">
            <button
              className="locate"
              aria-label={t("Mi ubicación")}
              onClick={() => open("Mi ubicación")}
            >
              <FiCrosshair />
              <span>{t("Mi ubicación")}</span>
            </button>
            <div
              className="language-switch"
              role="group"
              aria-label={t("Idioma")}
              data-language={lang}
            >
              <button
                lang="es"
                aria-label="ES · Español"
                aria-pressed={lang === "es"}
                onClick={() => change("es")}
              >
                ES
              </button>
              <button
                lang="en"
                aria-label="EN · English"
                aria-pressed={lang === "en"}
                onClick={() => change("en")}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>
      <main>
        <section
          className="hero"
          aria-label={t("Destino")}
          onTouchStart={(e) => {
            const t = e.touches[0];
            touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
          }}
          onTouchEnd={(e) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const t = e.changedTouches[0],
              dx = t.clientX - start.x;
            if (Math.abs(dx) > 75 && Math.abs(dx) > 1.6 * Math.abs(t.clientY - start.y))
              visit(destinationAt(dx < 0 ? 1 : -1));
          }}
        >
          <div className="city-backdrop absolute inset-0" key={city.id}>
            <div className="geo-art" aria-hidden="true" />
            {photo && (
              <PhotoImage
                key={photo.src}
                src={photo.src}
                priority
                position={city.id === "mx" ? "50% 23%" : "50% 44%"}
              />
            )}
          </div>
          <div className="wrap front">
            <div className="flex items-center gap-2 meta">
              <FiMapPin />
              {area(city.country)}
              <span className="divider" />
              <FiClock />
              <LocalTime zone={city.timeZone} /> {t("local")}
            </div>
            <h1 tabIndex={-1} ref={title} className={cityLabel.length > 14 ? "long" : ""}>
              {cityLabel}
            </h1>
            <div className="flex gap-3 actions">
              <button
                className="primary"
                onClick={() => {
                  const heading = document.getElementById("stations");
                  heading?.focus({ preventScroll: true });
                  heading?.scrollIntoView({
                    block: "start",
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                      ? "instant"
                      : "smooth",
                  });
                }}
              >
                <FiRadio />
                {t("Ver radios")}
              </button>
              <button onClick={() => open("Mapa")}>
                <FiMap />
                {t("Ver mapa")}
              </button>
            </div>
            {photo?.provider === "unsplash" && (
              <p className="mt-3 max-w-full rounded-md bg-night/85 px-2.5 py-1 text-xs text-white [&_a]:underline">
                <PhotoCredit photo={photo} />
              </p>
            )}
            {discovery.notice && !panel && (
              <p role="status" className="notice">
                {discovery.notice && t(discovery.notice)}
              </p>
            )}
            <div className="paging flex items-center gap-2">
              <span>
                {index < 0 ? "—" : String(index + 1).padStart(2, "0")} / {destinations.length}
              </span>
              <button aria-label={t("Ciudad anterior")} onClick={() => visit(destinationAt(-1))}>
                <FiArrowLeft />
              </button>
              <button aria-label={t("Ciudad siguiente")} onClick={() => visit(destinationAt(1))}>
                <FiArrowRight />
              </button>
            </div>
          </div>
        </section>
        <div className="wrap columns">
          <section>
            <h2 id="stations" tabIndex={-1}>
              {t("Radios locales")}
            </h2>
            {guide && <p className="guide-intro">{guide.summary[lang]}</p>}
            {localFM && fmRow}
            <Directory
              key={city.id}
              city={featured[city.id] ?? city.id}
              controls={controls}
              location={city.name}
              onQueue={setQueue}
            />
          </section>
          <section>
            <div className="flex justify-between items-center">
              <h2>{t("A esta hora, en otra ciudad")}</h2>
              <div className="tools">
                <button
                  className="link"
                  aria-label={t("Renovar destinos")}
                  title={t("Renovar destinos")}
                  onClick={discovery.shuffle}
                >
                  <FiShuffle />
                </button>
                <button className="link" onClick={() => open("Ciudades")}>
                  {t("Ver todas")}
                </button>
              </div>
            </div>
            <div className="tiles" ref={tiles}>
              {nearby.map((c) => {
                const preview = cover(c, positions);
                const destinationGuide = guides.find((g) => g.id === c.id);
                const content = (
                  <>
                    <span className="absolute inset-0 geo-art" aria-hidden="true" />
                    {nearTiles &&
                      discovery.tilesReady &&
                      preview &&
                      preview.provider === "wikimedia" && (
                        <PhotoImage key={preview.thumb} src={preview.thumb} />
                      )}
                    <LocalTime zone={c.timeZone} />
                    <FiArrowUpRight />
                    <strong>{c.name}</strong>
                    <small>{area(c.country)}</small>
                  </>
                );
                if (!destinationGuide)
                  return (
                    <button key={c.id} className="tile" onClick={() => visit(c)}>
                      {content}
                    </button>
                  );
                return (
                  <a
                    key={c.id}
                    className="tile"
                    href={pageInfo(lang, destinationGuide).path}
                    onClick={(event) => followGuide(event, c)}
                  >
                    {content}
                  </a>
                );
              })}
            </div>
          </section>
        </div>
        <details className="wrap atlas-guides">
          <summary>{t("Radios FM por país y ciudad")}</summary>
          <p>
            {t(
              "¿Te gusta descubrir radios del mundo? En Radio Atlas podés escuchar emisoras de América en vivo. Elegí una ciudad o recorré el mapa para encontrar más señales.",
            )}
          </p>
          <div>
            {guides
              .filter((item) => item.id !== guide?.id)
              .map((item) => {
                const destination = cities.find((c) => c.id === item.id);
                if (!destination) return null;
                return (
                  <a
                    key={item.id}
                    href={pageInfo(lang, item).path}
                    onClick={(event) => followGuide(event, destination)}
                  >
                    {area(destination.country)} · {item[lang]}
                  </a>
                );
              })}
          </div>
        </details>
        <div className="wrap end flex items-center justify-between">
          <MemorialEntry open={() => open("Homenaje")} />
          <button onClick={() => open("Privacidad")}>{t("Privacidad")}</button>
          <button onClick={() => open("Términos de uso")}>{t("Términos de uso")}</button>
          <button onClick={() => open("Contacto")}>{t("Contacto")}</button>
          <button onClick={() => open("Créditos")}>{t("Créditos y fuentes")}</button>
        </div>
      </main>
      <footer>
        <div className="wrap dock">
          <button
            className="origin"
            title={current ? current.name + " · " + originDetail : undefined}
            onClick={() => open("Buscar")}
          >
            <FiActivity aria-hidden="true" />
            <span>
              <b>{current?.name ?? t("Elegí una FM")}</b>
              <small>{originDetail}</small>
            </span>
          </button>
          <OndaPlayer
            ref={tuner}
            restoreSelection={current ? () => dispatch({ type: "tune", item: current }) : undefined}
            choose={() => open("Señales en vivo")}
            source={source}
            muted={muted}
            setMuted={setMuted}
            step={step}
            disabled={!queue.length || (queue.length === 1 && position === 0)}
            favorite={state.favorites.some((item) => item.id === current?.id)}
            save={current ? () => controls.save(current) : undefined}
          />
        </div>
      </footer>
      <div className="sr-only" role="status">
        {current?.name} · {t("Explorando")} {cityLabel}.{" "}
        {current ? t("Emisora FM seleccionada.") : ""}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="heading"
        onClose={(event) => {
          if (event.target === event.currentTarget) setPanel(undefined);
        }}
        className={
          panel === "Mapa"
            ? "atlas"
            : panel === "Homenaje"
              ? "contact-dialog studio-dialog"
              : panel === "Contacto"
                ? "contact-dialog"
                : ""
        }
      >
        <div className="flex items-center justify-between">
          <h2 id="heading">{panel && t(panel)}</h2>
          <button aria-label={t("Cerrar")} onClick={() => dialog.current?.close()}>
            <FiX />
          </button>
        </div>
        {panel === "Señales en vivo" ? (
          <>
            <p className="live-info">{t("Tocá una emisora para escucharla.")}</p>
            {fmRow}
          </>
        ) : panel === "Mi ubicación" ? (
          <div className="location-panel">
            <p>
              {t(
                "Usamos tu ubicación una vez para encontrar la localidad más cercana. Las coordenadas se comparan en este dispositivo. Solo se consulta y recuerda la ciudad.",
              )}
            </p>
            <label className="location-option">
              <span>{t("Usar mi ubicación al entrar")}</span>
              <input
                type="checkbox"
                checked={discovery.auto}
                onChange={(e) => discovery.configure(e.target.checked)}
              />
            </label>
            <button
              className="location-action"
              onClick={() => {
                dialog.current?.close();
                discovery.locate();
              }}
            >
              {t("Buscar mi ciudad ahora")}
            </button>
            <p role="status">{discovery.notice && t(discovery.notice)}</p>
          </div>
        ) : panel === "Privacidad" ? (
          <div className="privacy">
            <h3>{t("En este dispositivo")}</h3>
            <p>
              {t(
                "El navegador guarda la ciudad, la emisora, tus favoritas, el volumen y la preferencia de ubicación. Una cookie recuerda el idioma durante un año. Podés borrar estos datos desde la configuración del navegador.",
              )}
            </p>
            <h3>{t("Ubicación")}</h3>
            <p>
              {t(
                "Con tu permiso, el navegador busca una ciudad cercana usando tus coordenadas. Radio Atlas recibe el identificador de la ciudad. Podés desactivar la búsqueda automática en Mi ubicación.",
              )}
            </p>
            <h3>{t("Búsquedas y servicios externos")}</h3>
            <p>
              {t(
                "El servidor recibe tus búsquedas y consulta Radio Browser para encontrar emisoras. Al cargar fotos, abrir el mapa o escuchar una radio, tu navegador se conecta a los proveedores correspondientes, que reciben tu dirección IP. Consultá Créditos y fuentes para conocerlos.",
              )}
            </p>
            <h3>{t("Mensajes de contacto")}</h3>
            <p>
              {t(
                "Si me escribís, uso tu dirección y tu mensaje para responderte. Evitá enviar datos sensibles.",
              )}
            </p>
          </div>
        ) : panel === "Homenaje" ? (
          <Memorial />
        ) : panel === "Contacto" ? (
          <Contact />
        ) : panel === "Términos de uso" ? (
          <div className="privacy">
            <h3>{t("El directorio")}</h3>
            <p>
              {t(
                "Podés explorar ciudades y escuchar señales públicas. La información de las fichas puede cambiar. La cercanía de una emisora es una estimación y su disponibilidad depende de la fuente.",
              )}
            </p>
            <h3>{t("Emisiones y materiales")}</h3>
            <p>
              {t(
                "Cada emisora decide su programación. El reproductor conecta con la fuente de audio sin grabar ni retransmitir la señal. Escucharla acá no otorga permiso para redistribuirla. Las fotos y los mapas conservan sus licencias. Consultá Créditos y fuentes.",
              )}
            </p>
            <h3>{t("Correcciones y retiros")}</h3>
            <p>
              {t(
                "Para pedir una corrección o el retiro de una ficha, abrí Contacto. Incluí la emisora, la localidad, el motivo y una fuente pública si la tenés. La revisión se limita a este directorio.",
              )}
            </p>
          </div>
        ) : panel === "Créditos" ? (
          <Credits active={city} photo={photo} />
        ) : panel === "Mapa" ? (
          <RegionMap
            selectPlace={selectPlace}
            city={city}
            coverage={discovery.coverage}
            highlights={highlights}
          />
        ) : (
          <>
            {panel && panel !== "Favoritas" && (
              <input
                type="search"
                autoComplete="off"
                aria-label={t("Ciudad, país o emisora")}
                maxLength={80}
                placeholder={t("Ciudad, país o emisora…")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
            {blankSearch && (
              <section aria-labelledby="search-destinations">
                <h3 id="search-destinations" className="text-accent">
                  {t("Ciudades para explorar")}
                </h3>
                {suggestions.length ? (
                  suggestions.map((place) => (
                    <button className="result" key={place.id} onClick={() => selectPlace(place)}>
                      <FiMapPin aria-hidden="true" />
                      <span>
                        {place.name}
                        <small>{localizedPlace(place, lang)}</small>
                      </span>
                    </button>
                  ))
                ) : (
                  <p role="status">
                    {discovery.coverage === undefined
                      ? t("Cargando ciudades…")
                      : t("Escribí el nombre de una ciudad para buscarla.")}
                  </p>
                )}
              </section>
            )}
            {panel === "Favoritas" &&
              (!state.favorites.length ? (
                <p role="status">{t("Tocá el corazón de una radio para guardarla.")}</p>
              ) : (
                <ul>
                  {state.favorites.map((item) => (
                    <StationRow
                      key={item.id}
                      item={item}
                      controls={controls}
                      detail={area(item.location)}
                    />
                  ))}
                </ul>
              ))}
            {results.map(({ city: c }) => (
              <button className="result" key={c.id} onClick={() => visit(c)}>
                <FiMapPin aria-hidden="true" />
                <span>
                  {c.name}
                  <small>{area(c.country)}</small>
                </span>
              </button>
            ))}
            {panel && panel !== "Favoritas" && !blankSearch && (
              <>
                <PlaceSearch
                  exclude={results.map((r) => featured[r.city.id])}
                  key={query}
                  query={query}
                  select={selectPlace}
                />
                {query.trim().length >= 2 && (
                  <Directory controls={controls} key={"radios-" + query} query={query.trim()} />
                )}
              </>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
function PhotoImage({
  src,
  priority,
  position,
}: {
  src: string;
  priority?: boolean;
  position?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [full, setFull] = useState(false);
  if (failed) return null;
  const mobile =
    !full && priority && src.startsWith("https://thumb.wikimedia.org/")
      ? src.replace("/1280px-", "/960px-")
      : src;
  return (
    <picture>
      {mobile !== src && <source media="(max-width: 740px)" srcSet={mobile} />}
      <Image
        src={src}
        crossOrigin="anonymous"
        alt=""
        fill
        unoptimized
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        referrerPolicy="no-referrer"
        onError={(e) => {
          if (mobile !== src && e.currentTarget.currentSrc === mobile) setFull(true);
          else setFailed(true);
        }}
        style={{ objectPosition: position }}
      />
    </picture>
  );
}

function PhotoCredit({ photo }: { photo: Photograph }) {
  const { t } = useLanguage();
  if (photo.provider === "unsplash" && photo.authorUrl) {
    return (
      <span>
        {t("Foto de")} <a href={photo.authorUrl}>{photo.author}</a> {t("en")}{" "}
        <a href={photo.link}>Unsplash</a>
      </span>
    );
  }
  return (
    <span>
      <a href={photo.url}>{photo.title}</a> ·{" "}
      {photo.authorUrl ? <a href={photo.authorUrl}>{photo.author}</a> : photo.author} ·{" "}
      <a href={photo.link}>{photo.license}</a>
    </span>
  );
}

function Credits({ active, photo }: { active: City; photo?: Photograph }) {
  const { t } = useLanguage();
  return (
    <div className="credits">
      <p>
        {t("Señal de")} <a href="https://fmactivachivil.com.ar/">FM Activa 90.5</a>
        {t(". Al escuchar, el servidor de audio recibe tu IP. Metadatos de")}{" "}
        <a href="https://www.radio-browser.info/">Radio Browser</a>
        {t(". Los horarios corresponden a la hora local. Las fotografías son ilustrativas.")}
      </p>
      <p>{t("Portadas de Wikimedia Commons y Unsplash, encuadradas para Radio Atlas.")}</p>
      {photo && (
        <p>
          {t("Portada de")} {active.name} · <PhotoCredit photo={photo} />
        </p>
      )}
      <p>
        <a href="/api/photos/credits" target="_blank" rel="noopener noreferrer">
          {t("Créditos del catálogo de portadas")}
        </a>
      </p>
      <p>
        DM Sans · <a href="/fonts/DM-OFL.txt">SIL OFL</a>
        {t(". Mapa con OpenFreeMap, OpenStreetMap y Mapzen.")}
      </p>
    </div>
  );
}
