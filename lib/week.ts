import { randomInt } from "crypto";

// Midnight Pacific. Shifting by this keeps Sunday-evening check-ins anywhere in
// the US inside the week that is ending, instead of counting toward the next.
const WEEK_ROLLOVER_MS = 8 * 60 * 60 * 1000;

// Monday 00:00 UTC of the week containing `d` — the canonical key a CheckIn
// is stored under, so "checked in this week" means one row per user/cell/week.
export function weekStart(now: Date = new Date()): Date {
  const d = new Date(now.getTime() - WEEK_ROLLOVER_MS);
  const day = d.getUTCDay(); // 0 = Sunday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  monday.setUTCDate(monday.getUTCDate() + diffToMonday);
  return monday;
}

export function inviteCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no O/0/I/1 ambiguity
  let out = "";
  for (let i = 0; i < 8; i++) out += alphabet[randomInt(alphabet.length)];
  return out;
}
