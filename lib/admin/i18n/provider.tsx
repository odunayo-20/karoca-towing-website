"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

import type { Locale } from "./config";
import type { AdminDictionary } from "./types";

interface AdminI18nValue {
  locale: Locale;
  t: AdminDictionary;
}

const AdminI18nContext = createContext<AdminI18nValue | null>(null);

/** Gives client components the portal wording; the server layout fills it in. */
export function AdminI18nProvider({ locale, t, children }: AdminI18nValue & { children: ReactNode }) {
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.lang;
    html.lang = locale;
    // Leaving the portal for the public site must not carry the portal's language along,
    // or the next page hydrates against a different `lang` and logs a mismatch.
    return () => {
      html.lang = previous;
    };
  }, [locale]);
  return <AdminI18nContext value={{ locale, t }}>{children}</AdminI18nContext>;
}

function useAdminI18n() {
  const value = useContext(AdminI18nContext);
  if (!value) throw new Error("useAdminT must be used inside AdminI18nProvider");
  return value;
}

/** Portal wording in the staff member's language, for client components. */
export const useAdminT = () => useAdminI18n().t;

/** The language code, for dates and numbers in client components. */
export const useAdminLocale = () => useAdminI18n().locale;
