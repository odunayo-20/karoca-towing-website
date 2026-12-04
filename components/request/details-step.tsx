"use client";

import { TriangleAlert } from "lucide-react";
import { useWatch } from "react-hook-form";

import { FormField, inputClass } from "@/components/forms/form-parts";
import { Input } from "@/components/ui/input";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { situations, vehicleTypes } from "@/lib/tow-request/options";
import type { TowRequestInput } from "@/lib/tow-request/schema";

import { ChoiceTiles } from "./choice-tiles";
import { situationIcons, vehicleIcons } from "./request-icons";
import { useRequestField } from "./use-request-field";

interface DetailsStepProps {
  labels: Dictionary["requestPage"];
  optionalLabel: string;
}

export function DetailsStep({ labels, optionalLabel }: DetailsStepProps) {
  const { id, error, control, register } = useRequestField(labels.errors);
  const situation = useWatch<TowRequestInput, "details.situation">({ name: "details.situation" });
  const text = labels.details;

  return (
    <>
      <ChoiceTiles
        id={id("details.situation")}
        legend={text.situationLabel}
        registration={register("details.situation")}
        error={error("details.situation")}
        className="grid-cols-1 min-[400px]:grid-cols-2"
        choices={situations.map((value) => ({
          value,
          label: text.situations[value],
          icon: situationIcons[value],
        }))}
      />

      {situation === "accident" ? (
        <p
          role="alert"
          className="flex items-start gap-3 rounded-xl border-l-8 border-destructive bg-destructive/10 p-4 font-semibold"
        >
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
          {text.accidentWarning}
        </p>
      ) : null}

      <ChoiceTiles
        id={id("details.vehicle")}
        legend={text.vehicleLabel}
        registration={register("details.vehicle")}
        error={error("details.vehicle")}
        layout="stacked"
        className="grid-cols-2 sm:grid-cols-3"
        choices={vehicleTypes.map((value) => ({
          value,
          label: text.vehicles[value],
          icon: vehicleIcons[value],
        }))}
      />

      <FormField
        reserveError
        id={id("details.plate")}
        label={text.plate}
        optionalLabel={optionalLabel}
        error={error("details.plate")}
      >
        <Input
          {...control("details.plate")}
          type="text"
          autoCapitalize="characters"
          autoComplete="off"
          className={`${inputClass} sm:max-w-60`}
        />
      </FormField>
    </>
  );
}
