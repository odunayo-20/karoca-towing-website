import { CalendarDays } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface BookingPromoProps {
  locale: Locale;
  labels: Dictionary["bookingPage"]["promo"];
}

/** Points visitors with a planned, non-urgent transport to the booking form. */
export function BookingPromo({ locale, labels }: BookingPromoProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl bg-amber-soft p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ink text-primary"
        >
          <CalendarDays className="size-6" />
        </span>
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{labels.title}</h2>
          <p className="mt-1 max-w-xl text-muted-foreground">{labels.text}</p>
        </div>
      </div>
      <Link
        href={`/${locale}/booking`}
        className={buttonVariants({
          variant: "ink",
          size: "xl",
          className: "w-full shrink-0 sm:w-auto",
        })}
      >
        {labels.link}
      </Link>
    </div>
  );
}
