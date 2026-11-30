"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";

import { requestDemo, type DemoState } from "@/app/(staff)/business/demo-actions";
import { fieldAria, FormError, FormField, inputClass } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: DemoState = { status: "idle" };

const fields = [
  { name: "company", label: "Company", autoComplete: "organization", required: true },
  { name: "contactName", label: "Your name", autoComplete: "name", required: true },
  { name: "email", label: "Work email", autoComplete: "email", type: "email", required: true },
  { name: "role", label: "Your role", autoComplete: "organization-title", required: true },
  { name: "country", label: "Country", autoComplete: "country-name", required: true },
  { name: "monthlyJobs", label: "Tow jobs a month", optional: true },
] as const;

const messages: Record<Exclude<DemoState["status"], "idle" | "sent">, string> = {
  invalid: "Check the details and try again.",
  rateLimited: "Too many requests. Wait a few minutes and try again.",
  failed: "We could not save your request. Please try again, or call us.",
};

/** B01: the short demo request form. */
export function DemoForm() {
  const [state, action, pending] = useActionState(requestDemo, initial);
  // Time since the form opened, so instant bot submissions can be told apart.
  const [openedAt] = useState(() => Date.now());

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-2xl bg-background p-6 text-lg font-semibold text-foreground">
        Thank you. We will contact you by email.
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4 rounded-2xl bg-background p-5 text-foreground shadow-lg sm:p-6">
      <h2 className="text-xl font-bold">Request a demo</h2>
      <input type="hidden" name="openedAt" value={openedAt} />
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="demo-website">Website</label>
        <input id="demo-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {fields.map((field) => (
        <FormField
          key={field.name}
          id={`demo-${field.name}`}
          label={field.label}
          optionalLabel={"optional" in field ? "optional" : undefined}
        >
          <Input
            {...fieldAria(`demo-${field.name}`, false)}
            name={field.name}
            type={"type" in field ? field.type : "text"}
            autoComplete={"autoComplete" in field ? field.autoComplete : undefined}
            required={"required" in field}
            className={inputClass}
          />
        </FormField>
      ))}
      {state.status !== "idle" ? <FormError>{messages[state.status]}</FormError> : null}
      <Button type="submit" size="xl" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        Request a demo
      </Button>
    </form>
  );
}
