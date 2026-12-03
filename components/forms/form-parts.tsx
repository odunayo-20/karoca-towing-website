"use client";

import { CircleCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

/** Size and background shared by the text inputs of every form. */
export const inputClass = "h-12 bg-background px-3 text-base text-foreground md:text-base";

/** Accessibility attributes for a form control, its hint and its error message. */
export function fieldAria(id: string, hasError: boolean, hasHint = false) {
  const describedBy = [hasHint ? `${id}-hint` : null, hasError ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");
  return {
    id,
    "aria-invalid": hasError ? true : undefined,
    "aria-describedby": describedBy || undefined,
  };
}

interface FormFieldProps {
  id: string;
  label: string;
  /** Shown after the label, for example "(optional)". */
  optionalLabel?: string;
  /** Short help under the label; pass `hasHint` to `fieldAria` so it is announced. */
  hint?: string;
  error?: string | null;
  /** Keep room for the error text, so showing it does not push the fields below it down. */
  reserveError?: boolean;
  children: ReactNode;
}

/** Label, control and error message, wired together for screen readers. */
export function FormField({ id, label, optionalLabel, hint, error, reserveError = false, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-base font-semibold">
        {label}
        {optionalLabel ? (
          <span className="font-normal text-muted-foreground">({optionalLabel})</span>
        ) : null}
      </Label>
      {hint ? (
        <p id={`${id}-hint`} className="-mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : reserveError ? (
        <span aria-hidden="true" className="block h-5" />
      ) : null}
    </div>
  );
}

/** Invisible to people and screen readers, often filled in by bots. */
export function HoneypotField({
  id,
  inputRef,
}: {
  id: string;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  return (
    <div aria-hidden="true" className="sr-only">
      <label htmlFor={id}>Website</label>
      <input
        ref={inputRef}
        id={id}
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
      />
    </div>
  );
}

/** Short note on how the details are used, linking to the privacy page. */
export function FormPrivacyNote({
  text,
  linkLabel,
  href,
}: {
  text: string;
  linkLabel: string;
  href: string;
}) {
  return (
    <p className="text-sm text-muted-foreground">
      {text}{" "}
      <Link href={href} className="font-medium text-foreground underline underline-offset-4">
        {linkLabel}
      </Link>
    </p>
  );
}

/** Server error shown above the submit button. */
export function FormError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm font-medium text-destructive"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}

interface FormSuccessProps {
  title: string;
  text: string;
  againLabel: string;
  onAgain: () => void;
}

/** Confirmation that replaces a sent form; takes focus so screen readers announce it. */
export function FormSuccess({ title, text, againLabel, onAgain }: FormSuccessProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-start gap-4 py-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
      <CircleCheck aria-hidden="true" className="size-10 text-primary" />
      <h3
        ref={heading}
        tabIndex={-1}
        className="text-2xl font-bold tracking-tight outline-none"
      >
        {title}
      </h3>
      <p className="text-muted-foreground">{text}</p>
      <Button variant="outline" size="touch" onClick={onAgain}>
        {againLabel}
      </Button>
    </div>
  );
}
