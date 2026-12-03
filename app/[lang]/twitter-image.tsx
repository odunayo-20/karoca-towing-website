import { business } from "@/lib/business";

import OpengraphImage from "./opengraph-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = business.name;

/** Same card as the Open Graph image, for X and other Twitter-style previews. */
export default OpengraphImage;
