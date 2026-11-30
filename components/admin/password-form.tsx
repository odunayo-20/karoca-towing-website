"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";

import { changePassword, type PasswordState } from "@/app/(staff)/account/actions";
import { fieldAria, FormError, FormField, inputClass } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: PasswordState = { status: "idle", message: null };

const fields = [
  { name: "current", label: "Current password", autoComplete: "current-password" },
  { name: "next", label: "New password", autoComplete: "new-password", hint: "At least 12 characters" },
  { name: "confirm", label: "New password again", autoComplete: "new-password" },
] as const;

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);

  return (
    <form action={action} className="flex flex-col gap-5">
      {fields.map((field) => (
        <FormField key={field.name} id={`pw-${field.name}`} label={field.label} hint={"hint" in field ? field.hint : undefined}>
          <Input
            {...fieldAria(`pw-${field.name}`, false, "hint" in field)}
            name={field.name}
            type="password"
            autoComplete={field.autoComplete}
            required
            className={inputClass}
          />
        </FormField>
      ))}
      {state.status === "error" && state.message ? <FormError>{state.message}</FormError> : null}
      {state.status === "changed" ? (
        <p role="status" className="rounded-xl border border-green-300 bg-green-50 p-3 text-sm font-medium text-green-900">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="xl" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        Change password
      </Button>
    </form>
  );
}
