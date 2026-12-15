import { useEffect, useState } from "react";
import { FiMapPin } from "react-icons/fi";
import { describe, type Place } from "@/lib/geography";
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
  const [page, setPage] = useState<{ items: Place[]; total: number }>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/locations?" + new URLSearchParams({ q: query, offset: String(offset) }),
          { signal: ctrl.signal },
        );
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!ctrl.signal.aborted) setPage(data);
      } catch {
        if (!ctrl.signal.aborted) setError(true);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, offset]);
  function move(n: number) {
    setPage(undefined);
    setError(false);
    setOffset(n);
  }
  if (error) return <p role="status">No se pudo consultar el índice. Volvé a buscar.</p>;
  if (!page) return <p role="status">Buscando en América…</p>;
  const items = page.items.filter((p) => !exclude.includes(p.id));
  return (
    <section>
      <h3 className="mt-4 text-accent">Más destinos de América</h3>
      <p role="status">
        {page.total
          ? page.total.toLocaleString("es-AR") + " localidades en el índice"
          : "Sin coincidencias geográficas para este texto."}
      </p>
      {items.map((p) => (
        <button className="result" key={p.id} onClick={() => select(p)}>
          <FiMapPin />
          <span>
            {p.name}
            <small>{describe(p)}</small>
          </span>
        </button>
      ))}
      <div className="flex justify-between">
        {offset > 0 && <button onClick={() => move(offset - 20)}>Anterior</button>}
        {offset + 20 < page.total && (
          <button onClick={() => move(offset + 20)}>Más resultados</button>
        )}
      </div>
    </section>
  );
}
