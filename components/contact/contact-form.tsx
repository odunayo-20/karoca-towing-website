"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm, type FieldError } from "react-hook-form";

import { sendContactMessage } from "@/app/[lang]/contact/actions";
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
  contactSchema,
  type ContactFieldError,
  type ContactInput,
} from "@/lib/contact/schema";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

type FormLabels = Dictionary["contactPage"]["form"];

interface ContactFormProps {
  locale: Locale;
  labels: FormLabels;
}

const inputClass = "h-12 bg-background px-3 text-base md:text-base";

export function ContactForm({ locale, labels }: ContactFormProps) {
  const idPrefix = useId();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", message: "" },
    mode: "onTouched",
  });

  const { sent, showFormAgain, serverError, pending, honeypotRef, submit } =
    useFormSubmission<ContactInput>(
      (fields, signals) => sendContactMessage({ fields, locale, ...signals }),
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

  const errorText = (error: FieldError | undefined) =>
    error?.message ? labels.errors[error.message as ContactFieldError] : null;

  const control = (name: keyof ContactInput) => ({
    ...fieldAria(`${idPrefix}-${name}`, Boolean(errors[name])),
    ...register(name),
  });

  return (
    <form
      onSubmit={(event) => void handleSubmit(submit)(event)}
      noValidate
      className="flex flex-col gap-5"
    >
      <FormField id={`${idPrefix}-name`} label={labels.name} error={errorText(errors.name)}>
        <Input {...control("name")} type="text" autoComplete="name" className={inputClass} />
      </FormField>

      <FormField id={`${idPrefix}-email`} label={labels.email} error={errorText(errors.email)}>
        <Input {...control("email")} type="email" autoComplete="email" className={inputClass} />
      </FormField>

      <FormField
        id={`${idPrefix}-phone`}
        label={labels.phone}
        optionalLabel={labels.optional}
        error={errorText(errors.phone)}
      >
        <Input
          {...control("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className={inputClass}
        />
      </FormField>

      <FormField
        id={`${idPrefix}-message`}
        label={labels.message}
        error={errorText(errors.message)}
      >
        <Textarea
          {...control("message")}
          rows={5}
          className="min-h-32 bg-background px-3 py-3 text-base md:text-base"
        />
      </FormField>

      <HoneypotField id={`${idPrefix}-website`} inputRef={honeypotRef} />

      <FormPrivacyNote
        text={labels.privacy}
        linkLabel={labels.privacyLink}
        href={`/${locale}/privacy`}
      />

      {serverError ? <FormError>{labels.errors[serverError]}</FormError> : null}

      <Button
        type="submit"
        variant="ink"
        size="xl"
        disabled={pending}
        className="w-full sm:w-auto sm:self-start"
      >
        {pending ? labels.submitting : labels.submit}
      </Button>
    </form>
  );
}
