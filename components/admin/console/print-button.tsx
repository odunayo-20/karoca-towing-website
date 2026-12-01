"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAdminT } from "@/lib/admin/i18n/provider";

/** Opens the browser's print dialog; "Save as PDF" is one of its choices. */
export function PrintButton({ disabled = false }: { disabled?: boolean }) {
  const t = useAdminT();
  return (
    <Button type="button" variant="outline" size="touch" disabled={disabled} onClick={() => window.print()}>
      <Printer aria-hidden="true" />
      {t.invoices.print.button}
    </Button>
  );
}
