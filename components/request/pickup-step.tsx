"use client";

import { FormField, inputClass } from "@/components/forms/form-parts";
import { Input } from "@/components/ui/input";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { AddressSearch } from "./address-search";
import { LocateButton } from "./locate-button";
import type { PickupLocation } from "./use-pickup-location";
import { useRequestField } from "./use-request-field";

interface PickupStepProps {
  locale: string;
  labels: Dictionary["requestPage"];
  optionalLabel: string;
  location: PickupLocation;
}

export function PickupStep({ locale, labels, optionalLabel, location }: PickupStepProps) {
  const { id, error, control } = useRequestField(labels.errors);

  return (
    <>
      <LocateButton location={location} labels={labels.pickup} />
      <AddressSearch
        id={id("pickup.address")}
        label={labels.pickup.address}
        hint={labels.pickup.addressHint}
        error={error("pickup.address")}
        fields={{ address: "pickup.address", position: "pickup.position" }}
        locale={locale}
        labels={labels.search}
      />
      <FormField
        reserveError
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
