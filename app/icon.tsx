import { ImageResponse } from "next/og";

import { BrandMark } from "@/components/brand-mark";

export const contentType = "image/png";

/**
 * Google only shows a favicon whose side is a multiple of 48 px, so the icon is
 * offered at 48, 96 and 192 px. Browsers pick the size they need from these.
 */
const sizes = [48, 96, 192];

export function generateImageMetadata() {
  return sizes.map((side) => ({
    id: String(side),
    size: { width: side, height: side },
    contentType,
  }));
}

/** This Next.js version hands the chosen size over as `params.__metadata_id__`. */
export default async function Icon({ params }: { params: Promise<{ __metadata_id__: string }> }) {
  const requested = Number((await params).__metadata_id__);
  const side = sizes.includes(requested) ? requested : sizes[0];
  return new ImageResponse(<BrandMark size={side} radius={Math.round(side * 0.22)} />, { width: side, height: side });
}
