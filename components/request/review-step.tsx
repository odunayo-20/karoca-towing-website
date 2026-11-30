"use client";

import { Info } from "lucide-react";
import { useWatch } from "react-hook-form";

import type { Dictionary } from "@/lib/i18n/dictionary";
import type { TowRequestInput } from "@/lib/tow-request/schema";

import type { RequestSection } from "./request-steps";

interface ReviewStepProps {
  labels: Dictionary["requestPage"];
  onChange: (step: RequestSection) => void;
}

/** Everything the customer entered, with a way back to each step. */
export function ReviewStep({ labels, onChange }: ReviewStepProps) {
  const { pickup, details, destination, contact } = useWatch<TowRequestInput>();
  const text = labels;

  const sections: { step: RequestSection; lines: (string | undefined)[] }[] = [
    { step: "pickup", lines: [pickup?.address, pickup?.note] },
    {
      step: "details",
      lines: [
        details?.situation && text.details.situations[details.situation],
        details?.vehicle && text.details.vehicles[details.vehicle],
        details?.plate,
      ],
    },
    {
      step: "destination",
      lines: [
        destination?.kind === "address"
          ? destination.address
          : text.destination.kinds.advise.title,
      ],
    },
    {
      step: "contact",
      lines: [
        contact?.name,
        contact?.phone,
        contact?.email,
        contact?.payment && text.contact.payments[contact.payment],
        contact?.notes,
      ],
    },
  ];

  return (
    <>
      <dl className="flex flex-col divide-y divide-border rounded-2xl bg-background">
        {sections.map(({ step, lines }) => (
          <div key={step} className="flex items-start justify-between gap-4 p-4">
            <div className="min-w-0">
              <dt className="text-sm font-semibold text-muted-foreground">{text.steps[step]}</dt>
              {lines.filter(Boolean).map((line, index) => (
                <dd key={index} className="mt-1 break-words">
                  {line}
                </dd>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onChange(step)}
              className="min-h-11 shrink-0 rounded-lg px-2 font-semibold underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {text.change}
              <span className="sr-only">: {text.steps[step]}</span>
            </button>
          </div>
        ))}
      </dl>

      <p className="flex items-start gap-3 rounded-xl border-l-8 border-ink bg-amber-soft p-4 font-semibold">
        <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        {text.review.priceNote}
      </p>
    </>
  );
}
