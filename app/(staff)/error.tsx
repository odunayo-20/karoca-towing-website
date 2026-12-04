"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** Shown when a staff or business screen fails, most often because the database cannot be reached. */
export default function StaffErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Details go to the console and error tracking only, never onto the page.
    console.error(error);
    Sentry.captureException(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-md flex-col gap-5" role="alert">
        <div aria-hidden="true" className="h-1.5 w-16 bg-primary" />
        <h1 className="font-heading text-4xl leading-none font-extrabold uppercase">
          Something went wrong
        </h1>
        <p className="text-muted-foreground">
          We could not load this page. This is usually a short loss of internet connection. Check
          your connection and try again.
        </p>
        <Button size="touch" className="self-start" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}
