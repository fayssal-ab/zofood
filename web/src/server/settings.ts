import type { OpenMode, WeekHours } from "@/lib/hours";

// TODO(real data): opening hours are a guess until the restaurant confirms them (editable in /admin).
const day = { closed: false, open: "12:00", close: "00:30" };

export const DEFAULT_SETTINGS: { hours: WeekHours; open_mode: OpenMode; delivery_fee: number; closed_message: string } = {
  hours: { mon: day, tue: day, wed: day, thu: day, fri: day, sat: day, sun: day },
  open_mode: "auto",
  delivery_fee: 0,
  closed_message: "",
};

export type Settings = typeof DEFAULT_SETTINGS;
