"use client";

import { MapPin, MessageCircleQuestion } from "lucide-react";
import { useWatch } from "react-hook-form";

import { FormField, inputClass } from "@/components/forms/form-parts";
import { Input } from "@/components/ui/input";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { TowRequestInput } from "@/lib/tow-request/schema";

import { ChoiceTiles } from "./choice-tiles";
import { useRequestField } from "./use-request-field";

export function DestinationStep({ labels }: { labels: Dictionary["requestPage"] }) {
  const { id, error, control, register } = useRequestField(labels.errors);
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
        <FormField
          id={id("destination.address")}
          label={labels.destination.address}
          error={error("destination.address")}
        >
          <Input {...control("destination.address")} type="text" className={inputClass} />
        </FormField>
      ) : null}
    </>
  );
}
