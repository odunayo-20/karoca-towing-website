"use client";

import * as Sentry from "@sentry/nextjs";
import { useParams } from "next/navigation";
import { useEffect } from "react";

import { StatusScreen } from "@/components/status-screen";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { getStatusMessages } from "@/lib/i18n/status-messages";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const { lang } = useParams<{ lang?: string }>();
  const { messages } = getStatusMessages(lang);

  useEffect(() => {
    // The browser console only; details never appear on the page.
    console.error(error);
    Sentry.captureException(error);
    trackEvent("Error shown", { screen: "error" });
  }, [error]);

  return (
    <StatusScreen
      title={messages.error.title}
      text={messages.error.text}
      callLabel={messages.call}
    >
      <Button variant="inverse" size="xl" onClick={reset}>
        {messages.error.retry}
      </Button>
    </StatusScreen>
  );
}
