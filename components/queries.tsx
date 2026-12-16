"use client";
import { QueryClient, QueryClientProvider, queryOptions } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import type { Place } from "@/lib/geography";

export function Queries({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: false,
            retry: (count, error) => count === 0 && error instanceof TypeError,
            networkMode: "always",
          },
        },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

export async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

export function placeQuery(id: string) {
  return queryOptions({
    queryKey: ["place", id],
    queryFn: ({ signal }) => getJson<Place>("/api/locations?id=" + encodeURIComponent(id), signal),
    staleTime: 86400000,
  });
}

// Search components are keyed by text so a new term starts its own delay.
export function useSearchReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(timer);
  }, []);
  return ready;
}
