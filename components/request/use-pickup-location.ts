import { useCallback, useRef, useState } from "react";
import type { UseFormReturn } from "react-hook-form";

import { locateDevice, type GeolocationFailure } from "@/components/geolocation";
import { gpsAccuracyWarningMeters, type LatLng } from "@/lib/maps/config";
import type { TowRequestInput } from "@/lib/tow-request/schema";

import { fetchPlaceAt } from "./use-places";

export type PickupLocation = ReturnType<typeof usePickupLocation>;

/**
 * Sets the pickup from a map position or the device's location, and fills in
 * the nearest address. Only the latest lookup may write the address.
 */
export function usePickupLocation(form: UseFormReturn<TowRequestInput>, locale: string) {
  const [locating, setLocating] = useState(false);
  const [failure, setFailure] = useState<GeolocationFailure | null>(null);
  /** Set when the device's position was too imprecise to trust without checking. */
  const [roughAccuracy, setRoughAccuracy] = useState<number | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const lookup = useRef(0);

  const pick = useCallback(
    async (position: LatLng, accuracy?: number) => {
      form.setValue("pickup.position", position);
      setRoughAccuracy(accuracy !== undefined && accuracy > gpsAccuracyWarningMeters ? accuracy : null);

      const id = ++lookup.current;
      setLookingUp(true);
      try {
        const place = await fetchPlaceAt(position, locale);
        if (id === lookup.current && place) {
          form.setValue("pickup.address", place.label, {
            shouldValidate: Boolean(form.getFieldState("pickup.address").error),
          });
        }
      } catch {
        // No address found: the pin is saved and the customer can type the address.
      } finally {
        if (id === lookup.current) setLookingUp(false);
      }
    },
    [form, locale],
  );

  const locate = async () => {
    setLocating(true);
    setFailure(null);
    try {
      const { position, accuracy } = await locateDevice();
      // The address lookup runs on its own; the button is free again once the position is known.
      void pick(position, accuracy);
    } catch (reason) {
      setFailure(reason as GeolocationFailure);
    } finally {
      setLocating(false);
    }
  };

  return { pick, locate, locating, failure, roughAccuracy, lookingUp };
}
