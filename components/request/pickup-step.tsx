"use client";

import { FormField, inputClass } from "@/components/forms/form-parts";
import { Input } from "@/components/ui/input";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { useRequestField } from "./use-request-field";

interface PickupStepProps {
  labels: Dictionary["requestPage"];
  optionalLabel: string;
}

export function PickupStep({ labels, optionalLabel }: PickupStepProps) {
  const { id, error, control } = useRequestField(labels.errors);

  return (
    <>
      <FormField
        id={id("pickup.address")}
        label={labels.pickup.address}
        hint={labels.pickup.addressHint}
        error={error("pickup.address")}
      >
        <Input
          {...control("pickup.address", { hasHint: true })}
          type="text"
          autoComplete="street-address"
          className={inputClass}
        />
      </FormField>
      <FormField
        id={id("pickup.note")}
        label={labels.pickup.note}
        optionalLabel={optionalLabel}
        error={error("pickup.note")}
      >
        <Input {...control("pickup.note")} type="text" className={inputClass} />
      </FormField>
    </>
  );
}
