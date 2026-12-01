"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";

import { changePassword, type PasswordState } from "@/app/(staff)/account/actions";
import { fieldAria, FormError, FormField, inputClass } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { useAdminT } from "@/lib/admin/i18n/provider";
import { PasswordInput } from "@/components/ui/password-input";

const initial: PasswordState = { status: "idle", message: null };

export function PasswordForm() {
  const t = useAdminT();
  const fields = [
    { name: "current", label: t.auth.fields.current, autoComplete: "current-password" },
    { name: "next", label: t.auth.fields.next, autoComplete: "new-password", hint: t.auth.fields.nextHint },
    { name: "confirm", label: t.auth.fields.confirm, autoComplete: "new-password" },
  ] as const;
  const [state, action, pending] = useActionState(changePassword, initial);

  return (
    <form action={action} className="flex flex-col gap-5">
      {fields.map((field) => (
        <FormField key={field.name} id={`pw-${field.name}`} label={field.label} hint={"hint" in field ? field.hint : undefined}>
          <PasswordInput
            {...fieldAria(`pw-${field.name}`, false, "hint" in field)}
            name={field.name}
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
        {t.auth.submit}
      </Button>
    </form>
  );
}
