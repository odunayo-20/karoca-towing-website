"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";

import { requestDemo, type DemoState } from "@/app/(staff)/business/demo-actions";
import { fieldAria, FormError, FormField, inputClass } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminT } from "@/lib/admin/i18n/provider";

const initial: DemoState = { status: "idle" };

const fields = [
  { name: "company", autoComplete: "organization", required: true },
  { name: "contactName", autoComplete: "name", required: true },
  { name: "email", autoComplete: "email", type: "email", required: true },
  { name: "role", autoComplete: "organization-title", required: true },
  { name: "country", autoComplete: "country-name", required: true },
  { name: "monthlyJobs", optional: true },
] as const;

/** B01: the short demo request form. */
export function DemoForm() {
  const t = useAdminT().forms.demo;
  const [state, action, pending] = useActionState(requestDemo, initial);
  // Time since the form opened, so instant bot submissions can be told apart.
  const [openedAt] = useState(() => Date.now());

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-2xl bg-background p-6 text-lg font-semibold text-foreground">
        {t.thanks}
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4 rounded-2xl bg-background p-5 text-foreground shadow-lg sm:p-6">
      <h2 className="text-xl font-bold">{t.heading}</h2>
      <input type="hidden" name="openedAt" value={openedAt} />
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="demo-website">{t.website}</label>
        <input id="demo-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {fields.map((field) => (
        <FormField
          key={field.name}
          id={`demo-${field.name}`}
          label={t[field.name]}
          optionalLabel={"optional" in field ? t.optional : undefined}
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
      {state.status !== "idle" ? <FormError>{t[state.status]}</FormError> : null}
      <Button type="submit" size="xl" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        {t.submit}
      </Button>
    </form>
  );
}
