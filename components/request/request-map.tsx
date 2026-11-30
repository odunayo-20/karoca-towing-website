"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { MapPin, MapPinOff } from "lucide-react";
import type { Map as MapLibreMap, MapLibreEvent, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

import type { Dictionary } from "@/lib/i18n/dictionary";
import {
  defaultMapCenter,
  mapStyleUrl,
  overviewZoom,
  reverseGeocodeDelayMs,
  streetZoom,
  type LatLng,
} from "@/lib/maps/config";
import { cn } from "@/lib/utils";

interface RequestMapProps {
  /** "pick": the customer moves the map under a fixed pin. "view": markers only. */
  mode: "pick" | "view";
  pickup: LatLng | null;
  destination: LatLng | null;
  /** Pick mode: the position under the pin once the customer stops moving the map. */
  onPick: (position: LatLng) => void;
  labels: Dictionary["requestPage"]["map"];
  className?: string;
}

function samePlace(a: LatLng, b: LatLng) {
  return Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5;
}

function markerElement(kind: "pickup" | "destination", title: string) {
  const element = document.createElement("div");
  element.title = title;
  element.className =
    kind === "pickup"
      ? "size-6 rounded-full border-4 border-ink bg-primary shadow-md"
      : "size-6 rounded-md border-4 border-ink bg-background shadow-md";
  return element;
}

/**
 * The request flow's map (MapLibre with OpenFreeMap tiles). The library is
 * loaded only when the map is shown, so other pages do not download it.
 */
export function RequestMap({ mode, pickup, destination, onPick, labels, className }: RequestMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // The latest props for the map's event handlers, which are attached once.
  const latest = useRef({ mode, onPick, pickup });
  useEffect(() => {
    latest.current = { mode, onPick, pickup };
  });

  useEffect(() => {
    let map: MapLibreMap | null = null;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    const element = container.current;
    if (!element) return;

    const resize = new ResizeObserver(() => map?.resize());
    resize.observe(element);

    import("maplibre-gl")
      .then(({ Map, NavigationControl, setWorkerUrl }) => {
        if (cancelled) return;
        // Bundled, MapLibre cannot find its worker next to itself, so the bundler
        // emits the worker file and we pass its URL.
        setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);
        const start = latest.current.pickup;
        map = new Map({
          container: element,
          style: mapStyleUrl,
          center: [(start ?? defaultMapCenter).lng, (start ?? defaultMapCenter).lat],
          zoom: start ? streetZoom : overviewZoom,
          attributionControl: { compact: true },
        });
        map.addControl(new NavigationControl({ showCompass: false }), "top-right");
        map.on("load", () => setReady(true));
        map.on("error", () => {
          if (!map?.loaded()) setFailed(true);
        });
        map.on("movestart", () => clearTimeout(settleTimer));
        map.on("moveend", (event: MapLibreEvent) => {
          // Only the customer's own moves (drag, zoom, keys) carry the input event;
          // moves made by code, including resizes, must not change the pickup.
          if (latest.current.mode !== "pick" || !event.originalEvent) return;
          settleTimer = setTimeout(() => {
            const center = map?.getCenter();
            if (center) latest.current.onPick({ lat: center.lat, lng: center.lng });
          }, reverseGeocodeDelayMs);
        });
        mapRef.current = map;
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
      clearTimeout(settleTimer);
      resize.disconnect();
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  // Pick mode: bring a position chosen elsewhere (search, device location) under the pin.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || mode !== "pick" || !pickup) return;
    const center = map.getCenter();
    if (samePlace({ lat: center.lat, lng: center.lng }, pickup)) return;
    map.flyTo(
      { center: [pickup.lng, pickup.lat], zoom: Math.max(map.getZoom(), streetZoom - 1) },
    );
  }, [ready, mode, pickup]);

  // View mode: markers for pickup and destination, both in view.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || mode !== "view") return;
    let markers: Marker[] = [];
    let cancelled = false;

    void import("maplibre-gl").then(({ Marker, LngLatBounds }) => {
      if (cancelled) return;
      const points = [
        pickup ? { kind: "pickup" as const, at: pickup, title: labels.pickup } : null,
        destination ? { kind: "destination" as const, at: destination, title: labels.destination } : null,
      ].filter((point) => point !== null);

      markers = points.map(({ kind, at, title }) =>
        new Marker({ element: markerElement(kind, title) }).setLngLat([at.lng, at.lat]).addTo(map),
      );
      if (points.length === 2) {
        const bounds = new LngLatBounds();
        for (const { at } of points) bounds.extend([at.lng, at.lat]);
        map.fitBounds(bounds, { padding: 56, maxZoom: streetZoom });
      } else if (points.length === 1) {
        map.easeTo({ center: [points[0].at.lng, points[0].at.lat], zoom: streetZoom - 1 });
      }
    });

    return () => {
      cancelled = true;
      for (const marker of markers) marker.remove();
    };
  }, [ready, mode, pickup, destination, labels.pickup, labels.destination]);

  return (
    <div
      role="region"
      aria-label={mode === "pick" ? labels.pickLabel : labels.viewLabel}
      className={cn("relative overflow-hidden rounded-2xl bg-muted", className)}
    >
      {/* MapLibre makes its container position: relative, so it fills by size, not insets. */}
      <div ref={container} className="size-full" />

      {failed ? (
        <p className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground">
          <MapPinOff aria-hidden="true" className="size-6" />
          {labels.unavailable}
        </p>
      ) : null}

      {mode === "pick" && !failed ? (
        <>
          <p className="pointer-events-none absolute inset-x-3 top-3 me-12 rounded-full bg-ink/90 px-3 py-1.5 text-center text-sm font-semibold text-ink-foreground">
            {labels.pinHint}
          </p>
          {/* The pin's tip marks the centre of the map. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center"
          >
            <span className="flex size-11 items-center justify-center rounded-full border-3 border-ink bg-primary shadow-lg">
              <MapPin className="size-5" />
            </span>
            <span className="h-3 w-0.5 bg-ink" />
          </span>
        </>
      ) : null}
    </div>
  );
}
