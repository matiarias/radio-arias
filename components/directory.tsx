"use client";
import { useLanguage } from "./language";
import { useId, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getJson, useSearchReady } from "./queries";
import type { Listing } from "@/lib/directory";
import { FiHeart, FiCheck, FiRadio, FiPlay } from "react-icons/fi";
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
  const { t } = useLanguage();
  const detailId = useId();
  const active = item.id === controls.selected;
  const saved = controls.favorites.some((s) => s.id === item.id);
  return (
    <li className="row" data-selected={active}>
      <button
        className="station"
        aria-pressed={active}
        aria-describedby={detailId}
        aria-label={t("Escuchar emisora") + " " + item.name}
        onClick={() => controls.pick(item)}
      >
        <span className="round" aria-hidden="true">
          {active ? (
            <FiCheck />
          ) : (
            <>
              <FiRadio className="antenna" />
              <FiPlay className="tune" fill="currentColor" />
            </>
          )}
        </span>
        <span>
          <strong>{item.name}</strong>
          <small id={detailId}>{detail}</small>
        </span>
      </button>
      <button
        className="heart"
        aria-label={t("Favorita") + " " + item.name}
        aria-pressed={saved}
        onClick={() => controls.save(item)}
      >
        <FiHeart />
      </button>
    </li>
  );
}
const labels = {
  name: "Menciona la ciudad",
  nearby: "Zona cercana",
  region: "Región",
  search: "Coincidencia por nombre",
} as const;
function stationChoice(row: Listing, city?: string) {
  const region = [row.region, row.country].filter(Boolean).join(", ");
  return choice(row, row.area ?? (row.match === "region" || !city ? region : city));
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
  const { t, area } = useLanguage();
  const [regional, setRegional] = useState(false);
  const [offset, setOffset] = useState(0);
  const ready = useSearchReady();
  const url =
    query !== undefined
      ? "/api/search?q=" + encodeURIComponent(query) + "&offset=" + offset
      : "/api/stations?city=" +
        city +
        "&scope=" +
        (regional ? "region" : "local") +
        "&offset=" +
        offset;
  const {
    data: page,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["directory", url],
    enabled: query === undefined || ready,
    queryFn: async ({ signal }): Promise<Page> => {
      if (query === undefined) return getJson<Page>(url, signal);
      const { stations } = await getJson<{ stations: { items: Listing[]; more: boolean } | null }>(
        url,
        signal,
      );
      if (!stations) throw Error("Directorio no disponible");
      return { items: stations.items, next: stations.more ? offset + 20 : null };
    },
    staleTime: (entry) => (entry.state.data?.partial ? 0 : 60000),
  });
  useEffect(() => {
    onQueue?.(page?.items.map((r) => stationChoice(r, location)) ?? []);
  }, [onQueue, page, location]);
  return (
    <section className="directory" aria-label={t("Directorio Radio Browser")}>
      <div className="directory-heading">
        <h3>
          {query !== undefined
            ? t("Radios por nombre")
            : regional
              ? t("FM de la región")
              : t("FM de la zona")}
        </h3>
        {city && (
          <button
            className="link"
            onClick={() => {
              setRegional(!regional);
              setOffset(0);
            }}
          >
            {regional ? t("Volver a la zona") : t("Ampliar a la región")}
          </button>
        )}
      </div>
      <small>{t("Radio Browser · Tocá una emisora para escucharla")}</small>
      {isPending ? (
        <p role="status">{t("Consultando emisoras…")}</p>
      ) : !page ? (
        <div role="status">
          {t("Directorio no disponible.")}{" "}
          <button
            className="link"
            onClick={() => {
              void refetch();
            }}
          >
            {t("Reintentar")}
          </button>
        </div>
      ) : (
        <>
          {page.partial && (
            <p role="status">{t("Resultados parciales. Una consulta no respondió.")}</p>
          )}
          {!page.items.length && <p role="status">{t("Sin candidatas FM en estos resultados.")}</p>}
          <ul>
            {page.items.map((r) => (
              <StationRow
                key={r.id}

                item={stationChoice(r, location)}
                controls={controls}
                detail={[
                  query || r.match === "region"
                    ? area(r.region || r.country || "")
                    : r.area
                      ? area(r.area)
                      : t(labels[r.match]),
                  r.explicit ? "FM" : t("Posible FM"),
                  r.frequency ? r.frequency.toFixed(1) + " MHz" : "",
                  r.checked ? "" : t("Sin verificar"),
                  r.secure === false ? t("Sin enlace HTTPS compatible") : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            ))}
          </ul>
          <div className="flex justify-between">
            {offset > 0 && <button onClick={() => setOffset(0)}>{t("Inicio")}</button>}
            {page.next !== null && (
              <button onClick={() => setOffset(page.next!)}>{t("Más emisoras")}</button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
