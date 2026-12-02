import type * as SentryModule from "@sentry/nextjs";

import { sentryOptions } from "@/lib/sentry";

/**
 * Error reporting loads once the page has finished loading, so its code does not
 * compete with the first paint. Errors in the first moments are not reported.
 */
let sentry: typeof SentryModule | null = null;

if (sentryOptions.enabled) {
  const start = () =>
    import("@sentry/nextjs").then((module) => {
      module.init(sentryOptions);
      sentry = module;
    });
  const afterLoad = () => ("requestIdleCallback" in window ? window.requestIdleCallback(() => void start()) : setTimeout(start, 2000));
  if (document.readyState === "complete") afterLoad();
  else window.addEventListener("load", afterLoad, { once: true });
}

export const onRouterTransitionStart = (...args: Parameters<typeof SentryModule.captureRouterTransitionStart>) =>
  sentry?.captureRouterTransitionStart(...args);
