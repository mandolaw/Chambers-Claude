"use client";
import { useEffect } from "react";

// Registers the service worker, so the app opens offline after the first visit
export function Offline() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // Ask the browser not to clear saved journals and prayers when space runs low
    navigator.storage?.persist?.().catch(() => {});
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        const files = performance.getEntriesByType("resource").map((r) => r.name).filter((u) => u.startsWith(location.origin + "/_next/static/"));
        reg.active?.postMessage({ cache: files });
      })
      .catch(() => {});
  }, []);
  return null;
}
