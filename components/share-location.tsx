"use client";

import {
  LoaderCircle,
  LocateFixed,
  MapPinned,
  MessageCircle,
  MessageSquareText,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import { locateDevice, useGeolocationSupported, type GeolocationFailure } from "@/components/geolocation";
import { buttonVariants } from "@/components/ui/button";
import { business, phoneDigits } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

type Labels = Dictionary["shareLocation"];

type LocationState =
  | { status: "idle" }
  | { status: "locating" }
  | { status: "found"; mapsUrl: string; accuracy: number }
  | { status: "error"; reason: GeolocationFailure };

/**
 * Finds the visitor's position on their device and prepares an SMS or
 * WhatsApp message to the business with a map link. Nothing is sent to the
 * website: the visitor sends the message from their own app.
 */
export function ShareLocation({ labels }: { labels: Labels }) {
  const supported = useGeolocationSupported();
  const [state, setState] = useState<LocationState>({ status: "idle" });

  if (!supported) return null;

  const locate = () => {
    setState({ status: "locating" });
    locateDevice().then(
      ({ position, accuracy }) =>
        setState({
          status: "found",
          mapsUrl: `https://maps.google.com/?q=${position.lat.toFixed(5)},${position.lng.toFixed(5)}`,
          accuracy,
        }),
      (reason: GeolocationFailure) => setState({ status: "error", reason }),
    );
  };

  const linkClass = buttonVariants({
    variant: "inverse",
    size: "xl",
    className: "w-full sm:w-auto",
  });

  return (
    <div className="flex w-full flex-col items-start gap-3">
      {state.status === "found" ? (
        <FoundPanel labels={labels} mapsUrl={state.mapsUrl} accuracy={state.accuracy} linkClass={linkClass} />
      ) : (
        <button
          type="button"
          onClick={locate}
          disabled={state.status === "locating"}
          className={linkClass}
        >
          {state.status === "locating" ? (
            <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
          ) : (
            <LocateFixed aria-hidden="true" />
          )}
          {state.status === "locating" ? labels.locating : labels.button}
        </button>
      )}

      <div aria-live="polite" className="w-full">
        {state.status === "idle" ? (
          <p className="text-sm text-ink-muted">{labels.hint}</p>
        ) : null}
        {state.status === "error" ? (
          <p className="flex max-w-xl items-start gap-2 text-sm font-medium text-ink-foreground">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            {state.reason === "denied" ? labels.denied : labels.unavailable}
          </p>
        ) : null}
      </div>
    </div>
  );
}

interface FoundPanelProps {
  labels: Labels;
  mapsUrl: string;
  accuracy: number;
  linkClass: string;
}

function FoundPanel({ labels, mapsUrl, accuracy, linkClass }: FoundPanelProps) {
  const message = encodeURIComponent(labels.message.replace("{link}", mapsUrl));

  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl bg-ink-raised p-4 ring-1 ring-ink-foreground/10 sm:p-5">
      <div>
        <p className="font-semibold">{labels.found}</p>
        <p className="mt-1 text-sm text-ink-muted">
          {labels.accuracy.replace("{meters}", String(accuracy))}{" "}
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-ink-foreground underline underline-offset-4"
          >
            <MapPinned aria-hidden="true" className="size-4" />
            {labels.viewMap}
          </a>
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        {/* "?&body=" is understood by both iOS and Android messaging apps. */}
        <a href={`sms:+${phoneDigits}?&body=${message}`} className={linkClass}>
          <MessageSquareText aria-hidden="true" />
          {labels.sms}
        </a>
        {business.whatsapp ? (
          <a
            href={`https://wa.me/${phoneDigits}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            <MessageCircle aria-hidden="true" />
            {labels.whatsapp}
          </a>
        ) : null}
      </div>
    </div>
  );
}
