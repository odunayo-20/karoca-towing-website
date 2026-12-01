"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { adminLocaleCookie, isLocale } from "./config";

/** Remembers the staff member's language for a year; ignores anything that is not a supported language. */
export async function setAdminLocale(locale: string) {
  if (!isLocale(locale)) return;
  (await cookies()).set(adminLocaleCookie, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
