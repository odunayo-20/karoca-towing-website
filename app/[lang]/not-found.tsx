"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";

import { StatusScreen } from "@/components/status-screen";
import { buttonVariants } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { getStatusMessages } from "@/lib/i18n/status-messages";

/** Client Component because not-found screens receive no route params as props. */
export default function NotFound() {
  const { lang } = useParams<{ lang?: string }>();
  const { locale, messages } = getStatusMessages(lang);

  useEffect(() => trackEvent("Error shown", { screen: "notFound" }), []);

  return (
    <StatusScreen
      title={messages.notFound.title}
      text={messages.notFound.text}
      callLabel={messages.call}
    >
      <Link
        href={`/${locale}`}
        className={buttonVariants({ variant: "inverse", size: "xl" })}
      >
        {messages.home}
      </Link>
    </StatusScreen>
  );
}
