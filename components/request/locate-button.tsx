"use client";

import { LoaderCircle, LocateFixed, TriangleAlert } from "lucide-react";

import { useGeolocationSupported } from "@/components/geolocation";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n/dictionary";

import type { PickupLocation } from "./use-pickup-location";

interface LocateButtonProps {
  location: PickupLocation;
  labels: Dictionary["requestPage"]["pickup"];
  /** A compact button for beside a field; show `LocateMessages` where there is room. */
  beside?: boolean;
}

/** "Use my location", with what happened to the request announced below it. */
export function LocateButton({ location, labels, beside = false }: LocateButtonProps) {
  const supported = useGeolocationSupported();
  if (!supported) return null;

  const { locate, locating } = location;
  const text = locating ? labels.locating : labels.useLocation;
  const icon = locating ? (
    <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
  ) : (
    <LocateFixed aria-hidden="true" />
  );

  if (beside) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => void locate()}
        disabled={locating}
        title={text}
        className="h-12 shrink-0 bg-background px-3 text-foreground sm:px-4"
      >
        {icon}
        <span className="sr-only sm:not-sr-only">{text}</span>
      </Button>
    );
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-start">
      <Button type="button" variant="outline" size="xl" onClick={() => void locate()} disabled={locating}>
        {icon}
        {text}
      </Button>
      <LocateMessages location={location} labels={labels} />
    </div>
  );
}

/** What happened to a location request, announced to screen readers. */
export function LocateMessages({ location, labels }: Omit<LocateButtonProps, "beside">) {
  const supported = useGeolocationSupported();
  if (!supported) return null;
  const { failure, roughAccuracy, lookingUp } = location;

  return (
      <div aria-live="polite" className="text-sm empty:hidden">
        {failure ? (
          <p className="flex items-start gap-2 font-medium">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            {failure === "denied" ? labels.locationDenied : labels.locationUnavailable}
          </p>
        ) : null}
        {roughAccuracy !== null ? (
          <p className="flex items-start gap-2 font-medium">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            {labels.accuracyWarning.replace("{meters}", String(roughAccuracy))}
          </p>
        ) : null}
        {lookingUp ? <p className="opacity-80">{labels.lookingUp}</p> : null}
      </div>
  );
}
