import { useSyncExternalStore } from "react";

import type { LatLng } from "@/lib/maps/config";

export interface DevicePosition {
  position: LatLng;
  /** Radius in metres within which the real position lies. */
  accuracy: number;
}

export type GeolocationFailure = "denied" | "unavailable";

const noSubscription = () => () => {};

/** False during server rendering, so location buttons only appear where they can work. */
export function useGeolocationSupported() {
  return useSyncExternalStore(
    noSubscription,
    () => "geolocation" in navigator,
    () => false,
  );
}

/** Asks the device for its position; rejects with a `GeolocationFailure`. */
export function locateDevice(): Promise<DevicePosition> {
  return new Promise((resolve, reject: (reason: GeolocationFailure) => void) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          position: { lat: coords.latitude, lng: coords.longitude },
          accuracy: Math.round(coords.accuracy),
        }),
      (error) => reject(error.code === error.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });
}
