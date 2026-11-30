/** What a form server action tells the browser. Never includes system details. */
export type FormResult =
  | { ok: true }
  | { ok: false; error: "invalid" | "rateLimited" | "unavailable" | "failed" };

export type FormServerError = "rateLimited" | "unavailable" | "failed";

/** Signals the browser sends with every form so the server can spot bots. */
export interface BotSignals {
  /** Honeypot: hidden from people, often filled in by bots. */
  website: string;
  /** Milliseconds the form was open before submitting. */
  fillTimeMs: number;
}
