import { Phone } from "lucide-react";
import Image from "next/image";

import { business } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { LanguageLinks } from "./language-links";

interface SiteFooterProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function SiteFooter({ locale, dictionary }: SiteFooterProps) {
  const { footer } = dictionary;

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="hazard-stripe h-2" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
        <div className="flex flex-col items-start gap-4">
          <Image
            src="/logo.png"
            alt={business.name}
            width={2172}
            height={724}
            sizes="160px"
            className="h-14 w-auto"
          />
          <a
            href={business.phone.href}
            className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold"
          >
            <Phone aria-hidden="true" className="size-5 text-primary" />
            {business.phone.display}
          </a>
        </div>

        <LanguageLinks locale={locale} label={footer.languages} />
      </div>
      {/* Extra bottom space on phones so the call bar never covers this line. */}
      <p className="border-t border-ink-foreground/10 px-4 pt-4 pb-24 text-center text-sm text-ink-muted lg:pb-4">
        © {business.name}. {footer.rights}
      </p>
    </footer>
  );
}
