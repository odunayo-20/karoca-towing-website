import type { Locale } from "./config";

import type { AdminMessages } from "./types";

/** Loaded on demand so a request only reads its own language. */
export const adminMessageLoaders: Record<Locale, () => Promise<{ default: AdminMessages }>> = {
  en: () => import("./messages/en"),
  hr: () => import("./messages/hr"),
};
