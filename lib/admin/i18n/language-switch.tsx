"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { setAdminLocale } from "./actions";
import { adminLocales, localeNames } from "./config";
import { useAdminLocale, useAdminT } from "./provider";

/** Lets staff pick the portal language; the choice is kept in a cookie. */
export function LanguageSwitch({ tone = "light" }: { tone?: "light" | "dark" }) {
  const locale = useAdminLocale();
  const t = useAdminT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const dark = tone === "dark";

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{t.common.language}</span>
      <Languages
        aria-hidden="true"
        className={`pointer-events-none absolute start-2.5 size-4 ${dark ? "text-ink-muted" : "text-muted-foreground"}`}
      />
      <select
        value={locale}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value;
          startTransition(async () => {
            await setAdminLocale(next);
            router.refresh();
          });
        }}
        className={
          dark
            ? "h-9 rounded-lg border border-ink-foreground/15 bg-transparent ps-8 pe-2 text-sm text-ink-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            : "h-9 rounded-lg border border-input bg-background ps-8 pe-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
        }
      >
        {adminLocales.map((code) => (
          <option key={code} value={code} className="text-foreground">
            {localeNames[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
