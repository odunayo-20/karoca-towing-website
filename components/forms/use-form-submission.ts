import { useEffect, useRef, useState, useTransition } from "react";

import type { BotSignals, FormResult, FormServerError } from "@/lib/forms/result";

/**
 * Shared submit flow for the site's forms: bot signals, pending state,
 * server errors and the sent confirmation.
 */
export function useFormSubmission<Fields>(
  send: (fields: Fields, signals: BotSignals) => Promise<FormResult>,
  onSent: () => void,
) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<FormServerError | null>(null);
  const [pending, startTransition] = useTransition();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);

  // Restart the fill timer whenever a fresh form is shown.
  useEffect(() => {
    openedAt.current = Date.now();
  }, [sent]);

  const submit = (fields: Fields) => {
    setServerError(null);
    startTransition(async () => {
      try {
        const result = await send(fields, {
          website: honeypotRef.current?.value ?? "",
          fillTimeMs: Date.now() - openedAt.current,
        });
        if (result.ok) {
          onSent();
          setSent(true);
        } else {
          // "invalid" means client validation was bypassed; show the generic error.
          setServerError(result.error === "invalid" ? "failed" : result.error);
        }
      } catch {
        setServerError("failed");
      }
    });
  };

  return {
    sent,
    showFormAgain: () => setSent(false),
    serverError,
    pending,
    honeypotRef,
    submit,
  };
}
