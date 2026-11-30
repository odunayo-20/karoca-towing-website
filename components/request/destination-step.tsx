"use client";

import { MapPin, MessageCircleQuestion } from "lucide-react";
import { useWatch } from "react-hook-form";

import type { Dictionary } from "@/lib/i18n/dictionary";
import type { TowRequestInput } from "@/lib/tow-request/schema";

import { AddressSearch } from "./address-search";
import { ChoiceTiles } from "./choice-tiles";
import { useRequestField } from "./use-request-field";

interface DestinationStepProps {
  locale: string;
  labels: Dictionary["requestPage"];
}

export function DestinationStep({ locale, labels }: DestinationStepProps) {
  const { id, error, register } = useRequestField(labels.errors);
  const kind = useWatch<TowRequestInput, "destination.kind">({ name: "destination.kind" });
  const { kinds } = labels.destination;

  return (
    <>
      <ChoiceTiles
        id={id("destination.kind")}
        legend={labels.steps.destination}
        registration={register("destination.kind")}
        hideLegend
        className="grid-cols-1"
        choices={[
          { value: "advise", icon: MessageCircleQuestion, label: kinds.advise.title, description: kinds.advise.text },
          { value: "address", icon: MapPin, label: kinds.address.title, description: kinds.address.text },
        ]}
      />

      {kind === "address" ? (
        <AddressSearch
          id={id("destination.address")}
          label={labels.destination.address}
          error={error("destination.address")}
          fields={{ address: "destination.address", position: "destination.position" }}
          locale={locale}
          labels={labels.search}
        />
      ) : null}
    </>
  );
}
