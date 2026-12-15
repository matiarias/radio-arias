"use client";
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
  FiSkipBack,
  FiSkipForward,
  FiPlay,
  FiSquare,
  FiActivity,
} from "react-icons/fi";
import dynamic from "next/dynamic";
import { neighbors, search, type Catalog, type City, type Station } from "@/lib/catalog";
import { reducer, restore, serialize, storageKey } from "@/lib/preferences";
import { PlaceSearch } from "./place-search";
import { Directory } from "./directory";
import { featured, describe, type Place } from "@/lib/geography";
const RegionMap = dynamic(() => import("./region-map"), {
  ssr: false,
  loading: () => <p>Preparando el mapa…</p>,
});
type Panel = "Buscar" | "Favoritas" | "Mapa" | "Créditos" | "Ciudades";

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
function PlayIcon({ on }: { on: boolean }) {
  return on ? <FiSquare fill="currentColor" /> : <FiPlay fill="currentColor" />;
}

export function Horizon({ catalog: { cities } }: { catalog: Catalog }) {
  const [state, dispatch] = useReducer(reducer, {
    ...restore(cities),
    ready: false,
    active: false,
  });
  const [panel, setPanel] = useState<Panel>();
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const restoringRef = useRef(false);
  const [extra, setExtra] = useState<City>();
  const city = extra ?? cities.find((c) => c.id === state.city)!;
  const destinations = extra ? [extra, ...cities] : cities;
  function selectPlace(p: Place) {
    const known = cities.find((c) => featured[c.id] === p.id);
    if (known) return visit(known);
    restoringRef.current = false;
    dialog.current?.close();
    try {
      localStorage.setItem("arias.location", p.id);
    } catch {}
    setExtra({
      id: p.id,
      name: p.name,
      country: describe(p),
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timeZone,
      image: { src: "", license: "", author: "", url: "" },
      stations: [],
    });
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  const source = cities.find((c) => c.stations.some((s) => s.id === state.station))!;
  const current = source.stations.find((s) => s.id === state.station)!;
  const selected = city === source ? current : city.stations[0];
  const results =
    panel === "Favoritas"
      ? cities.flatMap((c) =>
          c.stations
            .filter((s) => state.favorites.includes(s.id))
            .map((station) => ({ city: c, station })),
        )
      : search(cities, query);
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
                stations: [],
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
  function visit(destination: City) {
    restoringRef.current = false;
    dialog.current?.close();
    setExtra(destination.image.src ? undefined : destination);
    try {
      if (destination.image.src) localStorage.removeItem("arias.location");
    } catch {}
    dispatch({ type: "visit", id: destination.id });
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function tune(station: Station) {
    dispatch({ type: "tune", id: station.id });
  }
  function choose(destination: City, station?: Station) {
    visit(destination);
    if (station) tune(station);
  }
  const playingHere = state.active && city === source;
  const nearby = Array.from({ length: Math.min(3, cities.length - 1) }, (_, i) =>
    neighbors(cities, extra ? cities[cities.length - 1] : city, i + 1),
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
            <button className="demo" onClick={() => open("Créditos")}>
              Demo sin audio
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
              className="absolute inset-0"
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
                  onClick={() => (selected ? tune(selected) : open("Buscar"))}
                >
                  {selected ? <PlayIcon on={playingHere} /> : <FiSearch />}
                  {!selected ? "Buscar ciudad" : playingHere ? "Detener" : "Sintonizar"}
                </motion.button>
                <button onClick={() => open("Mapa")}>
                  <FiMap />
                  Ver mapa
                </button>
              </div>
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
                {extra ? "Radios locales" : "Radios de muestra"}
              </h2>

              <ul>
                {city.stations.map((s) => {
                  const fav = state.favorites.includes(s.id),
                    chosen = s.id === state.station,
                    on = chosen && state.active;
                  return (
                    <li className="row" key={s.id} data-selected={chosen}>
                      <button
                        className="station"
                        onClick={() => tune(s)}
                        aria-label={
                          (on ? "Detener " : "Sintonizar ") + s.name + " " + s.frequency + " FM"
                        }
                      >
                        <span className="round">
                          <PlayIcon on={on} />
                        </span>
                        <strong>{s.name}</strong>
                        <small>{s.frequency.toFixed(1)} FM</small>
                      </button>
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        className="heart"
                        aria-pressed={fav}
                        aria-label={"Favorita " + s.name}
                        onClick={() => dispatch({ type: "favorite", id: s.id })}
                      >
                        <FiHeart fill={fav ? "currentColor" : "none"} />
                      </motion.button>
                    </li>
                  );
                })}
              </ul>
              <Directory key={city.id} city={featured[city.id] ?? city.id} />
            </section>
            <section>
              <div className="flex justify-between items-center">
                <h2>A esta hora, en otra ciudad</h2>
                <button className="link" onClick={() => open("Ciudades")}>
                  Ver todas
                </button>
              </div>
              <div className="tiles">
                {nearby.map((c) => (
                  <button key={c.id} className="tile" onClick={() => visit(c)}>
                    <Image fill sizes="(max-width: 820px) 42vw, 18vw" alt="" src={c.image.src} />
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
            <span>Radio Arias · Simulación sin audio</span>
            <button onClick={() => open("Créditos")}>Créditos y fuentes</button>
          </div>
        </main>
        <footer>
          <div className="wrap dock">
            <button
              className="origin"
              onClick={() => visit(source)}
              aria-label={"Volver a " + source.name + ", " + current.name}
            >
              <FiActivity />
              <span>
                <b>
                  {current.name} · {current.frequency.toFixed(1)}
                </b>
                <small>
                  {source.name} · {state.active ? "Simulando" : "En pausa"}
                </small>
              </span>
            </button>
            <div className="transport flex items-center">
              <button
                aria-label="Emisora anterior"
                disabled={source.stations.length === 1}
                onClick={() => tune(neighbors(source.stations, current, -1))}
              >
                <FiSkipBack fill="currentColor" />
              </button>
              <button
                className="primary play"
                data-on={state.active}
                aria-label={state.active ? "Detener simulación" : "Simular reproducción"}
                onClick={() => tune(current)}
              >
                <PlayIcon on={state.active} />
              </button>
              <button
                aria-label="Emisora siguiente"
                disabled={source.stations.length === 1}
                onClick={() => tune(neighbors(source.stations, current, 1))}
              >
                <FiSkipForward fill="currentColor" />
              </button>
            </div>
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
          {state.active ? "Simulación activa" : "En pausa"} · {current.name}, {source.name}.
          Explorando {city.name}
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
          {panel === "Créditos" ? (
            <Credits cities={cities} />
          ) : panel === "Mapa" ? (
            <RegionMap cities={destinations} city={city} visit={visit} />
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
              {panel === "Favoritas" && !results.length && (
                <p role="status">{"Tocá el corazón de una radio para guardarla."}</p>
              )}
              {results.map(({ city: c, station }) => (
                <button
                  className="result"
                  key={station?.id ?? c.id}
                  onClick={() => choose(c, station)}
                >
                  <Image src={c.image.src} alt="" width={66} height={44} />
                  <span>
                    {station ? station.name + " · " + station.frequency + " FM" : c.name}
                    <small>
                      {station ? "Muestra · " + c.name + " · " : ""}
                      {c.country}
                    </small>
                  </span>
                  {station && <PlayIcon on={state.active && station.id === state.station} />}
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
                    <Directory key={"radios-" + query} query={query.trim()} />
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
        Demostración sin audio. Emisoras y frecuencias de muestra inspiradas en{" "}
        <a href="https://www.radio-browser.info/">Radio Browser</a>. Los horarios corresponden a la
        hora local. Las fotografías son ilustrativas.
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
        Manrope · <a href="/fonts/OFL.txt">SIL OFL</a>. Mapa con OpenFreeMap, OpenStreetMap y
        Mapzen.
      </p>
    </div>
  );
}
