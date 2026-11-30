"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { markInvoicePaid, markInvoiceUnpaid } from "@/app/(staff)/business/actions";
import { FormError } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/admin/action-result";

const control =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

/**
 * Recording a payment asks for the day it arrived and an optional bank reference,
 * and needs a confirming click. A recorded payment can be undone, which is logged.
 */
export function InvoicePayment({
  invoiceId,
  status,
  today,
}: {
  invoiceId: string;
  status: "open" | "paid";
  /** Today's date (ISO), the default and the latest allowed payment day. */
  today: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [paidOn, setPaidOn] = useState(today);
  const [reference, setReference] = useState("");

  const run = (action: () => Promise<ActionResult>) => {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) setOpen(false);
      else setError(result.error);
      router.refresh();
    });
  };

  if (!open) {
    return (
      <div className="flex flex-col items-start gap-2">
        <Button
          variant={status === "open" ? "default" : "outline"}
          size="touch"
          onClick={() => setOpen(true)}
          aria-expanded={false}
        >
          {status === "open" ? "Record payment…" : "Undo payment…"}
        </Button>
        {error ? <FormError>{error}</FormError> : null}
      </div>
    );
  }

  if (status === "paid") {
    return (
      <div className="flex max-w-md flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
        <p className="text-sm font-medium">
          Undo this payment? The invoice goes back to open, and the change is recorded in the history of every job on it.
        </p>
        {error ? <FormError>{error}</FormError> : null}
        <div className="flex gap-2">
          <Button variant="destructive" size="touch" disabled={pending} onClick={() => run(() => markInvoiceUnpaid(invoiceId))}>
            {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
            Undo payment
          </Button>
          <Button variant="ghost" size="touch" onClick={() => setOpen(false)}>
            Keep it paid
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="flex max-w-md flex-col gap-4 rounded-xl border border-border bg-background p-4"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => markInvoicePaid(invoiceId, paidOn, reference));
      }}
    >
      <p className="text-sm text-muted-foreground">The full amount is recorded as paid. Part payments are not recorded here.</p>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Day the payment arrived
        <input type="date" required value={paidOn} max={today} onChange={(event) => setPaidOn(event.target.value)} className={control} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Bank reference <span className="font-normal text-muted-foreground">(optional)</span>
        <input value={reference} maxLength={120} onChange={(event) => setReference(event.target.value)} className={control} />
      </label>
      {error ? <FormError>{error}</FormError> : null}
      <div className="flex gap-2">
        <Button type="submit" size="touch" disabled={pending}>
          {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
          Confirm payment
        </Button>
        <Button type="button" variant="ghost" size="touch" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
