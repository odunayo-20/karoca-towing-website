import { ArrowLeft, Phone } from "lucide-react";
import { Barlow_Condensed } from "next/font/google";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageLoading } from "@/components/admin/page-loading";
import { SignInForm } from "@/components/admin/sign-in-form";
import { BrandLogo } from "@/components/layout/brand-logo";
import { homePath } from "@/lib/auth/guard";
import { getSessionUser } from "@/lib/auth/session";
import { business } from "@/lib/business";
import { defaultLocale } from "@/lib/i18n/config";

export const metadata = { title: "Sign in" };

/** The staff layout does not load the brand heading font, so this page brings its own. */
const headingFont = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["700", "800"],
  style: "italic",
  display: "swap",
});

export default function SignInPage() {
  return (
    <PageLoading>
      <SignInPageContent />
    </PageLoading>
  );
}

async function SignInPageContent() {
  const user = await getSessionUser();
  if (user) redirect(homePath(user));

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative flex flex-col justify-between gap-12 bg-ink px-6 pt-8 pb-10 text-ink-foreground sm:px-10 lg:px-14 lg:pt-12 lg:pb-14">
        <Link
          href={`/${defaultLocale}`}
          aria-label={business.name}
          className="self-start rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <BrandLogo className="h-16 sm:h-20 lg:h-24" />
        </Link>

        <div className="hidden max-w-lg flex-col gap-5 lg:flex">
          <p className="text-sm font-bold tracking-[0.25em] text-primary uppercase">
            {business.name}
          </p>
          <h2
            className={`${headingFont.className} text-6xl leading-[0.95] font-extrabold text-balance uppercase`}
          >
            Staff and business <span className="text-primary">sign-in</span>
          </h2>
          <p className="text-lg leading-relaxed text-ink-foreground/80">
            For our dispatchers, drivers and business customers. You do not need an account to
            ask for a tow.
          </p>
        </div>

        <div className="hidden flex-col gap-4 lg:flex">
          <a
            href={business.phone.href}
            className="inline-flex items-center gap-2 self-start font-semibold text-ink-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <Phone aria-hidden="true" className="size-4 text-primary" />
            {business.phone.display}
          </a>
        </div>

        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2 bg-primary" />
      </section>

      <section className="flex items-center justify-center bg-background px-4 py-12 sm:px-10">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h1
              className={`${headingFont.className} text-5xl leading-none font-extrabold uppercase`}
            >
              Sign in
            </h1>
            <p className="text-muted-foreground">
              Use the email and password you were given.
              <span className="lg:hidden"> You do not need an account to ask for a tow.</span>
            </p>
          </div>

          <SignInForm />

          <div className="flex flex-col gap-3 border-t border-border pt-6 text-sm">
            <Link
              href={`/${defaultLocale}`}
              className="inline-flex min-h-11 items-center gap-2 self-start font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              {business.name}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
