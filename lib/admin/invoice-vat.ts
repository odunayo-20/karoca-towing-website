import { business } from "@/lib/business";

export interface VatBreakdown {
  netCents: number;
  vatCents: number;
  grossCents: number;
  ratePercent: number;
}

/**
 * Splits an invoice total into net, VAT and gross using the rate and the
 * "prices include VAT" setting in `lib/business.ts`. Null when the business is
 * not VAT-registered, or when the accountant has not confirmed the VAT setup.
 */
export function vatBreakdown(totalCents: number): VatBreakdown | null {
  const setup = business.invoiceVat;
  if (!business.legal?.vatRegistered || !setup) return null;
  const { ratePercent, pricesIncludeVat } = setup;
  if (pricesIncludeVat) {
    const net = Math.round(totalCents / (1 + ratePercent / 100));
    return { netCents: net, vatCents: totalCents - net, grossCents: totalCents, ratePercent };
  }
  const vat = Math.round((totalCents * ratePercent) / 100);
  return { netCents: totalCents, vatCents: vat, grossCents: totalCents + vat, ratePercent };
}

/** True when invoices need a VAT breakdown but none can be produced yet. */
export const vatSetupMissing = () => business.legal?.vatRegistered === true && !business.invoiceVat;
