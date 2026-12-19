import { useEffect } from "react";
import { LS } from "@/lib/storage";

// Uses the Notification API directly. Works while the app/tab is open
// or backgrounded on platforms that allow it. True push (waking a closed
// app) requires a server + push subscription — flagged in Settings.
export async function requestNotifyPermission() {
  try {
    if (!("Notification" in window)) return "unsupported";
    if (Notification.permission === "granted") return "granted";
    if (Notification.permission === "denied") return "denied";
    const res = await Notification.requestPermission();
    return res;
  } catch {
    return "unsupported";
  }
}

export function fireNotification(title: string, body: string) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return false;
    const options = { body, icon: "/icon-192.png", tag: "chambers-" + title.replace(/\s+/g, "-").toLowerCase() };
    // Phones only allow notifications through the service worker
    if (navigator.serviceWorker?.controller) {
      navigator.serviceWorker.ready.then((r) => r.showNotification(title, options)).catch(() => {});
    } else {
      new Notification(title, options);
    }
    return true;
  } catch {
    return false;
  }
}

// Checks every 30s while the app is open; fires each reminder once per day
export function useLocalReminders(morningTime: string | null, eveningTime: string | null, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const check = () => {
      const now = new Date();
      // Browsers slow timers in background tabs, so allow a 10-minute window
      // rather than requiring a check to land on the exact minute.
      const isDue = (t: string | null) => {
        if (!t) return false;
        const [h, m] = t.split(":").map(Number);
        const late = now.getHours() * 60 + now.getMinutes() - (h * 60 + m);
        return late >= 0 && late < 10;
      };
      const todayKey = now.toDateString();

      if (isDue(morningTime)) {
        const firedKey = "notif_morning_" + todayKey;
        if (!LS.get(firedKey, false)) {
          if (fireNotification("Morning Prayer — Chambers", "Before the phone. Before the news. Your Rule is waiting.")) LS.set(firedKey, true);
        }
      }
      if (isDue(eveningTime)) {
        const firedKey = "notif_evening_" + todayKey;
        if (!LS.get(firedKey, false)) {
          if (fireNotification("Evening Examen — Chambers", "Five minutes to review the day before God.")) LS.set(firedKey, true);
        }
      }
    };
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [morningTime, eveningTime, enabled]);
}
