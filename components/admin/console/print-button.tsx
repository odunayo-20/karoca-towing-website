"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Opens the browser's print dialog; "Save as PDF" is one of its choices. */
export function PrintButton({ disabled = false }: { disabled?: boolean }) {
  return (
    <Button type="button" variant="outline" size="touch" disabled={disabled} onClick={() => window.print()}>
      <Printer aria-hidden="true" />
      Print or save as PDF
    </Button>
  );
}
