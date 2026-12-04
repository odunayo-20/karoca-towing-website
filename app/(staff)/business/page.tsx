import { FileText, ListChecks, MapPinned } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { DemoForm } from "@/components/admin/demo-form";
import { CallButton } from "@/components/call-button";
import { buttonVariants } from "@/components/ui/button";
import { business } from "@/lib/business";
import { defaultLocale } from "@/lib/i18n/config";

export const metadata = {
  title: "For insurers, fleets and garages",
  description: `Towing and roadside help for businesses in ${business.city}: book a tow in one form, follow it live, and get one invoice a month.`,
  // The public business page may be found in search, unlike the signed-in screens.
  robots: { index: true, follow: true },
};

const benefits = [
  {
    icon: ListChecks,
    title: "Book in one form",
    text: "Your team enters the customer, vehicle, pickup and destination. The dispatch desk sees it at once.",
  },
  {
    icon: MapPinned,
    title: "Follow every job",
    text: "A live list and map show each job's status, and which ones have waited longer than your agreed arrival time.",
  },
  {
    icon: FileText,
    title: "One invoice a month",
    text: "Each invoice lists every job with its time, route and agreed price. A line can be disputed from the job.",
  },
] as const;

export default function BusinessLandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-ink text-ink-foreground">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link href={`/${defaultLocale}`} className="shrink-0 rounded-md">
            <Image src="/karoca-logo.png" alt={business.name} width={1200} height={600} priority sizes="132px" className="h-10 w-auto" />
          </Link>
          <Link href="/sign-in" className={`${buttonVariants({ variant: "inverse", size: "touch" })} ms-auto`}>
            Business sign in
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-ink text-ink-foreground">
          <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_26rem] lg:items-start lg:py-16">
            <div className="flex flex-col gap-5">
              <p className="text-sm font-semibold tracking-wide text-primary uppercase">For insurers, fleets and garages</p>
              <h1 className="font-heading text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                Roadside help your customers will thank you for
              </h1>
              <p className="max-w-prose text-lg text-ink-muted">
                Dispatch a tow in one form, follow it live, and get one clear invoice a month. {business.name} works
                from {business.city}.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="#demo" className={buttonVariants({ size: "xl" })}>
                  Request a demo
                </a>
                <CallButton variant="inverse" size="xl">
                  {business.phone.display}
                </CallButton>
              </div>
            </div>
            <div id="demo" className="scroll-mt-24">
              <DemoForm />
            </div>
          </div>
        </section>

        <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 id="how" className="text-2xl font-bold tracking-tight sm:text-3xl">
            What your team gets
          </h2>
          <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex flex-col gap-3 rounded-2xl border border-border p-5">
                <Icon aria-hidden="true" className="size-7" />
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">
        {business.legal ? `${business.name} · ${business.legal.name}` : business.name}
      </footer>
    </div>
  );
}
