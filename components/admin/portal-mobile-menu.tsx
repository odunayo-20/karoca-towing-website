"use client";

import { Menu, X } from "lucide-react";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { useAdminT } from "@/lib/admin/i18n/provider";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

/** Opens the sidebar as a panel on screens below `lg`, where the sidebar is hidden. */
export function PortalMobileMenu({
  children,
  triggerTone = "dark",
}: {
  children: ReactNode;
  /** "dark": the button sits on a dark bar. "light": it sits on a light bar. */
  triggerTone?: "dark" | "light";
}) {
  const t = useAdminT();
  return (
    <Sheet>
      <SheetTrigger
        className={buttonVariants({ variant: triggerTone === "dark" ? "inverse" : "outline", size: "touch" })}
      >
        <Menu aria-hidden="true" />
        {t.shell.menu}
      </SheetTrigger>
      <SheetContent showCloseButton={false} className="gap-4 border-ink-foreground/10 bg-ink p-4 text-ink-foreground">
        <div className="flex items-center justify-between">
          <SheetTitle className="text-lg font-bold text-ink-foreground">{t.shell.menu}</SheetTitle>
          <SheetClose aria-label={t.shell.closeMenu} className={buttonVariants({ variant: "inverse", size: "touch" })}>
            <X aria-hidden="true" />
          </SheetClose>
        </div>
        {children}
      </SheetContent>
    </Sheet>
  );
}
