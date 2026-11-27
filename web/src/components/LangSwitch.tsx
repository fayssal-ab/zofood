"use client";

import { useEffect, useRef, useState } from "react";
import { Globe, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { LOCALES } from "@/i18n/dict";
import { useT } from "@/i18n/useT";

export default function LangSwitch() {
  const { locale, t } = useT();
  const setLocale = useStore((s) => s.setLocale);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LOCALES.find((l) => l.id === locale)!;

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t("language")}
        aria-expanded={open}
        className="flex h-10 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-sm font-bold text-ink shadow-sm active:scale-95"
      >
        <Globe size={16} className="text-brand" />
        {current.short}
      </button>
      {open && (
        <ul className="absolute end-0 top-12 z-50 w-44 overflow-hidden rounded-2xl border border-line bg-card py-1 shadow-xl">
          {LOCALES.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => {
                  setLocale(l.id);
                  setOpen(false);
                }}
                dir={l.dir}
                className="flex w-full items-center justify-between px-4 py-2.5 text-start font-semibold hover:bg-cream"
              >
                {l.label}
                {l.id === locale && <Check size={16} className="text-brand" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
