import { useEffect, useState } from "react";

import { emptyDraft, type RequestDraft } from "./request-steps";

/**
 * Answers are kept in this tab only (sessionStorage), so a refresh, a lost
 * connection or the back button never loses them, and they are gone once the
 * tab is closed.
 */
const STORAGE_KEY = "towRequestDraft";

export function readDraft(): RequestDraft | null {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const draft = JSON.parse(saved) as RequestDraft;
    return typeof draft.idempotencyKey === "string" ? draft : null;
  } catch {
    // Storage blocked or the saved value is damaged: start fresh.
    return null;
  }
}

export function saveDraft(draft: RequestDraft) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Storage blocked or full: the flow still works, it only forgets on refresh.
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is blocked.
  }
}

/** The saved draft or a new one; null until it has been read in the browser. */
export function useRequestDraft() {
  const [draft, setDraft] = useState<RequestDraft | null>(null);

  useEffect(() => {
    // sessionStorage only exists in the browser, so the draft is read after mounting.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(readDraft() ?? emptyDraft());
  }, []);

  const startOver = () => {
    clearDraft();
    setDraft(emptyDraft());
  };

  return { draft, startOver };
}
