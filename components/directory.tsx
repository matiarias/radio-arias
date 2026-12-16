"use client";
import { useEffect, useState } from "react";
import type { Listing } from "@/lib/directory";
import { FiHeart, FiCheck, FiRadio } from "react-icons/fi";
import { choice, type Choice } from "@/lib/preferences";
type Controls = {
  selected?: string;
  favorites: Choice[];
  pick: (s: Choice) => void;
  save: (s: Choice) => void;
};
export function StationRow({
  item,
  detail,

  controls,
}: {
  item: Choice;
  detail: string;

  controls: Controls;
}) {
  const active = item.id === controls.selected;
  const saved = controls.favorites.some((s) => s.id === item.id);
  return (
    <li className="row" data-selected={active}>
      <button
        className="station"
        aria-pressed={active}
        aria-label={"Seleccionar " + item.name}
        onClick={() => controls.pick(item)}
      >
        <span className="round">{active ? <FiCheck /> : <FiRadio />}</span>
        <span>
          <strong>{item.name}</strong>
          <small>{detail}</small>
        </span>
      </button>
      <button
        className="heart"
        aria-label={"Favorita " + item.name}
        aria-pressed={saved}
        onClick={() => controls.save(item)}
      >
        <FiHeart fill={saved ? "currentColor" : "none"} />
      </button>
    </li>
  );
}
const labels = {
  name: "Menciona la ciudad",
  nearby: "En un radio de 20 km",
  region: "Región",
  search: "Coincidencia por nombre",
};
function stationChoice(row: Listing, city?: string) {
  const region = [row.region, row.country].filter(Boolean).join(", ");
  return choice(row, row.match === "region" || !city ? region : city);
}

type Page = { items: Listing[]; next: number | null; partial?: boolean };
export function Directory({
  city,
  query,
  location,
  onQueue,
  controls,
}: {
  city?: string;
  query?: string;
  location?: string;
  onQueue?: (items: Choice[]) => void;
  controls: Controls;
}) {
  const [regional, setRegional] = useState(false);
  const [offset, setOffset] = useState(0);
  const [retry, setRetry] = useState(0);
  const [response, setResponse] = useState<{ url: string; page?: Page }>();
  const url =
    query !== undefined
      ? "/api/search?q=" + encodeURIComponent(query) + "&offset=" + offset
      : "/api/stations?city=" +
        city +
        "&scope=" +
        (regional ? "region" : "local") +
        "&offset=" +
        offset;
  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const res = await fetch(url, { signal: ctrl.signal });
          if (!res.ok) throw Error();
          const body = await res.json();
          const page = query === undefined ? body : body.stations;
          if (!page) throw Error();
          if (!ctrl.signal.aborted)
            setResponse({
              url,
              page: query === undefined ? page : { ...page, next: page.more ? offset + 20 : null },
            });
        } catch {
          if (!ctrl.signal.aborted) setResponse({ url });
        }
      },
      query === undefined ? 0 : 300,
    );
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [url, query, offset, retry]);
  const current = response?.url === url ? response : null;
  const page = current?.page;
  useEffect(() => {
    onQueue?.(page?.items.map((r) => stationChoice(r, location)) ?? []);
  }, [onQueue, page, location]);
  return (
    <section className="directory" aria-label="Directorio Radio Browser">
      <div className="flex flex-wrap justify-between items-center gap-1">
        <h3>
          {query !== undefined
            ? "Radios por nombre"
            : regional
              ? "FM de la región"
              : "FM de la zona"}
        </h3>
        {city && (
          <button
            className="link"
            onClick={() => {
              setRegional(!regional);
              setOffset(0);
            }}
          >
            {regional ? "Volver a la zona" : "Ampliar a la región"}
          </button>
        )}
      </div>
      <small>Radio Browser · Seleccioná una emisora y pulsá Play en Onda</small>
      {!current ? (
        <p role="status">Consultando emisoras…</p>
      ) : !page ? (
        <div role="status">
          Directorio no disponible.
          <button
            className="link"
            onClick={() => {
              setResponse(undefined);
              setRetry(retry + 1);
            }}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <>
          {page.partial && <p role="status">Resultados parciales. Una consulta no respondió.</p>}
          {!page.items.length && <p role="status">Sin candidatas FM en estos resultados.</p>}
          <ul>
            {page.items.map((r) => (
              <StationRow
                key={r.id}

                item={stationChoice(r, location)}
                controls={controls}
                detail={[
                  query || r.match === "region" ? r.region || r.country : labels[r.match],
                  r.explicit ? "FM" : "Posible FM",
                  r.frequency ? r.frequency.toFixed(1) + " MHz" : "",
                  r.checked ? "" : "Sin verificar",
                  r.secure === false ? "Sin enlace HTTPS compatible" : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            ))}
          </ul>
          <div className="flex justify-between">
            {offset > 0 && <button onClick={() => setOffset(0)}>Inicio</button>}
            {page.next !== null && (
              <button onClick={() => setOffset(page.next!)}>Más emisoras</button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
