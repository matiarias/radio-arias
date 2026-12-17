import type { Message } from "@/lib/messages";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson, placeQuery } from "./queries";
import type { PositionRow } from "@/lib/discovery";
import { useState, useEffect, useRef, useCallback } from "react";
import type { City } from "@/lib/catalog";
import type { CoverageIndex } from "@/lib/geography";
import { asCity, closest, itinerary } from "@/lib/discovery";

export function discoverySeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0];
}
export function useDiscovery(cities: City[], choose: (city: City) => void, direct = false) {
  const [route, setRoute] = useState(cities);
  const [home, setHome] = useState(cities[0]);
  const [notice, notify] = useState<Message | "">("");
  const [auto, setAuto] = useState(false);
  const [tilesReady, setTilesReady] = useState(false);
  const request = useRef(0);
  const callback = useRef(choose);
  const client = useQueryClient();
  const index = useQuery({
    queryKey: ["coverage"],
    queryFn: ({ signal }) => getJson<CoverageIndex>("/coverage.json", signal),
    staleTime: Infinity,
  });
  const coverage = index.isPending
    ? undefined
    : Array.isArray(index.data?.points)
      ? index.data
      : null;
  const routeSeed = useRef(0);
  useEffect(() => {
    callback.current = choose;
  }, [choose]);
  useEffect(() => {
    if (coverage === undefined) return;
    routeSeed.current = discoverySeed();
    setRoute(itinerary(cities, coverage?.points ?? [], routeSeed.current));
    setTilesReady(true);
  }, [cities, coverage]);
  function shuffle() {
    routeSeed.current = discoverySeed();
    setRoute(itinerary(cities, coverage?.points ?? [], routeSeed.current));
  }
  function invalidate() {
    request.current += 1;
  }
  function cancel() {
    invalidate();
    notify("");
  }
  const locate = useCallback(() => {
    const token = ++request.current;
    const message = (s: Message) => {
      if (token === request.current) notify(s);
    };
    if (!navigator.geolocation)
      return message("Ubicación no disponible. Podés buscar otra ciudad.");
    message("Buscando tu ciudad…");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        if (token !== request.current) return;
        try {
          const rows = await client.fetchQuery({
            queryKey: ["coordinates"],
            queryFn: ({ signal }) => getJson<PositionRow[]>("/api/coordinates", signal),
            staleTime: 86400000,
          });
          if (token !== request.current) return;
          const id = closest(rows, coords.latitude, coords.longitude);
          if (!id)
            return message("No encontramos una localidad cercana. Elegí una ciudad en Buscar.");
          const place = await client.fetchQuery(placeQuery(id));
          if (token === request.current) {
            const destination = asCity(place, cities);
            setHome(destination);
            callback.current(destination);
            notify("");
          }
        } catch {
          message("No pudimos identificar tu ciudad. Podés buscarla por nombre.");
        }
      },
      () => message("Ubicación no disponible. Podés elegir una ciudad en Buscar."),
      { timeout: 8000, maximumAge: 300000, enableHighAccuracy: false },
    );
  }, [cities, client]);
  function configure(enabled: boolean) {
    setAuto(enabled);
    try {
      localStorage.setItem("arias.auto", String(enabled));
    } catch {}
    if (enabled) locate();
    else {
      setHome(cities[0]);
      cancel();
    }
  }
  useEffect(() => {
    // Never trigger a permission prompt on arrival. A direct city URL wins over location.
    let preference: string | null = null;
    try {
      preference = localStorage.getItem("arias.auto");
    } catch {}
    const token = ++request.current;
    async function initialize() {
      const permission = await navigator.permissions
        ?.query({ name: "geolocation" })
        .catch(() => null);
      if (token !== request.current) return;
      const enabled =
        preference === "true" || (preference === null && permission?.state === "granted");
      setAuto(enabled);
      if (!direct && enabled && permission?.state === "granted") locate();
    }
    void initialize();
    return invalidate;
  }, [locate, direct]);
  return { notice, auto, configure, locate, cancel, route, home, shuffle, coverage, tilesReady };
}
