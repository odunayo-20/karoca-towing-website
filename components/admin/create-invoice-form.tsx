"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createInvoice } from "@/app/(staff)/business/actions";
import { fieldAria, FormError, FormField, inputClass } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Staff bill a business customer for the completed, priced jobs of a period. */
export function CreateInvoiceForm({ organisations }: { organisations: { id: string; name: string }[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  return (
    <form
      className="mt-6 flex flex-col gap-4 rounded-2xl bg-background p-4 shadow-sm sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setError(null);
        setSaved(false);
        startTransition(async () => {
          const result = await createInvoice({
            organisationId: String(data.get("organisationId") ?? ""),
            periodStart: String(data.get("periodStart") ?? ""),
            periodEnd: String(data.get("periodEnd") ?? ""),
            dueOn: String(data.get("dueOn") ?? ""),
          });
          if (result.ok) setSaved(true);
          else setError(result.error);
          router.refresh();
        });
      }}
    >
      <h2 className="text-lg font-bold">Create an invoice</h2>
      <p className="text-sm text-muted-foreground">
        Bills the completed jobs with an agreed price that are not on an invoice yet, for one business customer. A job counts in the period in which it was completed, not the day it was requested.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <FormField id="invoice-organisation" label="Business customer">
          <select
            {...fieldAria("invoice-organisation", false)}
            name="organisationId"
            required
            className="h-12 w-full rounded-lg border border-input bg-background px-3 text-base"
          >
            <option value="">Choose…</option>
            {organisations.map((organisation) => (
              <option key={organisation.id} value={organisation.id}>
                {organisation.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="invoice-start" label="First day">
          <Input {...fieldAria("invoice-start", false)} name="periodStart" type="date" required className={inputClass} />
        </FormField>
        <FormField id="invoice-end" label="Last day">
          <Input {...fieldAria("invoice-end", false)} name="periodEnd" type="date" required className={inputClass} />
        </FormField>
        <FormField id="invoice-due" label="Due on">
          <Input {...fieldAria("invoice-due", false)} name="dueOn" type="date" required className={inputClass} />
        </FormField>
      </div>
      {error ? <FormError>{error}</FormError> : null}
      {saved ? (
        <p role="status" className="text-sm font-semibold text-green-800">
          Invoice created.
        </p>
      ) : null}
      <Button type="submit" size="touch" className="self-start" disabled={pending || organisations.length === 0}>
        Create invoice
      </Button>
    </form>
  );
}
