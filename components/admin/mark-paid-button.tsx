"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { markInvoicePaid } from "@/app/(staff)/business/actions";
import { Button } from "@/components/ui/button";

export function MarkPaidButton({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await markInvoicePaid(invoiceId);
          router.refresh();
        })
      }
    >
      Mark paid
    </Button>
  );
}
