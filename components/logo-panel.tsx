import Image from "next/image";

import { cn } from "@/lib/utils";

/** Decorative logo card on a raised graphite surface with a hazard stripe. */
export function LogoPanel({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-3xl bg-ink-raised ring-1 ring-ink-foreground/10",
        className,
      )}
    >
      <div className="p-8 sm:p-10">
        <Image
          src="/logo.png"
          alt=""
          width={2172}
          height={724}
          sizes="(min-width: 1024px) 480px, 90vw"
          className="h-auto w-full"
        />
      </div>
      <div className="hazard-stripe h-3" aria-hidden="true" />
    </div>
  );
}
