import { Phone } from "lucide-react";
import type { ComponentProps } from "react";

import { buttonVariants } from "@/components/ui/button";
import { business } from "@/lib/business";

/** Attribute on prominent call buttons; the mobile call bar hides while one is visible. */
export const CALL_CTA_ATTRIBUTE = "data-call-cta";

type CallButtonProps = Omit<ComponentProps<"a">, "href"> &
  Parameters<typeof buttonVariants>[0] & {
    /** A large in-page call action (hero, intro, call band). */
    prominent?: boolean;
  };

/** A `tel:` link styled as a button. The only place that links to the phone. */
export function CallButton({
  variant,
  size,
  className,
  prominent = false,
  children,
  ...props
}: CallButtonProps) {
  return (
    <a
      href={business.phone.href}
      className={buttonVariants({ variant, size, className })}
      {...(prominent ? { [CALL_CTA_ATTRIBUTE]: "" } : {})}
      {...props}
    >
      <Phone aria-hidden="true" />
      {children}
    </a>
  );
}
