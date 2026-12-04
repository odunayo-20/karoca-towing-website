import type { MetadataRoute } from "next";

import { locales } from "@/lib/i18n/config";
import { languageUrls, sitePaths, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const absolute = (path: string) => new URL(path, siteUrl).toString();

  // The business landing page is English only, so it has no language alternates.
  const businessPage = { url: absolute("/business") };

  const localizedPages = sitePaths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(
        Object.entries(languageUrls(path)).map(([locale, url]) => [
          locale,
          absolute(url),
        ]),
      ),
      // Matches the page head: the root redirects by browser language.
      "x-default": absolute("/"),
    };
    return locales.map((locale) => ({
      url: absolute(`/${locale}${path}`),
      alternates: { languages },
    }));
  });

  return [...localizedPages, businessPage];
}
