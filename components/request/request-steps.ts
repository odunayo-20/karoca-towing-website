import type { DefaultValues, FieldPath } from "react-hook-form";

import { towRequestSchema, type TowRequestInput } from "@/lib/tow-request/schema";

/** The flow's steps in order; each one before "review" fills one part of the request. */
export const requestSteps = ["pickup", "details", "destination", "contact", "review"] as const;

export type RequestStep = (typeof requestSteps)[number];

export type RequestSection = Exclude<RequestStep, "review">;

export type RequestDraft = DefaultValues<TowRequestInput> & { idempotencyKey: string };

/**
 * The fields each step validates before moving on. Listed one by one because
 * triggering a whole object stays invalid after its first error is fixed.
 */
export const stepFields: Record<RequestSection, FieldPath<TowRequestInput>[]> = {
  pickup: ["pickup.address", "pickup.note"],
  details: ["details.situation", "details.vehicle", "details.plate"],
  destination: ["destination.kind", "destination.address"],
  contact: ["contact.name", "contact.phone", "contact.email", "contact.payment", "contact.notes"],
};

export function isRequestStep(value: string | null): value is RequestStep {
  return (requestSteps as readonly (string | null)[]).includes(value);
}

/** The first step whose answers are missing or invalid, or "review" when all are complete. */
export function firstIncompleteStep(values: RequestDraft): RequestStep {
  for (const step of requestSteps) {
    if (step === "review") break;
    if (!towRequestSchema.shape[step].safeParse(values[step]).success) return step;
  }
  return "review";
}

export function emptyDraft(): RequestDraft {
  return {
    idempotencyKey: crypto.randomUUID(),
    pickup: { address: "", position: null, note: "" },
    details: { plate: "" },
    destination: { kind: "advise", address: "", position: null },
    contact: { name: "", phone: "", email: "", payment: "cash", notes: "" },
  };
}
