"use client";

import { useStore } from "@/lib/store";
import { DICTS, isRtl, type Dict } from "./dict";
import type { L10n } from "@/data/menu";

export function useT() {
  const locale = useStore((s) => s.locale);
  const d = DICTS[locale];
  const t = (key: keyof Dict, vars?: Record<string, string | number>) => {
    let s = d[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
  const tl = (v: L10n) => v[locale];
  return { t, tl, locale, rtl: isRtl(locale) };
}
