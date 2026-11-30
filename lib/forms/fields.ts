import { z } from "zod";

/** A required phone number in any common notation, with the error code given. */
export function requiredPhone<Error extends string>(error: Error) {
  return z
    .string()
    .trim()
    .min(6, { error })
    .max(30, { error })
    .regex(/^[+\d\s()/-]+$/, { error });
}
