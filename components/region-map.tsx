import { useEffect, useRef, useState } from "react";
import type { City } from "@/lib/catalog";
import type { Map as MapGL, StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function RegionMap({
  cities,
  city,
  visit,
}: {
  cities: City[];
  city: City;
  visit: (c: City) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapGL | null>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Cargando mapa regional…");
  const [terrain, setTerrain] = useState(true);
  const [names, setNames] = useState(true);
  const select = useRef(visit);
  useEffect(() => {
    select.current = visit;
  }, [visit]);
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
          /^(water|landcover|landuse|boundary|place_(country|city|town|state))/.test(l.id),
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
        minZoom: 2,
        maxZoom: 10,
        pitch: 35,
        maxPitch: 50,
        renderWorldCopies: false,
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
        for (const c of cities) {
          const el = document.createElement("button");
          el.className = "marker";
          el.textContent = c.name;
          el.title = c.name + ", " + c.country;
          el.setAttribute("aria-label", c.name + ", " + c.country);
          el.onclick = () => select.current(c);
          new lib.Marker({ element: el }).setLngLat([c.longitude, c.latitude]).addTo(m);
          const refresh = () => {
            el.classList.toggle("dot", m.getZoom() < 5);
          };
          m.on("zoomend", refresh);
          refresh();
        }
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
                [-130, -45],
                [-51, 55],
              ],
              { padding: 20, pitch: 0, duration: 0 },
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
                if (l.type === "symbol")
                  m.setLayoutProperty(l.id, "visibility", names ? "none" : "visible");
              setNames(!names);
            }
          }}
        >
          Nombres
        </button>
      </div>
      <p role="status">{status}</p>
      <div className="map-grid">
        <div ref={container} className="geography" />
        <div className="city-list">
          {cities.map((c) => (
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
