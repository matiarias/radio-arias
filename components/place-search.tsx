import { useEffect, useState } from "react";
import { FiMapPin } from "react-icons/fi";
import { describe, type Place } from "@/lib/geography";

const pageSize = 20;
type PlacePage = { items: Place[]; total: number; offset: number };

export function PlaceSearch({
  query,
  select,
  exclude,
}: {
  exclude: string[];
  query: string;
  select: (p: Place) => void;
}) {
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<PlacePage>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const loading = !error && page?.offset !== offset;
  const hasMore = Boolean(page && page.offset + pageSize < page.total);

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const params = new URLSearchParams({
            q: query,
            offset: String(offset),
            limit: String(pageSize),
          });
          const response = await fetch("/api/locations?" + params, { signal: ctrl.signal });
          if (!response.ok) throw Error();
          const data: Omit<PlacePage, "offset"> = await response.json();
          if (ctrl.signal.aborted) return;

          setPage((previous) => {
            const items = new Map(previous?.items.map((place) => [place.id, place]));
            for (const place of data.items) items.set(place.id, place);
            return { items: [...items.values()], total: data.total, offset };
          });
        } catch {
          if (!ctrl.signal.aborted) setError(true);
        }
      },
      offset === 0 ? 300 : 0,
    );
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, offset, retry]);

  function loadMore() {
    if (loading) return;
    if (error) {
      setError(false);
      setRetry((attempt) => attempt + 1);
    } else if (hasMore) {
      setOffset((current) => current + pageSize);
    }
  }

  if (!page && !error) return <p role="status">Buscando en América…</p>;
  const items = page?.items.filter((place) => !exclude.includes(place.id)) ?? [];
  return (
    <section aria-labelledby="place-search-title">
      <h3 id="place-search-title" className="mt-4 text-accent">
        Más destinos de América
      </h3>
      {page && (
        <p>
          {page.total
            ? page.total.toLocaleString("es-AR") + " localidades en el índice"
            : "Sin coincidencias geográficas para este texto."}
        </p>
      )}
      <div aria-busy={loading}>
        {items.map((p) => (
          <button className="result" key={p.id} onClick={() => select(p)}>
            <FiMapPin aria-hidden="true" />
            <span>
              {p.name}
              <small>{describe(p)}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="sr-only" role="status">
        {loading
          ? "Cargando más localidades…"
          : page && offset > 0 && !error
            ? items.length + " localidades en la lista."
            : ""}
      </div>
      {error && <p role="status">No se pudo consultar el índice.</p>}
      {(hasMore || error || offset > 0) && (
        <button
          onClick={loadMore}
          aria-disabled={loading || (!hasMore && !error)}
          className="link aria-disabled:opacity-60"
        >
          {error
            ? "Reintentar"
            : loading
              ? "Cargando resultados…"
              : hasMore
                ? "Más resultados"
                : "Todos los resultados cargados"}
        </button>
      )}
    </section>
  );
}
