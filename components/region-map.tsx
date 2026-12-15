import { describe, type Place } from "@/lib/geography";
import { normalize } from "@/lib/catalog";
type Spot = Place & { count: number };
import { useEffect, useRef, useState } from "react";
import type { City } from "@/lib/catalog";
import type { Map as MapGL, StyleSpecification, ExpressionSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function RegionMap({
  cities,
  city,
  visit,
  selectPlace,
}: {
  cities: City[];
  city: City;
  visit: (c: City) => void;
  selectPlace: (p: Place) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapGL | null>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Cargando mapa regional…");
  const [terrain, setTerrain] = useState(true);
  const [names, setNames] = useState(true);
  const select = useRef(selectPlace);
  const [coverage, setCoverage] = useState<{ points: Spot[]; date: string }>();
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("");
  const [visible, setVisible] = useState<Spot[]>([]);
  const [limit, setLimit] = useState(30);
  useEffect(() => {
    select.current = selectPlace;
  }, [selectPlace]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/coverage.json", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        if (!controller.signal.aborted) setCoverage(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);
  const options = filter
    ? (coverage?.points.filter((p) =>
        normalize(p.name + " " + describe(p)).includes(normalize(filter)),
      ) ?? [])
    : visible;
  useEffect(() => {
    const m = map.current;
    if (!ready || !m || !coverage) return;
    const points = coverage.points;
    const source = "fm";
    m.addSource(source, {
      type: "geojson",
      cluster: true,
      clusterRadius: 48,
      clusterMaxZoom: 9,
      clusterProperties: { total: ["+", ["get", "count"]] },
      data: {
        type: "FeatureCollection",
        features: points.map((p, index) => ({
          type: "Feature",
          geometry: { type: "Point", coordinates: [p.longitude, p.latitude] },
          properties: { index, count: p.count, name: p.name },
        })),
      },
    });
    const count: ExpressionSpecification = ["coalesce", ["get", "total"], ["get", "count"]];
    const radius: ExpressionSpecification = ["step", count, 8, 2, 11, 10, 13, 100, 16];
    for (const [id, scale, color, blur, opacity] of [
      ["halo", 2.5, "#658aff", 0.9, 0.86],
      ["glow", 1.5, "#72d7ff", 0.65, 0.94],
      ["lights", 1, "#d7f7ff", 0, 1],
    ] as const) {
      m.addLayer({
        id,
        source,
        type: "circle",
        paint: {
          "circle-radius": ["*", scale, radius],
          "circle-color": color,
          "circle-blur": blur,
          "circle-opacity": opacity,
        },
      });
    }
    m.addLayer({
      id: "numbers",
      type: "symbol",
      source,
      layout: {
        "text-field": ["to-string", count],
        "text-size": 11,
        "text-font": ["Noto Sans Regular"],
        "text-allow-overlap": true,
      },
      paint: { "text-color": "#0e1749" },
    });
    m.addLayer({
      id: "localities",
      source,
      type: "symbol",
      minzoom: 6,
      filter: ["all", ["!", ["has", "point_count"]], ["!=", ["get", "name"], city.name]],
      layout: {
        "text-field": ["get", "name"],
        "text-size": 12,
        "text-font": ["Noto Sans Regular"],
        "text-offset": [0, 1.6],
        "text-anchor": "top",
      },
      paint: { "text-color": "#eff3ff", "text-halo-color": "#0d142f", "text-halo-width": 2 },
    });
    const refresh = () => {
      const bounds = m.getBounds();
      setVisible(points.filter((p) => bounds.contains([p.longitude, p.latitude])));
      setLimit(30);
    };
    refresh();
    m.on("moveend", refresh);
    m.on("mouseenter", "lights", () => {
      m.getCanvas().style.cursor = "pointer";
    });
    m.on("mouseleave", "lights", () => {
      m.getCanvas().style.cursor = "";
    });
    m.on("click", "lights", (event) => {
      const f = event.features?.[0];
      if (!f || f.geometry.type !== "Point") return;
      if (f.properties.cluster) {
        const [lng, lat] = f.geometry.coordinates;
        m.easeTo({
          center: [lng, lat],
          zoom: Math.min(10, m.getZoom() + 2),
          duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450,
        });
      } else select.current(points[f.properties.index]);
    });
    return () => {
      m.off("moveend", refresh);
    };
  }, [ready, coverage, city.name]);
  useEffect(() => {
    const node = container.current!;
    const abort = new AbortController();
    let disposed = false;
    const failure = () => {
      if (!disposed) setStatus("Mapa sin conexión o incompleto. Elegí una ciudad en la lista.");
    };
    async function initialize() {
      if (!window.WebGL2RenderingContext) return failure();
      const [lib, res] = await Promise.all([
        import("maplibre-gl"),
        fetch("https://tiles.openfreemap.org/styles/dark", { signal: abort.signal }),
      ]);
      if (!res.ok) throw Error("Mapa no disponible");
      const style: StyleSpecification = await res.json();
      if (disposed) return;
      style.layers = style.layers.filter(
        (l) =>
          l.type === "background" ||
          l.type === "raster" ||
          /^(water|landcover|landuse|boundary|place_(country|city|town|village|state))/.test(l.id),
      );
      for (const l of style.layers) {
        if (l.type === "background") l.paint = { "background-color": "#252e50" };
        if (l.type === "fill" && l.id === "water") l.paint = { "fill-color": "#111937" };
        if (l.type === "fill" && l.id.startsWith("land"))
          l.paint = { "fill-color": "#213854", "fill-opacity": 0.55 };
        if (l.type === "symbol") {
          if (l.layout) delete l.layout["icon-image"];
          l.paint = {
            "text-color": "#d5ddff",
            "text-halo-color": "#10152a",
            "text-halo-width": 1.4,
          };
        }
      }
      lib.setWorkerUrl("/map-worker.mjs");
      const m = new lib.Map({
        container: node,
        style,
        center: [city.longitude, city.latitude],
        zoom: 8,
        minZoom: 0,
        maxZoom: 10,
        pitch: 35,
        maxPitch: 50,
        renderWorldCopies: true,
      });
      map.current = m;
      m.addControl(new lib.NavigationControl({ visualizePitch: true }));
      m.on("error", failure);
      m.once("load", () => {
        if (disposed) return;
        const elevation = {
          type: "raster-dem" as const,
          encoding: "terrarium" as const,
          tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
          tileSize: 256,
          maxzoom: 10,
          attribution:
            '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen Terrain</a>',
        };
        m.addSource("terrain", elevation);
        m.addSource("slopes", { ...elevation });
        m.addLayer(
          {
            id: "relief",
            source: "slopes",
            type: "hillshade",
            paint: {
              "hillshade-highlight-color": "#adaae8",
              "hillshade-shadow-color": "#060d28",
              "hillshade-exaggeration": 0.76,
            },
          },
          style.layers.find((l) => l.type === "symbol")?.id,
        );
        m.setTerrain({ source: "terrain", exaggeration: 1.45 });
        const anchor = document.createElement("span");
        anchor.className = "map-origin";
        anchor.textContent = city.name;
        m.on("zoom", () => {
          anchor.hidden = m.getZoom() < 5 || node.dataset.hide === "yes";
        });
        new lib.Marker({ element: anchor, offset: [0, -33] })
          .setLngLat([city.longitude, city.latitude])
          .addTo(m);
        setStatus("");
        setReady(true);
      });
    }
    initialize().catch(failure);
    return () => {
      disposed = true;
      abort.abort();
      map.current?.remove();
      map.current = null;
    };
  }, [cities, city]);
  return (
    <>
      <div className="layers flex flex-wrap gap-2">
        <button
          disabled={!ready}
          onClick={() =>
            map.current?.fitBounds(
              [
                [-169, -56],
                [-33, 73],
              ],
              { padding: 20, bearing: 0, pitch: 0, duration: 0 },
            )
          }
        >
          América
        </button>
        <button
          disabled={!ready}
          aria-pressed={terrain}
          onClick={() => {
            map.current?.setTerrain(terrain ? null : { source: "terrain", exaggeration: 1.45 });
            map.current?.setLayoutProperty("relief", "visibility", terrain ? "none" : "visible");
            setTerrain(!terrain);
          }}
        >
          Relieve
        </button>
        <button
          disabled={!ready}
          aria-pressed={names}
          onClick={() => {
            const m = map.current;
            if (m) {
              for (const l of m.getStyle().layers)
                if (l.type === "symbol" && l.id !== "numbers")
                  m.setLayoutProperty(l.id, "visibility", names ? "none" : "visible");
              m.getContainer().dataset.hide = names ? "yes" : "no";
              const anchor = m.getContainer().querySelector<HTMLElement>(".map-origin");
              if (anchor) anchor.hidden = names || m.getZoom() < 5;
              setNames(!names);
            }
          }}
        >
          Nombres
        </button>
      </div>
      <p role="status">{status}</p>
      <p className="legend">
        {failed
          ? "Sin datos de cobertura."
          : coverage
            ? "Cada luz agrupa posibles FM cerca de una localidad. Los números cuentan fichas, no señales en vivo. Datos del " +
              coverage.date +
              "."
            : "Buscando FM…"}
      </p>
      <div className="map-grid">
        <div ref={container} className="geography" />
        <div className="city-list">
          <input
            type="search"
            aria-label="Filtrar luces"
            placeholder="Buscar entre las luces…"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setLimit(30);
            }}
          />
          {options.slice(0, limit).map((p) => (
            <button key={p.id} className="result" onClick={() => selectPlace(p)}>
              <span>
                {p.name} · {p.count} FM<small>{describe(p)}</small>
              </span>
            </button>
          ))}
          {options.length > limit && (
            <button onClick={() => setLimit((n) => n + 30)}>Ver más</button>
          )}
          {!options.length && <p>{filter ? "Sin coincidencias" : "Sin luces en esta vista"}</p>}
          {!filter && <h3>Destinos destacados</h3>}
          {!filter &&
            cities.map((c) => (
              <button className="result" key={c.id} onClick={() => visit(c)}>
                <span>
                  {c.name}
                  <small>{c.country}</small>
                </span>
              </button>
            ))}
        </div>
      </div>
    </>
  );
}
