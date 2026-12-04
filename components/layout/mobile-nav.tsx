"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

import { LanguageLinks } from "./language-links";

export interface NavLink {
  href: string;
  label: string;
  /** Drawn in the brand colour: a call to action among the plain pages. */
  accent?: boolean;
}

interface MobileNavProps {
  locale: Locale;
  links: NavLink[];
  labels: { menu: string; close: string; mainNav: string; languages: string };
}

/** Menu for screens below `lg`: large numbered links, the current page in orange. */
export function MobileNav({ locale, links, labels }: MobileNavProps) {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger
        aria-label={labels.menu}
        className={buttonVariants({
          variant: "inverse",
          size: "touch",
          className: "rounded-full",
        })}
      >
        <Menu aria-hidden="true" />
        <span className="hidden sm:inline">{labels.menu}</span>
      </SheetTrigger>
      <SheetContent
        showCloseButton={false}
        className="gap-8 border-ink-foreground/10 bg-ink p-5 text-ink-foreground data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <div className="flex items-center justify-between">
          <SheetTitle className="text-sm font-semibold tracking-[0.12em] text-primary uppercase">
            {labels.menu}
          </SheetTitle>
          <SheetClose
            aria-label={labels.close}
            className={buttonVariants({
              variant: "inverse",
              size: "touch",
              className: "rounded-full",
            })}
          >
            <X aria-hidden="true" />
          </SheetClose>
        </div>

        <nav aria-label={labels.mainNav}>
          <ul className="flex flex-col">
            {links.map((link, index) => {
              const current =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href}>
                  <SheetClose
                    nativeButton={false}
                    render={
                      <Link
                        href={link.href}
                        aria-current={current ? "page" : undefined}
                      />
                    }
                    className={cn(
                      "group flex min-h-16 items-center gap-4 border-b border-ink-foreground/10 font-heading text-3xl font-extrabold tracking-tight uppercase",
                      current || link.accent
                        ? "text-primary"
                        : "text-ink-foreground",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="w-8 text-sm font-semibold tracking-widest text-ink-muted tabular-nums"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1">{link.label}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                    />
                  </SheetClose>
                </li>
              );
            })}
          </ul>
        </nav>

        <LanguageLinks locale={locale} label={labels.languages} />
      </SheetContent>
    </Sheet>
  );
}
