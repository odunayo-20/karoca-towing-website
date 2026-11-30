import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import type { PlacesResponse } from "@/app/api/places/route";
import type { LatLng, Place } from "@/lib/maps/config";

const MIN_QUERY_LENGTH = 3;
const TYPING_PAUSE_MS = 350;

async function fetchPlaces(params: Record<string, string>, signal?: AbortSignal): Promise<Place[]> {
  const response = await fetch(`/api/places?${new URLSearchParams(params)}`, { signal });
  const body = (await response.json()) as PlacesResponse;
  if ("error" in body) throw new Error(body.error);
  return body.places;
}

/** The nearest address to a map position, or null when there is none. */
export async function fetchPlaceAt(position: LatLng, locale: string): Promise<Place | null> {
  const [place] = await fetchPlaces({
    lat: position.lat.toFixed(6),
    lng: position.lng.toFixed(6),
    locale,
  });
  return place ?? null;
}

function useDebounced(value: string, delayMs: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

/** Address suggestions for the typed text, once the typing pauses. */
export function usePlaceSearch(text: string, locale: string, enabled: boolean) {
  const query = useDebounced(text.trim(), TYPING_PAUSE_MS);
  const active = enabled && query.length >= MIN_QUERY_LENGTH;

  const result = useQuery({
    queryKey: ["places", locale, query],
    queryFn: ({ signal }) => fetchPlaces({ q: query, locale }, signal),
    enabled: active,
  });

  return {
    places: active ? (result.data ?? []) : [],
    searching: active && result.isFetching,
    failed: active && result.isError,
    /** True once a search for the current text has finished. */
    settled: active && !result.isFetching && query === text.trim(),
  };
}
