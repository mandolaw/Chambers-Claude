import { useRef, useState } from "react";

const getUserId = () => {
  if (typeof window === "undefined") return "server";
  const fresh = "u_" + Math.random().toString(36).slice(2, 10) + "_" + Date.now().toString(36);
  try {
    const id = localStorage.getItem("chambers_uid");
    if (id) return id;
    localStorage.setItem("chambers_uid", fresh);
  } catch {
    // Storage blocked (e.g. private mode) — run without saving
  }
  return fresh;
};
export const UID = getUserId();

export const LS = {
  get: (k: string, d: any) => {
    try {
      const v = localStorage.getItem(UID + "_" + k);
      return v ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  },
  set: (k: string, v: any) => {
    try {
      localStorage.setItem(UID + "_" + k, JSON.stringify(v));
    } catch {}
  },
  clear: () => {
    try {
      const keys = Object.keys(localStorage).filter((k) => k.startsWith(UID + "_"));
      keys.forEach((k) => localStorage.removeItem(k));
    } catch {}
  },
};

export function usePersist<T>(key: string, def: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [s, ss] = useState<T>(() => LS.get(key, def));
  const latest = useRef(s); // newest value, so back-to-back updates don't overwrite each other
  const set = (v: T | ((prev: T) => T)) => {
    const n = typeof v === "function" ? (v as (prev: T) => T)(latest.current) : v;
    latest.current = n;
    ss(n);
    LS.set(key, n);
  };
  return [s, set];
}

// Calendar-day keys are LOCAL dates ("2026-12-18"), never UTC —
// toISOString() rolls over to tomorrow during US evenings.
export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseDateKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// Consecutive days, counting back from today (or yesterday, if today isn't done yet)
export function getStreak(dates: string[]) {
  const have = new Set(dates || []);
  const cur = new Date();
  cur.setHours(12, 0, 0, 0);
  if (!have.has(dateKey(cur))) cur.setDate(cur.getDate() - 1);
  let n = 0;
  while (have.has(dateKey(cur))) {
    n++;
    cur.setDate(cur.getDate() - 1);
  }
  return n;
}

export const daysSinceLastVisit = () => {
  const last = LS.get("lastVisit", null);
  if (!last) return 999;
  const diff = (Date.now() - new Date(last).getTime()) / (1000 * 60 * 60 * 24);
  return Math.floor(diff);
};
