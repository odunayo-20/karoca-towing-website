import { useId } from "react";
import { get, useFormContext, type FieldError, type FieldPath } from "react-hook-form";

import { fieldAria } from "@/components/forms/form-parts";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { TowRequestFieldError, TowRequestInput } from "@/lib/tow-request/schema";

type RequestField = FieldPath<TowRequestInput>;

/** Ids, translated errors and registration for the fields of one request step. */
export function useRequestField(errorLabels: Dictionary["requestPage"]["errors"]) {
  const { register, formState } = useFormContext<TowRequestInput>();
  const idPrefix = useId();

  const id = (name: RequestField) => `${idPrefix}-${name.replace(".", "-")}`;

  const error = (name: RequestField): string | null => {
    const message = (get(formState.errors, name) as FieldError | undefined)?.message;
    return message && message in errorLabels
      ? errorLabels[message as TowRequestFieldError]
      : null;
  };

  const control = (name: RequestField, { hasHint = false } = {}) => ({
    ...fieldAria(id(name), Boolean(error(name)), hasHint),
    ...register(name),
  });

  return { id, error, control, register };
}
