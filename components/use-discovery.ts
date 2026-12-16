import { useState, useEffect, useRef, useCallback } from "react";
import type { City } from "@/lib/catalog";
import type { CoverageIndex } from "@/lib/geography";
import { asCity, closest, itinerary } from "@/lib/discovery";

export function discoverySeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0];
}
export function useDiscovery(cities: City[], choose: (city: City) => void) {
  const [route, setRoute] = useState(cities);
  const [home, setHome] = useState(cities[0]);
  const [notice, notify] = useState("");
  const [auto, setAuto] = useState(true);
  const request = useRef(0);
  const callback = useRef(choose);
  const [coverage, setCoverage] = useState<CoverageIndex | null>();
  const routeSeed = useRef(0);
  useEffect(() => {
    callback.current = choose;
  }, [choose]);
  useEffect(() => {
    const ctrl = new AbortController();
    routeSeed.current = discoverySeed();
    fetch("/coverage.json", { signal: ctrl.signal })
      .then((response) => {
        if (!response.ok) throw Error("Coverage unavailable");
        return response.json();
      })
      .then((data) => {
        if (ctrl.signal.aborted) return;
        const index = Array.isArray(data.points) ? (data as CoverageIndex) : null;
        setCoverage(index);
        setRoute(itinerary(cities, index?.points ?? [], routeSeed.current));
      })
      .catch(() => {
        if (!ctrl.signal.aborted) {
          setCoverage(null);
          setRoute(itinerary(cities, [], routeSeed.current));
        }
      });
    return () => ctrl.abort();
  }, [cities]);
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
    const message = (s: string) => {
      if (token === request.current) notify(s);
    };
    if (!navigator.geolocation)
      return message("Ubicación no disponible. Podés buscar otra ciudad.");
    message("Buscando tu ciudad…");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        if (token !== request.current) return;
        try {
          const data = await fetch("/api/coordinates");
          if (!data.ok) throw Error();
          const id = closest(await data.json(), coords.latitude, coords.longitude);
          if (!id)
            return message("No encontramos una localidad cercana. Elegí una ciudad en Buscar.");
          const result = await fetch("/api/locations?id=" + encodeURIComponent(id));
          if (!result.ok) throw Error();
          const place = await result.json();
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
  }, [cities]);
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
    let enabled = true;
    try {
      enabled = localStorage.getItem("arias.auto") !== "false";
    } catch {}
    const timer = setTimeout(() => {
      setAuto(enabled);
      if (enabled) locate();
    }, 0);
    return () => {
      clearTimeout(timer);
      invalidate();
    };
  }, [locate]);
  return { notice, auto, configure, locate, cancel, route, home, shuffle, coverage };
}
