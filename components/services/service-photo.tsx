import Image from "next/image";

import { serviceIcons } from "@/components/service-icons";
import type { ServiceKey } from "@/lib/business";
import { serviceImages } from "@/lib/service-images";

interface ServicePhotoProps {
  service: ServiceKey;
  /** Two-digit position shown on the label, e.g. "01". */
  index: string;
  sizes: string;
  priority?: boolean;
  /** Sizing classes for the frame, e.g. an aspect ratio. */
  className: string;
}

/** A service photo with a square ink label (icon and number) in the corner. */
export function ServicePhoto({
  service,
  index,
  sizes,
  priority = false,
  className,
}: ServicePhotoProps) {
  const Icon = serviceIcons[service];

  return (
    <div className={`relative overflow-hidden bg-ink ${className}`}>
      <Image
        src={serviceImages[service]}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 flex items-center gap-3 bg-ink py-3 pr-5 pl-4 text-ink-foreground"
      >
        <Icon className="size-5 text-primary" />
        <span className="text-sm font-semibold tracking-widest tabular-nums">
          {index}
        </span>
      </div>
    </div>
  );
}
