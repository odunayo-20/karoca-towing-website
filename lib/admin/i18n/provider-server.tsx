import type { ReactNode } from "react";

import { AdminI18nProvider } from "./provider";
import { getAdminI18n } from "./server";

/** Wraps the staff area so client components can read the chosen language. */
export async function AdminI18n({ children }: { children: ReactNode }) {
  const { locale, t } = await getAdminI18n();
  return (
    <AdminI18nProvider locale={locale} t={t}>
      {children}
    </AdminI18nProvider>
  );
}
