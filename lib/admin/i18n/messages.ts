import type { Locale } from "@/lib/i18n/config";

import type { AdminMessages } from "./types";

/** Loaded on demand so a request only reads its own language. */
export const adminMessageLoaders: Record<Locale, () => Promise<{ default: AdminMessages }>> = {
  en: () => import("./messages/en"),
  hr: () => import("./messages/hr"),
  de: () => import("./messages/de"),
  it: () => import("./messages/it"),
  cs: () => import("./messages/cs"),
  pl: () => import("./messages/pl"),
  sl: () => import("./messages/sl"),
  es: () => import("./messages/es"),
};
