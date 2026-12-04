import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Condensed } from "next/font/google";
import { Suspense, type ReactNode } from "react";

import "../globals.css";

import { AdminI18n } from "@/lib/admin/i18n/provider-server";
import { QueryProvider } from "@/components/query-provider";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexCondensed = IBM_Plex_Sans_Condensed({
  variable: "--font-plex-condensed",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Karoca Transporti", template: "%s · Karoca Transporti" },
  // Staff and customer areas stay out of search results.
  robots: { index: false, follow: false },
};

/**
 * Root layout of the staff and business areas. They have no language prefix
 * (the staff member's language is a cookie), so they sit beside the public [lang] site.
 */
export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="hr"
      // The portal sets <html lang> to the staff member's language once it loads, and browser
      // translation tools change it too, so it may differ from the server's value at hydration.
      suppressHydrationWarning
      // Browser translation rewrites text nodes under React and breaks updates (insertBefore errors).
      translate="no"
      className={`${plexSans.variable} ${plexCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-muted text-foreground">
        {/* Pages read the signed-in user, which is only known per request. */}
        <Suspense fallback={<p className="p-6 text-muted-foreground">Učitavanje…</p>}><AdminI18n><QueryProvider>{children}</QueryProvider></AdminI18n></Suspense>
      </body>
    </html>
  );
}
