import { describe, expect, it } from "vitest";

import { towRequestSchema } from "./schema";

const valid = {
  idempotencyKey: "3f1c1f4a-0000-4000-8000-000000000001",
  pickup: { address: "Obala kneza Branimira 1, Zadar", position: { lat: 44.11, lng: 15.23 }, note: "" },
  details: { situation: "flatTyre", vehicle: "car", plate: "" },
  destination: { kind: "advise", address: "", position: null },
  contact: { name: "Ana", phone: "+385 91 000 0000", email: "", payment: "cash", notes: "" },
};

/** The first error code the schema gives for a change to the valid request. */
function errorFor(change: (request: typeof valid) => void) {
  const copy = structuredClone(valid);
  change(copy);
  const result = towRequestSchema.safeParse(copy);
  return result.success ? null : result.error.issues[0]?.message;
}

describe("towRequestSchema", () => {
  it("accepts a complete request", () => {
    expect(towRequestSchema.safeParse(valid).success).toBe(true);
  });

  it("needs a pickup address", () => {
    expect(errorFor((r) => (r.pickup.address = " "))).toBe("pickupRequired");
  });

  it("needs a situation and a vehicle", () => {
    expect(errorFor((r) => ((r.details as { situation: string }).situation = ""))).toBe("situationRequired");
    expect(errorFor((r) => ((r.details as { vehicle: string }).vehicle = "boat"))).toBe("vehicleRequired");
  });

  it("needs a destination address only when the customer chose one", () => {
    expect(errorFor((r) => ((r.destination as { kind: string }).kind = "address"))).toBe("destinationRequired");
    expect(
      errorFor((r) => {
        (r.destination as { kind: string }).kind = "address";
        r.destination.address = "Autoservis, Zadar";
      }),
    ).toBeNull();
  });

  it("needs a name and a phone number that looks like one", () => {
    expect(errorFor((r) => (r.contact.name = ""))).toBe("nameRequired");
    expect(errorFor((r) => (r.contact.phone = "abc"))).toBe("phoneRequired");
    expect(errorFor((r) => (r.contact.phone = "12"))).toBe("phoneRequired");
  });

  it("allows an empty email but refuses a broken one", () => {
    expect(errorFor((r) => (r.contact.email = ""))).toBeNull();
    expect(errorFor((r) => (r.contact.email = "notanemail"))).toBe("emailInvalid");
  });

  it("refuses text that is far too long", () => {
    expect(errorFor((r) => (r.contact.notes = "x".repeat(1001)))).toBe("textLong");
    expect(errorFor((r) => (r.pickup.note = "x".repeat(201)))).toBe("textLong");
  });

  it("needs the duplicate-guard key to be a real UUID", () => {
    expect(errorFor((r) => (r.idempotencyKey = "nope"))).toBeTruthy();
  });
});
