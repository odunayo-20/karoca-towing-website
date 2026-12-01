"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { MapPinOff } from "lucide-react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { fill } from "@/lib/admin/i18n/config";
import { useAdminT } from "@/lib/admin/i18n/provider";
import { defaultMapCenter, mapStyleUrl, overviewZoom, streetZoom } from "@/lib/maps/config";
import { cn } from "@/lib/utils";

export interface MapJob {
  id: string;
  reference: number;
  lat: number;
  lng: number;
  tone: "amber" | "blue" | "green" | "red" | "grey";
  /** Where choosing this job on the map goes. */
  href: string;
}

const dotClass: Record<MapJob["tone"], string> = {
  amber: "bg-primary",
  blue: "bg-blue-600",
  green: "bg-green-600",
  red: "bg-destructive",
  grey: "bg-muted-foreground",
};

/**
 * Live map of jobs for the dispatcher and business screens (MapLibre with
 * OpenFreeMap tiles). Each job is a button, so the map can be used by keyboard.
 */
export function JobsMap({
  jobs,
  selectedId,
  label,
  className,
}: {
  jobs: MapJob[];
  selectedId: string | null;
  label: string;
  className?: string;
}) {
  const router = useRouter();
  const m = useAdminT().jobs.map;
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const fitted = useRef(false);

  useEffect(() => {
    let map: MapLibreMap | null = null;
    let cancelled = false;
    const element = container.current;
    if (!element) return;
    const resize = new ResizeObserver(() => map?.resize());
    resize.observe(element);

    import("maplibre-gl")
      .then(({ Map, NavigationControl, setWorkerUrl }) => {
        if (cancelled) return;
        setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);
        map = new Map({
          container: element,
          style: mapStyleUrl,
          center: [defaultMapCenter.lng, defaultMapCenter.lat],
          zoom: overviewZoom,
          attributionControl: { compact: true },
        });
        map.addControl(new NavigationControl({ showCompass: false }), "top-right");
        map.on("load", () => setReady(true));
        map.on("error", () => {
          if (!map?.loaded()) setFailed(true);
        });
        mapRef.current = map;
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
      resize.disconnect();
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  // Markers follow the list; the map moves to the chosen job, or fits all of them once.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    let markers: Marker[] = [];
    let cancelled = false;

    void import("maplibre-gl").then(({ Marker, LngLatBounds }) => {
      if (cancelled) return;
      markers = jobs.map((job) => {
        const element = document.createElement("button");
        element.type = "button";
        element.setAttribute("aria-label", fill(m.marker, { reference: job.reference }));
        element.className = cn(
          "flex size-7 items-center justify-center rounded-full border-2 border-ink text-[10px] font-bold text-ink shadow-md focus-visible:ring-3 focus-visible:ring-ring",
          dotClass[job.tone],
          job.id === selectedId && "size-9 ring-4 ring-ink/30",
        );
        element.addEventListener("click", () => router.replace(job.href, { scroll: false }));
        return new Marker({ element }).setLngLat([job.lng, job.lat]).addTo(map);
      });

      const selected = jobs.find((job) => job.id === selectedId);
      if (selected) {
        map.easeTo({ center: [selected.lng, selected.lat], zoom: Math.max(map.getZoom(), streetZoom - 2) });
      } else if (!fitted.current && jobs.length > 0) {
        fitted.current = true;
        const bounds = new LngLatBounds();
        for (const job of jobs) bounds.extend([job.lng, job.lat]);
        map.fitBounds(bounds, { padding: 56, maxZoom: streetZoom - 2, duration: 0 });
      }
    });

    return () => {
      cancelled = true;
      for (const marker of markers) marker.remove();
    };
  }, [ready, jobs, selectedId, router, m]);

  return (
    <div role="region" aria-label={label} className={cn("relative overflow-hidden rounded-2xl bg-muted", className)}>
      <div ref={container} className="size-full" />
      {failed ? (
        <p className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground">
          <MapPinOff aria-hidden="true" className="size-6" />
          {m.failed}
        </p>
      ) : null}
    </div>
  );
}
