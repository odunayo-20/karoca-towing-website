import { business } from "@/lib/business";
import { locales } from "@/lib/i18n/config";

import OpengraphImage from "./opengraph-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = business.name;

/** Built once per language at deploy time, so crawlers get it from the CDN instantly. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Same card as the Open Graph image, for X and other Twitter-style previews. */
export default OpengraphImage;
