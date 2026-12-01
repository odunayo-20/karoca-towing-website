import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import { getDictionary } from "@/lib/i18n/dictionary";

import { adminDefaultLocale, adminLocaleCookie, isLocale, type Locale } from "./config";
import { adminMessageLoaders } from "./messages";
import type { AdminDictionary } from "./types";

/** The language this staff member chose, from their cookie. Reads the request, so call it inside Suspense. */
export async function getAdminLocale(): Promise<Locale> {
  const value = (await cookies()).get(adminLocaleCookie)?.value ?? "";
  return isLocale(value) ? value : adminDefaultLocale;
}

/** Portal wording for one language. Without an argument it uses the signed-in staff member's choice. */
export const getAdminI18n = cache(async (locale?: Locale): Promise<{ locale: Locale; t: AdminDictionary }> => {
  const chosen = locale ?? (await getAdminLocale());
  const [messages, publicSite] = await Promise.all([adminMessageLoaders[chosen](), getDictionary(chosen)]);
  return {
    locale: chosen,
    t: {
      ...messages.default,
      situations: publicSite.requestPage.details.situations,
      vehicles: publicSite.requestPage.details.vehicles,
    },
  };
});
