// Opening hours logic, shared by the server (API) and the browser (live banner).
// Times are "HH:MM" in Morocco time. A closing time earlier than the opening time
// means the shop closes after midnight (e.g. 12:00 → 01:00).

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export const DAYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export interface DayHours {
  closed: boolean;
  open: string;
  close: string;
}

export type WeekHours = Record<DayKey, DayHours>;

/** "auto" follows the weekly hours, "open" / "closed" force the state (e.g. holidays). */
export type OpenMode = "auto" | "open" | "closed";

export interface StoreStatus {
  open: boolean;
  mode: OpenMode;
  /** Next opening, as "HH:MM" with the day key, when closed. */
  opensAt?: { day: DayKey; time: string };
  /** Closing time today, when open. */
  closesAt?: string;
}

const TZ = "Africa/Casablanca";
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
};

/** Day of week (mon..sun) and minutes since midnight, in Morocco time. */
export function moroccoNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(date);
  const wd = parts.find((p) => p.type === "weekday")!.value.toLowerCase().slice(0, 3) as DayKey;
  const h = Number(parts.find((p) => p.type === "hour")!.value) % 24;
  const m = Number(parts.find((p) => p.type === "minute")!.value);
  return { day: wd, minutes: h * 60 + m };
}

export function storeStatus(hours: WeekHours, mode: OpenMode, date = new Date()): StoreStatus {
  if (mode === "open") return { open: true, mode };
  const { day, minutes } = moroccoNow(date);
  const idx = DAYS.indexOf(day);
  const today = hours[day];
  const yesterday = hours[DAYS[(idx + 6) % 7]];

  if (mode === "auto") {
    // Still open from yesterday's after-midnight slot?
    if (!yesterday.closed && toMin(yesterday.close) < toMin(yesterday.open) && minutes < toMin(yesterday.close)) {
      return { open: true, mode, closesAt: yesterday.close };
    }
    if (!today.closed) {
      const o = toMin(today.open);
      const c = toMin(today.close);
      const overnight = c <= o;
      if (minutes >= o && (overnight || minutes < c)) return { open: true, mode, closesAt: today.close };
      if (minutes < o) return { open: false, mode, opensAt: { day, time: today.open } };
    }
  }
  // Closed: find the next day that opens.
  for (let i = 1; i <= 7; i++) {
    const d = DAYS[(idx + i) % 7];
    if (!hours[d].closed) return { open: false, mode, opensAt: { day: d, time: hours[d].open } };
  }
  return { open: false, mode };
}
