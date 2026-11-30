"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm, type FieldError } from "react-hook-form";

import { sendBookingRequest } from "@/app/[lang]/booking/actions";
import {
  fieldAria,
  FormError,
  FormField,
  FormPrivacyNote,
  FormSuccess,
  HoneypotField,
} from "@/components/forms/form-parts";
import { useFormSubmission } from "@/components/forms/use-form-submission";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  bookingSchema,
  type BookingFieldError,
  type BookingInput,
} from "@/lib/booking/schema";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface BookingFormProps {
  locale: Locale;
  labels: Dictionary["bookingPage"]["form"];
  /** Wording shared with the contact form (optional, sending, server errors). */
  shared: Dictionary["contactPage"]["form"];
}

const inputClass = "h-12 bg-background px-3 text-base md:text-base";

const emptyBooking: BookingInput = {
  name: "",
  phone: "",
  email: "",
  vehicle: "",
  pickup: "",
  destination: "",
  date: "",
  notes: "",
};

export function BookingForm({ locale, labels, shared }: BookingFormProps) {
  const idPrefix = useId();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: emptyBooking,
    mode: "onTouched",
  });

  const { sent, showFormAgain, serverError, pending, honeypotRef, submit } =
    useFormSubmission<BookingInput>(
      (fields, signals) => sendBookingRequest({ fields, locale, ...signals }),
      () => reset(),
    );

  if (sent) {
    return (
      <FormSuccess
        title={labels.successTitle}
        text={labels.successText}
        againLabel={labels.sendAnother}
        onAgain={showFormAgain}
      />
    );
  }

  const id = (name: keyof BookingInput) => `${idPrefix}-${name}`;
  const errorText = (error: FieldError | undefined) =>
    error?.message ? labels.errors[error.message as BookingFieldError] : null;
  const control = (name: keyof BookingInput) => ({
    ...fieldAria(id(name), Boolean(errors[name])),
    ...register(name),
  });

  return (
    <form
      onSubmit={(event) => void handleSubmit(submit)(event)}
      noValidate
      className="flex flex-col gap-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id={id("name")} label={labels.name} error={errorText(errors.name)}>
          <Input {...control("name")} type="text" autoComplete="name" className={inputClass} />
        </FormField>
        <FormField id={id("phone")} label={labels.phone} error={errorText(errors.phone)}>
          <Input
            {...control("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={inputClass}
          />
        </FormField>
      </div>

      <FormField
        id={id("email")}
        label={labels.email}
        optionalLabel={shared.optional}
        error={errorText(errors.email)}
      >
        <Input {...control("email")} type="email" autoComplete="email" className={inputClass} />
      </FormField>

      <FormField id={id("vehicle")} label={labels.vehicle} error={errorText(errors.vehicle)}>
        <Input
          {...control("vehicle")}
          type="text"
          placeholder={labels.vehicleHint}
          className={inputClass}
        />
      </FormField>

      <FormField id={id("pickup")} label={labels.pickup} error={errorText(errors.pickup)}>
        <Input
          {...control("pickup")}
          type="text"
          autoComplete="street-address"
          className={inputClass}
        />
      </FormField>

      <FormField
        id={id("destination")}
        label={labels.destination}
        error={errorText(errors.destination)}
      >
        <Input {...control("destination")} type="text" className={inputClass} />
      </FormField>

      <FormField id={id("date")} label={labels.date} error={errorText(errors.date)}>
        <Input {...control("date")} type="date" className={`${inputClass} sm:max-w-60`} />
      </FormField>

      <FormField
        id={id("notes")}
        label={labels.notes}
        optionalLabel={shared.optional}
        error={errorText(errors.notes)}
      >
        <Textarea
          {...control("notes")}
          rows={4}
          placeholder={labels.notesHint}
          className="min-h-28 bg-background px-3 py-3 text-base md:text-base"
        />
      </FormField>

      <HoneypotField id={`${idPrefix}-website`} inputRef={honeypotRef} />

      <FormPrivacyNote
        text={labels.privacy}
        linkLabel={shared.privacyLink}
        href={`/${locale}/privacy`}
      />

      {serverError ? <FormError>{shared.errors[serverError]}</FormError> : null}

      <Button
        type="submit"
        variant="ink"
        size="xl"
        disabled={pending}
        className="w-full sm:w-auto sm:self-start"
      >
        {pending ? shared.submitting : labels.submit}
      </Button>
    </form>
  );
}
