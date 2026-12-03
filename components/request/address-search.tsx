"use client";

import { LoaderCircle, MapPin } from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { useController, useFormContext } from "react-hook-form";

import { fieldAria, FormField, inputClass } from "@/components/forms/form-parts";
import { Input } from "@/components/ui/input";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Place } from "@/lib/maps/config";
import type { TowRequestInput } from "@/lib/tow-request/schema";

import { usePlaceSearch } from "./use-places";

type AddressFields =
  | { address: "pickup.address"; position: "pickup.position" }
  | { address: "destination.address"; position: "destination.position" };

interface AddressSearchProps {
  id: string;
  label: string;
  hint?: string;
  error: string | null;
  fields: AddressFields;
  locale: string;
  labels: Dictionary["requestPage"]["search"];
  /** A control shown beside the field (for example "use my location"). */
  action?: ReactNode;
  /** Takes no room for the error or the search status until there is something to say. */
  compact?: boolean;
}

/**
 * Address field with suggestions (an ARIA combobox). Choosing a suggestion
 * also stores its map position; free text without a suggestion is accepted too.
 */
export function AddressSearch({ id, label, hint, error, fields, locale, labels, action, compact = false }: AddressSearchProps) {
  const { setValue } = useFormContext<TowRequestInput>();
  const {
    field: { ref, name, value, onChange, onBlur },
  } = useController<TowRequestInput, AddressFields["address"]>({ name: fields.address });
  const text = value ?? "";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const { places, searching, failed, settled } = usePlaceSearch(text, locale, open);

  const listId = `${id}-suggestions`;
  const showList = open && places.length > 0;

  const choose = (place: Place) => {
    onChange(place.label);
    setValue(fields.position, place.position);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "ArrowDown" && places.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index + 1) % places.length);
    } else if (event.key === "ArrowUp" && places.length > 0) {
      event.preventDefault();
      setActive((index) => (index <= 0 ? places.length - 1 : index - 1));
    } else if (event.key === "Enter" && showList && active >= 0) {
      // Choose the highlighted suggestion instead of submitting the step.
      event.preventDefault();
      choose(places[active]);
    }
  };

  let status: string | null = null;
  if (open && searching) status = labels.searching;
  else if (open && failed) status = labels.failed;
  else if (open && settled) {
    status = places.length > 0 ? labels.results.replace("{count}", String(places.length)) : labels.noResults;
  }

  return (
    <FormField reserveError={!compact} id={id} label={label} hint={hint} error={error}>
      <div className="flex items-start gap-2">
      <div className="relative min-w-0 flex-1">
        <Input
          {...fieldAria(id, Boolean(error), Boolean(hint))}
          ref={ref}
          name={name}
          value={text}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onBlur={() => {
            onBlur();
            setOpen(false);
          }}
          onKeyDown={onKeyDown}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className={`${inputClass} pe-10`}
        />
        {open && searching ? (
          <LoaderCircle
            aria-hidden="true"
            className="absolute end-3 top-3.5 size-5 text-muted-foreground motion-safe:animate-spin"
          />
        ) : null}
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          hidden={!showList}
          className="absolute inset-x-0 z-20 mt-1 max-h-72 overflow-auto rounded-xl border border-border bg-background py-1 text-foreground shadow-lg"
        >
          {places.map((place, index) => (
            <li
              key={place.label}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              // Keep focus in the field so choosing does not count as leaving it.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(place)}
              className="flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted aria-selected:bg-amber-soft"
            >
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              {place.label}
            </li>
          ))}
        </ul>
      </div>
      {action}
      </div>
      <p
        aria-live="polite"
        className={compact ? "text-sm opacity-80 empty:sr-only" : "min-h-5 text-sm text-muted-foreground"}
      >
        {status}
      </p>
    </FormField>
  );
}
