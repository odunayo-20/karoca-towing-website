"use client";

import { Bell, BellOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { fill } from "@/lib/admin/i18n/config";
import { useAdminT } from "@/lib/admin/i18n/provider";
import { Button } from "@/components/ui/button";

const KEY = "waitingSound";
const EVENT = "waiting-sound-change";

const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
};

/** A short two-tone beep; browsers only allow it after the person has clicked something. */
function beep() {
  try {
    const context = new AudioContext();
    [880, 1175].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.value = 0.08;
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(context.currentTime + index * 0.18);
      oscillator.stop(context.currentTime + index * 0.18 + 0.14);
    });
    setTimeout(() => void context.close(), 800);
  } catch {
    // No audio available: the title and the on-screen message still tell the dispatcher.
  }
}

/**
 * Watches for new jobs waiting for a driver. When one arrives it announces it,
 * puts the count in the tab title, refreshes the page and, if the dispatcher
 * turned sound on, beeps.
 */
export function WaitingAlert({ initial }: { initial: number }) {
  const t = useAdminT();
  const router = useRouter();
  const sound = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) === "on",
    () => false,
  );
  const [waiting, setWaiting] = useState(initial);
  const [announcement, setAnnouncement] = useState("");
  const previous = useRef(initial);
  const baseTitle = useRef<string | null>(null);

  useEffect(() => {
    baseTitle.current ??= document.title;
    document.title = waiting > 0 ? `(${waiting}) ${baseTitle.current}` : baseTitle.current;
  }, [waiting]);

  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible" && localStorage.getItem(KEY) !== "on") return;
      try {
        const response = await fetch("/admin/waiting", { cache: "no-store" });
        if (!response.ok) return;
        const { waiting: count } = (await response.json()) as { waiting: number };
        if (count > previous.current) {
          const added = count - previous.current;
          setAnnouncement(fill(added === 1 ? t.shell.alert.newJobOne : t.shell.alert.newJobMany, { count: added }));
          if (localStorage.getItem(KEY) === "on") beep();
          router.refresh();
        }
        previous.current = count;
        setWaiting(count);
      } catch {
        // Offline for a moment: try again on the next tick.
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [router, t]);

  const toggle = () => {
    const next = !sound;
    localStorage.setItem(KEY, next ? "on" : "off");
    window.dispatchEvent(new Event(EVENT));
    if (next) beep();
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="touch"
        onClick={toggle}
        aria-pressed={sound}
        title={sound ? t.shell.alert.soundOnTitle : t.shell.alert.soundOffTitle}
      >
        {sound ? <Bell aria-hidden="true" /> : <BellOff aria-hidden="true" />}
        <span className="hidden sm:inline">{sound ? t.shell.alert.soundOn : t.shell.alert.soundOff}</span>
        <span className="sr-only sm:hidden">{t.shell.alert.soundAlerts}</span>
      </Button>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
