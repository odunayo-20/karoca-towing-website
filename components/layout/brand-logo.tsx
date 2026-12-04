import Image from "next/image";

import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

/**
 * The logo for the header. The file is a 2:1 picture with wide black margins,
 * so it is cropped to the artwork (about 80–1085 px across, 90–560 px down of
 * 1200×600) and the black is blended into whatever dark surface it sits on.
 * Give the height with `className`; the width follows.
 */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn("relative block aspect-[1005/470] overflow-hidden", className)}
    >
      <Image
        src="/karoca-logo.png"
        alt={business.name}
        width={1200}
        height={600}
        priority
        sizes="160px"
        className="absolute max-w-none mix-blend-lighten"
        style={{ width: "119.4%", left: "-7.96%", top: "-19.15%" }}
      />
    </span>
  );
}
