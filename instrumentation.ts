import * as Sentry from "@sentry/nextjs";

import { sentryOptions } from "@/lib/sentry";

export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") Sentry.init(sentryOptions);
}

/** Reports errors thrown while rendering pages, route handlers and actions on the server. */
export const onRequestError = Sentry.captureRequestError;
