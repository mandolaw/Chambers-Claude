import { LS } from "@/lib/storage";
import { currentCycle } from "@/data/studyPlans";

// Earlier versions saved checkmarks without a year or reading cycle, so old
// ones reappeared. Converts them in place; safe to run every time.
export function upgradeSavedKeys() {
  const upgrade = (name: string, old: RegExp, prefix: string | number) => {
    const saved = LS.get(name, null);
    if (!saved || !Object.keys(saved).some((k) => old.test(k))) return;
    LS.set(name, Object.fromEntries(Object.entries(saved).map(([k, v]) => [old.test(k) ? `${prefix}-${k}` : k, v])));
  };
  const year = new Date().getFullYear();
  upgrade("chalDone", /^\d{1,2}-[a-z]+$/, year);
  upgrade("verseChecked", /^\d{1,2}-\d{1,2}$/, year);
  upgrade("dayChecked", /^w\d+-\d$/, currentCycle());
}
