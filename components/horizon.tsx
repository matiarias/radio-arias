"use client";
import { activa, stations, sourceFor } from "@/lib/live";
import { weather } from "@/lib/weather";
import { OndaPlayer } from "./onda-player";
import { useDiscovery } from "./use-discovery";
import { asCity } from "@/lib/discovery";
import { FiCrosshair, FiShuffle } from "react-icons/fi";
import { useRef, useState, useReducer, useEffect } from "react";
import Image from "next/image";
import { motion, MotionConfig } from "motion/react";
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
import { PlaceSearch } from "./place-search";
import { Directory, StationRow } from "./directory";
import { featured, describe, type Place } from "@/lib/geography";
const RegionMap = dynamic(() => import("./region-map"), {
  ssr: false,
  loading: () => <p>Preparando el mapa…</p>,
});
type Panel =
  "Señales en vivo" | "Buscar" | "Favoritas" | "Mapa" | "Créditos" | "Ciudades" | "Mi ubicación";

function LocalTime({ zone }: { zone: string }) {
  const [date, setDate] = useState<Date>();
  useEffect(() => {
    const tick = () => setDate(new Date());
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time>
      {date
        ? new Intl.DateTimeFormat("es-AR", {
            timeZone: zone,
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
          }).format(date)
        : "--:--"}
    </time>
  );
}
export function Horizon({ catalog: { cities } }: { catalog: Catalog }) {
  const [state, dispatch] = useReducer(reducer, {
    ...restore(cities),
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
  const discovery = useDiscovery(cities, (next) => {
    visit(next, false);
  });
  const destinations = [...discovery.route];
  const index = destinations.findIndex((d) => d.id === city.id);
  if (index < 0) destinations.unshift(city);
  else destinations[index] = city;
  function selectPlace(p: Place) {
    visit(asCity(p, cities));
  }
  const results = panel === "Favoritas" ? [] : search(cities, query);
  const current = state.station;
  const originDetail =
    current?.location || (current ? "Radio Browser" : city.name + " · Ver señales");
  const [localQueue, setQueue] = useState<Choice[]>([]);
  const [muted, setMuted] = useState(false);
  const source = sourceFor(current?.id);
  const fm = current?.id === activa.id;
  const weatherSelected = weather.some((item) => item.id === current?.id);
  const curated = fm || weatherSelected;
  const localFM = city.name === "Chivilcoy";
  const showFM = "fm activa 90.5 chivilcoy buenos aires argentina".includes(
    query.trim().toLowerCase(),
  );
  const queue = curated ? stations : localQueue;
  const matchesWeather = weather.filter((item) =>
    (
      item.name +
      " " +
      item.location +
      " clima meteorología weather " +
      (item.id === "noaa:KWO35" ? "New York" : "")
    )
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const position = queue.findIndex((item) => item.id === current?.id);
  function step(direction: number) {
    const start = position < 0 && direction < 0 ? 0 : position;
    const next = queue[(start + direction + queue.length) % queue.length];
    if (next) controls.pick(next);
  }
  const controls = {
    selected: current?.id,
    favorites: state.favorites,
    pick: (item: Choice) => {
      dispatch({ type: "tune", item });
      dialog.current?.close();
    },
    save: (item: Choice) => dispatch({ type: "favorite", item }),
  };
  const fmRow = (
    <section className="weather-list">
      <h3>FM en vivo · Argentina</h3>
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
      if (id) {
        restoringRef.current = true;
        fetch("/api/locations?id=" + encodeURIComponent(id), { signal: controller.signal })
          .then((r) => (r.ok ? r.json() : null))
          .then((p) => {
            if (p && restoringRef.current && !controller.signal.aborted)
              setExtra({
                id: p.id,
                name: p.name,
                country: describe(p),
                latitude: p.latitude,
                longitude: p.longitude,
                timeZone: p.timeZone,
                image: { src: "", license: "", author: "", url: "" },
              });
          })
          .catch(() => {});
      }
    } catch {}
    dispatch({ type: "restore", value: restore(cities, raw) });
    return () => controller.abort();
  }, [cities]);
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
    setQuery("");
    setPanel(value);
  }
  function visit(destination: City, manual = true) {
    if (manual) discovery.cancel();
    restoringRef.current = false;
    if (manual) dialog.current?.close();
    setExtra(destination.image.src ? undefined : destination);
    try {
      if (destination.image.src) localStorage.removeItem("arias.location");
      else localStorage.setItem("arias.location", destination.id);
    } catch {}
    if (destination.image.src) dispatch({ type: "visit", id: destination.id });
    if (manual) {
      title.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  const nearby = Array.from({ length: Math.min(3, destinations.length - 1) }, (_, i) =>
    neighbors(destinations, city, i + 1),
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className={state.light ? "app lit" : "app"}>
        <a href="#stations" className="skip">
          Ir a las emisoras
        </a>
        <header>
          <div className="wrap flex items-center justify-between">
            <button
              className="brand"
              onClick={() => visit(cities[0])}
              aria-label="Radio Arias, volver al inicio"
            >
              <svg
                viewBox="0 0 42 40"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3 18v4m6-10v16m6-21v26m6-30v20m6-16v26m6-21v16m6-10v4" />
              </svg>
              Radio Arias
            </button>
            <nav aria-label="Explorar" className="flex items-center">
              <button onClick={() => open("Buscar")}>
                <FiSearch />
                Buscar
              </button>
              <button onClick={() => open("Mapa")}>
                <FiMap />
                Mapa
              </button>
              <button onClick={() => open("Favoritas")}>
                <FiHeart />
                Favoritas
              </button>
            </nav>
            <button className="locate" onClick={() => open("Mi ubicación")}>
              <FiCrosshair />
              Mi ubicación
            </button>
          </div>
        </header>
        <main>
          <section
            className="hero"
            aria-label="Destino"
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
                visit(neighbors(destinations, city, dx < 0 ? 1 : -1));
            }}
          >
            <motion.div
              className="city-backdrop absolute inset-0"
              key={city.id}
              initial={false}
              animate={{ opacity: 1 }}
            >
              {city.image.src ? (
                <Image
                  src={city.image.src}
                  alt=""
                  fill
                  sizes="100vw"
                  preload
                  style={{ objectPosition: city.id === "mx" ? "50% 23%" : "50% 44%" }}
                />
              ) : (
                <div className="geo-art" aria-hidden="true" />
              )}
            </motion.div>
            <div className="wrap front">
              <div className="flex items-center gap-2 meta">
                <FiMapPin />
                {city.country}
                <span className="divider" />
                <FiClock />
                <LocalTime zone={city.timeZone} /> local
              </div>
              <h1 tabIndex={-1} ref={title} className={city.name.length > 14 ? "long" : ""}>
                {city.name}
              </h1>
              <div className="flex gap-3 actions">
                <motion.button
                  whileTap={{ scale: 0.96 }}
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
                  Ver radios
                </motion.button>
                <button onClick={() => open("Mapa")}>
                  <FiMap />
                  Ver mapa
                </button>
              </div>
              {discovery.notice && !panel && (
                <p role="status" className="notice">
                  {discovery.notice}
                </p>
              )}
              <div className="paging flex items-center gap-2">
                <span>
                  {String(destinations.indexOf(city) + 1).padStart(2, "0")} / {destinations.length}
                </span>
                <button
                  aria-label="Ciudad anterior"
                  onClick={() => visit(neighbors(destinations, city, -1))}
                >
                  <FiArrowLeft />
                </button>
                <button
                  aria-label="Ciudad siguiente"
                  onClick={() => visit(neighbors(destinations, city, 1))}
                >
                  <FiArrowRight />
                </button>
              </div>
            </div>
          </section>
          <div className="wrap columns">
            <section>
              <h2 id="stations" tabIndex={-1}>
                Radios locales
              </h2>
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
                <h2>A esta hora, en otra ciudad</h2>
                <div className="tools">
                  <button
                    className="link"
                    aria-label="Renovar destinos"
                    title="Renovar destinos"
                    onClick={discovery.shuffle}
                  >
                    <FiShuffle />
                  </button>
                  <button className="link" onClick={() => open("Ciudades")}>
                    Ver todas
                  </button>
                </div>
              </div>
              <div className="tiles">
                {nearby.map((c) => (
                  <button key={c.id} className="tile" onClick={() => visit(c)}>
                    {c.image.src ? (
                      <Image fill sizes="(max-width: 820px) 42vw, 18vw" alt="" src={c.image.src} />
                    ) : (
                      <span className="absolute inset-0 geo-art" aria-hidden="true" />
                    )}
                    <LocalTime zone={c.timeZone} />
                    <FiArrowUpRight />
                    <strong>{c.name}</strong>
                    <small>{c.country}</small>
                  </button>
                ))}
              </div>
            </section>
          </div>
          <div className="wrap end flex items-center justify-between">
            <span aria-hidden="true" data-slot="memorial" />
            <button onClick={() => open("Créditos")}>Créditos y fuentes</button>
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
                <b>{current?.name ?? "Elegí una FM"}</b>
                <small>{originDetail}</small>
              </span>
            </button>
            <OndaPlayer
              choose={() => open("Señales en vivo")}
              source={source}
              muted={muted}
              setMuted={setMuted}
              step={step}
              disabled={!queue.length || (queue.length === 1 && position === 0)}
              favorite={state.favorites.some((item) => item.id === current?.id)}
              save={current ? () => controls.save(current) : undefined}
            />
            <button
              className="light"
              aria-label="Luz ambiente"
              aria-pressed={state.light}
              onClick={() => dispatch({ type: "light" })}
            >
              <span>Luz ambiente</span>
              <i />
            </button>
          </div>
        </footer>
        <div className="sr-only" role="status">
          {current?.name} · Explorando {city.name}.{" "}
          {weatherSelected ? "Radio meteorológica." : current ? "Emisora FM seleccionada." : ""}
        </div>
        <dialog
          ref={dialog}
          aria-labelledby="heading"
          onClose={() => setPanel(undefined)}
          className={panel === "Mapa" ? "atlas" : ""}
        >
          <div className="flex items-center justify-between">
            <h2 id="heading">{panel}</h2>
            <button aria-label="Cerrar" onClick={() => dialog.current?.close()}>
              <FiX />
            </button>
          </div>
          {panel === "Señales en vivo" ? (
            <>
              <p className="live-info">Elegí una señal y pulsá Play en Onda.</p>
              {fmRow}
              <section className="weather-list">
                <h3>Meteorología · EE. UU.</h3>
                <ul>
                  {weather.map((item) => (
                    <StationRow
                      key={item.id}
                      item={item}
                      detail={item.location}
                      controls={controls}
                    />
                  ))}
                </ul>
                <p>
                  NOAA vía GWES · WeatherIndex. Puede haber demora. No usar para alertas de
                  seguridad.
                </p>
              </section>
            </>
          ) : panel === "Mi ubicación" ? (
            <div className="credits">
              <p>
                Usamos tu ubicación una vez para encontrar la localidad más cercana. Las coordenadas
                se comparan en este dispositivo. Solo se consulta y recuerda la ciudad.
              </p>
              <label className="flex items-center gap-3">
                <input
                  style={{ width: 20 }}
                  type="checkbox"
                  checked={discovery.auto}
                  onChange={(e) => discovery.configure(e.target.checked)}
                />
                Usar mi ubicación al entrar
              </label>
              <button
                className="link"
                onClick={() => {
                  dialog.current?.close();
                  discovery.locate();
                }}
              >
                Buscar mi ciudad ahora
              </button>
              <p role="status">{discovery.notice}</p>
            </div>
          ) : panel === "Créditos" ? (
            <Credits cities={cities} />
          ) : panel === "Mapa" ? (
            <RegionMap selectPlace={selectPlace} cities={cities} city={city} visit={visit} />
          ) : (
            <>
              {panel && panel !== "Favoritas" && (
                <input
                  type="search"
                  autoComplete="off"
                  aria-label="Ciudad, país o emisora"
                  maxLength={80}
                  placeholder="Ciudad, país o emisora…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              )}
              {panel === "Buscar" && showFM && fmRow}
              {panel === "Buscar" && matchesWeather.length > 0 && (
                <section className="weather-list">
                  <h3>Escuchar ahora · Meteorología</h3>
                  <p>EE. UU. · Voz en inglés · 162,550 MHz VHF</p>
                  <ul>
                    {matchesWeather.map((item) => (
                      <StationRow
                        key={item.id}
                        item={item}
                        controls={controls}
                        detail={item.location}
                      />
                    ))}
                  </ul>
                  <p>
                    NOAA vía GWES · WeatherIndex. Puede haber demora. No usar para alertas de
                    seguridad.
                  </p>
                </section>
              )}
              {panel === "Favoritas" &&
                (!state.favorites.length ? (
                  <p role="status">Tocá el corazón de una radio para guardarla.</p>
                ) : (
                  <ul>
                    {state.favorites.map((item) => (
                      <StationRow
                        key={item.id}
                        item={item}
                        controls={controls}
                        detail={item.location}
                      />
                    ))}
                  </ul>
                ))}
              {results.map(({ city: c }) => (
                <button className="result" key={c.id} onClick={() => visit(c)}>
                  <Image src={c.image.src} alt="" width={66} height={44} />
                  <span>
                    {c.name}
                    <small>{c.country}</small>
                  </span>
                </button>
              ))}
              {panel && panel !== "Favoritas" && (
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
    </MotionConfig>
  );
}
function Credits({ cities }: { cities: City[] }) {
  return (
    <div className="credits">
      <p>
        Radio meteorológica de NOAA vía <a href="https://weatherradio.org/">GWES</a> y{" "}
        <a href="https://wxindex.org/api/">WeatherIndex</a>. Señal de{" "}
        <a href="https://fmactivachivil.com.ar/">FM Activa 90.5</a>. Al escuchar, el servidor de
        audio recibe tu IP. Metadatos de <a href="https://www.radio-browser.info/">Radio Browser</a>
        . Los horarios corresponden a la hora local. Las fotografías son ilustrativas.
      </p>
      <p>Fotos de Wikimedia Commons encuadradas con CSS y optimizadas para la web.</p>
      {cities.map(({ name, id, image }) => (
        <p key={id}>
          {name} · <a href={image.url}>{image.author}</a> ·{" "}
          {image.license ? (
            <a href={"https://creativecommons.org/licenses/" + image.license + "/"}>
              CC {image.license.replace("/", " ").toUpperCase()}
            </a>
          ) : (
            "Dominio público"
          )}
        </p>
      ))}
      <p>
        DM Sans · <a href="/fonts/DM-OFL.txt">SIL OFL</a>. Mapa con OpenFreeMap, OpenStreetMap y
        Mapzen.
      </p>
    </div>
  );
}
