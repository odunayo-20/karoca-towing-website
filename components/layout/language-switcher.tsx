"use client";

import { Check, Globe } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { localeNames, locales, type Locale } from "@/lib/i18n/config";

interface LanguageSwitcherProps {
  locale: Locale;
  label: string;
}

export function LanguageSwitcher({ locale, label }: LanguageSwitcherProps) {
  const pathname = usePathname();

  // Swap only the leading locale segment so the visitor stays on the same page.
  const hrefFor = (target: Locale) =>
    pathname.replace(/^\/[^/]+/, `/${target}`);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className={buttonVariants({ variant: "inverse", size: "touch" })}
      >
        <Globe aria-hidden="true" />
        <span aria-hidden="true">{locale.toUpperCase()}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {locales.map((target) => (
          <DropdownMenuItem
            key={target}
            render={<Link href={hrefFor(target)} hrefLang={target} />}
            className="min-h-10 justify-between"
          >
            {localeNames[target]}
            {target === locale ? <Check aria-hidden="true" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
