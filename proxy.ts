import { NextResponse, type NextRequest } from "next/server";

import { defaultLocale, locales } from "@/lib/i18n/config";

/** Staff and business areas that need a signed-in user (/business itself is the public landing page). */
const isProtected = (pathname: string) =>
  /^\/(admin|dispatch|account)(\/|$)/.test(pathname) || pathname.startsWith("/business/");

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Send visitors without a session cookie to sign-in with a real 307 before anything renders.
  // This is only a quick check; the pages still verify the session against the database.
  if (isProtected(pathname)) {
    if (request.cookies.has("session")) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  // Always default to Croatian, regardless of the browser's language.
  const url = request.nextUrl.clone();
  if (pathname === "/") {
    // Answer the bare address with the page itself, not a redirect: link-preview crawlers
    // (Facebook, WhatsApp, LinkedIn) often do not follow a temporary redirect, so a shared
    // root link would show no preview. The page's canonical and og:url still name /hr.
    url.pathname = `/${defaultLocale}`;
    return NextResponse.rewrite(url);
  }
  url.pathname = `/${defaultLocale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    // Public pages: add the language prefix. Skips Next.js internals, the staff and
    // business areas (English only), the generated app icons, and file-like paths.
    "/((?!_next|api$|api/|account$|account/|admin$|admin/|dispatch$|dispatch/|business$|business/|sign-in$|sign-in/|icon$|icon/|apple-icon$|.*\\..*).*)",
    // Staff and business areas: require a session cookie.
    "/admin/:path*",
    "/dispatch/:path*",
    "/account/:path*",
    "/business/:path+",
  ],
};
