import Image from "next/image";

import { cn } from "@/lib/utils";

/** Decorative logo card on the brand background with a road stripe. */
export function LogoPanel({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-3xl bg-ink ring-1 ring-ink-foreground/10",
        className,
      )}
    >
      <div className="p-8 sm:p-10">
        <Image
          src="/karoca-logo.png"
          alt=""
          width={1200}
          height={600}
          sizes="(min-width: 1024px) 480px, 90vw"
          className="h-auto w-full"
        />
      </div>
      <div className="hazard-stripe h-3" aria-hidden="true" />
    </div>
  );
}
