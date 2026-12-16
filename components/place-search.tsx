import { useInfiniteQuery } from "@tanstack/react-query";
import { getJson, useSearchReady } from "./queries";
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
  const ready = useSearchReady();
  const {
    data,
    isError: error,
    isFetching: loading,
    hasNextPage: hasMore,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["places", query],
    enabled: ready,
    initialPageParam: 0,
    queryFn: async ({ signal, pageParam: offset }) => {
      const params = new URLSearchParams({
        q: query,
        offset: String(offset),
        limit: String(pageSize),
      });
      const result = await getJson<Omit<PlacePage, "offset">>("/api/locations?" + params, signal);
      return { ...result, offset };
    },
    getNextPageParam: ({ offset, total }) =>
      offset + pageSize < total ? offset + pageSize : undefined,
    staleTime: 86400000,
  });
  const page = data?.pages.at(-1);
  const offset = page?.offset ?? 0;
  function loadMore() {
    if (loading) return;
    if (!page) void refetch();
    else if (hasMore) void fetchNextPage({ cancelRefetch: false });
  }
  if (!page && !error) return <p role="status">Buscando en América…</p>;
  const unique = new Map<string, Place>();
  for (const result of data?.pages ?? []) {
    for (const place of result.items) if (!exclude.includes(place.id)) unique.set(place.id, place);
  }
  const items = [...unique.values()];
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
