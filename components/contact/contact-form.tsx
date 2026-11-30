"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useForm, type FieldError } from "react-hook-form";

import { sendContactMessage } from "@/app/[lang]/contact/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  contactSchema,
  type ContactFieldError,
  type ContactInput,
} from "@/lib/contact/schema";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

type FormLabels = Dictionary["contactPage"]["form"];
type ServerError = "rateLimited" | "unavailable" | "failed";

interface ContactFormProps {
  locale: Locale;
  labels: FormLabels;
}

export function ContactForm({ locale, labels }: ContactFormProps) {
  const idPrefix = useId();
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [pending, startTransition] = useTransition();
  const openedAt = useRef(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);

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

  useEffect(() => {
    openedAt.current = Date.now();
  }, [sent]);

  // Move focus to the confirmation so screen reader users hear it.
  useEffect(() => {
    if (sent) successHeading.current?.focus();
  }, [sent]);

  const submit = (fields: ContactInput) => {
    setServerError(null);
    startTransition(async () => {
      try {
        const result = await sendContactMessage({
          fields,
          locale,
          website: honeypot.current?.value ?? "",
          fillTimeMs: Date.now() - openedAt.current,
        });
        if (result.ok) {
          reset();
          setSent(true);
        } else {
          // "invalid" means client validation was bypassed; show the generic error.
          setServerError(result.error === "invalid" ? "failed" : result.error);
        }
      } catch {
        setServerError("failed");
      }
    });
  };

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-4 py-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
        <CircleCheck aria-hidden="true" className="size-10 text-primary" />
        <h3
          ref={successHeading}
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight outline-none"
        >
          {labels.successTitle}
        </h3>
        <p className="text-muted-foreground">{labels.successText}</p>
        <Button
          variant="outline"
          size="touch"
          onClick={() => setSent(false)}
        >
          {labels.sendAnother}
        </Button>
      </div>
    );
  }

  const errorText = (error: FieldError | undefined) =>
    error?.message ? labels.errors[error.message as ContactFieldError] : null;

  const fieldProps = (
    name: keyof ContactInput,
    error: FieldError | undefined,
  ) => {
    const errorId = `${idPrefix}-${name}-error`;
    return {
      id: `${idPrefix}-${name}`,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? errorId : undefined,
      ...register(name),
    };
  };

  const fields: {
    name: keyof ContactInput;
    label: string;
    optional?: boolean;
    input: "text" | "email" | "tel" | "textarea";
    autoComplete?: string;
  }[] = [
    { name: "name", label: labels.name, input: "text", autoComplete: "name" },
    { name: "email", label: labels.email, input: "email", autoComplete: "email" },
    {
      name: "phone",
      label: labels.phone,
      optional: true,
      input: "tel",
      autoComplete: "tel",
    },
    { name: "message", label: labels.message, input: "textarea" },
  ];

  return (
    <form
      onSubmit={(event) => void handleSubmit(submit)(event)}
      noValidate
      className="flex flex-col gap-5"
    >
      {fields.map((field) => {
        const error = errors[field.name];
        const props = fieldProps(field.name, error);
        return (
          <div key={field.name} className="flex flex-col gap-2">
            <Label htmlFor={props.id} className="text-base font-semibold">
              {field.label}
              {field.optional ? (
                <span className="font-normal text-muted-foreground">
                  ({labels.optional})
                </span>
              ) : null}
            </Label>
            {field.input === "textarea" ? (
              <Textarea
                {...props}
                rows={5}
                className="min-h-32 bg-background px-3 py-3 text-base md:text-base"
              />
            ) : (
              <Input
                {...props}
                type={field.input}
                autoComplete={field.autoComplete}
                inputMode={field.input === "tel" ? "tel" : undefined}
                className="h-12 bg-background px-3 text-base md:text-base"
              />
            )}
            {error ? (
              <p
                id={`${idPrefix}-${field.name}-error`}
                className="text-sm font-medium text-destructive"
              >
                {errorText(error)}
              </p>
            ) : null}
          </div>
        );
      })}

      {/* Honeypot: invisible to people and screen readers, often filled in by bots. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input
          ref={honeypot}
          id={`${idPrefix}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <p className="text-sm text-muted-foreground">
        {labels.privacy}{" "}
        <Link
          href={`/${locale}/privacy`}
          className="font-medium text-foreground underline underline-offset-4"
        >
          {labels.privacyLink}
        </Link>
      </p>

      {serverError ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm font-medium text-destructive"
        >
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {labels.errors[serverError]}
        </p>
      ) : null}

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
