import { z } from "zod";

/** True for a real UUID. Stricter than a pattern of hex digits and dashes, which "------…" also passes. */
export const isUuid = (value: string) => z.uuid().safeParse(value).success;
