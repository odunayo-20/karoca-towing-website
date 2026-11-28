import { Phone } from "lucide-react";
import type { ComponentProps } from "react";

import { buttonVariants } from "@/components/ui/button";
import { business } from "@/lib/business";

type CallButtonProps = Omit<ComponentProps<"a">, "href"> &
  Parameters<typeof buttonVariants>[0];

/** A `tel:` link styled as a button. The only place that links to the phone. */
export function CallButton({
  variant,
  size,
  className,
  children,
  ...props
}: CallButtonProps) {
  return (
    <a
      href={business.phone.href}
      className={buttonVariants({ variant, size, className })}
      {...props}
    >
      <Phone aria-hidden="true" />
      {children}
    </a>
  );
}
