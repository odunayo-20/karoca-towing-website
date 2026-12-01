import { NextResponse, type NextRequest } from "next/server";

import { locales } from "@/lib/i18n/config";
import { detectLocale } from "@/lib/i18n/detect-locale";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const locale = detectLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next.js internals, the staff and business areas (English only, no
  // language prefix), the generated app icons (served without an extension),
  // and any path that looks like a file (has an extension).
  matcher: ["/((?!_next|api$|api/|account$|account/|admin$|admin/|dispatch$|dispatch/|business$|business/|sign-in$|sign-in/|icon$|apple-icon$|.*\\..*).*)"],
};
