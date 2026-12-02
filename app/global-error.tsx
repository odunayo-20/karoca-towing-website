"use client";

import "./globals.css";

import * as Sentry from "@sentry/nextjs";
import { useParams } from "next/navigation";
import { useEffect } from "react";

import { StatusScreen } from "@/components/status-screen";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { getStatusMessages } from "@/lib/i18n/status-messages";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** Replaces the whole layout when the layout itself fails, so it renders its own html. */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const { lang } = useParams<{ lang?: string }>();
  const { locale, messages } = getStatusMessages(lang);

  useEffect(() => {
    console.error(error);
    Sentry.captureException(error);
    trackEvent("Error shown", { screen: "globalError" });
  }, [error]);

  return (
    <html lang={locale}>
      <body className="min-h-full bg-ink">
        <StatusScreen
          title={messages.error.title}
          text={messages.error.text}
          callLabel={messages.call}
        >
          <Button variant="inverse" size="xl" onClick={reset}>
            {messages.error.retry}
          </Button>
        </StatusScreen>
      </body>
    </html>
  );
}
