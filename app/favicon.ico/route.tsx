import { ImageResponse } from "next/og";

import { BrandMark } from "@/components/brand-mark";

/**
 * Many crawlers and older browsers ask for /favicon.ico directly, ignoring the
 * link tags. This answers them with the same mark (96 px, a multiple of 48 for Google).
 */
export function GET() {
  return new ImageResponse(<BrandMark size={96} radius={21} />, { width: 96, height: 96 });
}
