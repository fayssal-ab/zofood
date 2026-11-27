"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMenu } from "@/lib/menuStore";
import { useT } from "@/i18n/useT";
import { DAYS, moroccoNow, type DayKey } from "@/lib/hours";

/** Localized "today" / "tomorrow" / weekday name for a day key. */
export function useDayLabel() {
  const { t, locale } = useT();
  return (day: DayKey) => {
    const today = moroccoNow().day;
    const diff = (DAYS.indexOf(day) - DAYS.indexOf(today) + 7) % 7;
    if (diff === 0) return t("day_today");
    if (diff === 1) return t("day_tomorrow");
    // 2024-01-01 was a Monday: build a date for that weekday and format it.
    const d = new Date(Date.UTC(2024, 0, 1 + DAYS.indexOf(day)));
    return d.toLocaleDateString(locale === "dar" ? "ar-MA" : locale, { weekday: "long", timeZone: "UTC" });
  };
}

/** Red strip under the header while the shop is closed. */
export function ClosedBanner() {
  const { t } = useT();
  const status = useMenu((s) => s.status);
  const message = useMenu((s) => s.closedMessage);
  const dayLabel = useDayLabel();
  const closed = status && !status.open;
  return (
    <AnimatePresence>
      {closed && (
        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden bg-[#c8341e] text-white" role="status">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-sm font-extrabold lg:px-8">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
            </span>
            <span>
              {t("closed_title")}
              {status.opensAt && <> · {t("opens_at", { day: dayLabel(status.opensAt.day), time: status.opensAt.time })}</>}
              {message && <span className="font-semibold opacity-90"> · {message}</span>}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Small live pill: "Open · closes at 00:30" / "Closed". */
export function OpenPill({ className = "" }: { className?: string }) {
  const { t } = useT();
  const status = useMenu((s) => s.status);
  const dayLabel = useDayLabel();
  if (!status) return null;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-extrabold ${status.open ? "bg-[#1fa855]/12 text-[#178a45]" : "bg-[#c8341e]/12 text-[#c8341e]"} ${className}`}>
      <span className={`h-2 w-2 rounded-full ${status.open ? "animate-pulse bg-[#1fa855]" : "bg-[#c8341e]"}`} />
      {status.open
        ? status.closesAt
          ? t("open_now", { time: status.closesAt })
          : t("open_now", { time: "—" }).split("·")[0]
        : status.opensAt
          ? t("opens_at", { day: dayLabel(status.opensAt.day), time: status.opensAt.time })
          : t("closed_title")}
    </span>
  );
}
