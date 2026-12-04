"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import type { NavLink } from "./mobile-nav";

/**
 * The main links as a rounded pill, the current page filled in orange.
 * A page counts as current for its own path and anything below it.
 */
export function DesktopNav({
  links,
  label,
}: {
  links: NavLink[];
  label: string;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={label}
      className="hidden items-center gap-1 rounded-full bg-ink-raised p-1 ring-1 ring-ink-foreground/10 xl:flex"
    >
      {links.map((link) => {
        const current =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              current
                ? "bg-primary text-primary-foreground"
                : link.accent
                  ? "text-primary ring-1 ring-primary/50 hover:bg-primary/10"
                  : "text-ink-muted hover:text-ink-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
