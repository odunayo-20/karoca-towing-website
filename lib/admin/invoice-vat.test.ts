import { afterEach, describe, expect, it, vi } from "vitest";

/** Loads the VAT code against a business set up as the test says. */
async function withBusiness(business: { legal: { vatRegistered: boolean }; invoiceVat: unknown }) {
  vi.resetModules();
  vi.doMock("@/lib/business", () => ({ business }));
  return import("./invoice-vat");
}

afterEach(() => {
  vi.doUnmock("@/lib/business");
});

describe("vatBreakdown", () => {
  it("adds VAT on top when prices are net", async () => {
    const { vatBreakdown } = await withBusiness({
      legal: { vatRegistered: true },
      invoiceVat: { ratePercent: 25, pricesIncludeVat: false },
    });
    expect(vatBreakdown(10000)).toEqual({ netCents: 10000, vatCents: 2500, grossCents: 12500, ratePercent: 25 });
  });

  it("takes VAT out when prices already include it", async () => {
    const { vatBreakdown } = await withBusiness({
      legal: { vatRegistered: true },
      invoiceVat: { ratePercent: 25, pricesIncludeVat: true },
    });
    expect(vatBreakdown(12500)).toEqual({ netCents: 10000, vatCents: 2500, grossCents: 12500, ratePercent: 25 });
  });

  it("always adds up, whatever the rounding", async () => {
    const { vatBreakdown } = await withBusiness({
      legal: { vatRegistered: true },
      invoiceVat: { ratePercent: 25, pricesIncludeVat: true },
    });
    for (const total of [1, 99, 8550, 12345, 99999]) {
      const result = vatBreakdown(total)!;
      expect(result.netCents + result.vatCents).toBe(result.grossCents);
      expect(result.grossCents).toBe(total);
    }
  });

  it("gives nothing when the business is not VAT-registered", async () => {
    const { vatBreakdown, vatSetupMissing } = await withBusiness({ legal: { vatRegistered: false }, invoiceVat: null });
    expect(vatBreakdown(10000)).toBeNull();
    expect(vatSetupMissing()).toBe(false);
  });

  it("reports a missing setup while a VAT-registered business has none", async () => {
    const { vatBreakdown, vatSetupMissing } = await withBusiness({ legal: { vatRegistered: true }, invoiceVat: null });
    expect(vatBreakdown(10000)).toBeNull();
    expect(vatSetupMissing()).toBe(true);
  });
});
