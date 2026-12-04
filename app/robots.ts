import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/seo";

/**
 * robots.txt is public, so it must not list private paths: that would hand
 * anyone a map of them. The staff and business areas, sign-in and the internal
 * API are kept out of search by `noindex` instead (the staff layout's metadata
 * and the `X-Robots-Tag` header in next.config.ts), and protected by real
 * authentication. Nothing on the public site links to them.
 * Request tracking pages (/{lang}/request/{id}) use their own noindex tag.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
    host: siteUrl.origin,
  };
}
