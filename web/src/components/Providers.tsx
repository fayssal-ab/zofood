"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { LOCALES } from "@/i18n/dict";
import type { Locale } from "@/data/menu";
import { useSheet } from "./ProductSheet";
import { useMenu } from "@/lib/menuStore";

export default function Providers({ children }: { children: React.ReactNode }) {
  const locale = useStore((s) => s.locale);

  // Load the saved cart / language after the first render (avoids hydration mismatch).
  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).then(() => {
      // Shareable links: ?lang=ar and ?p=<category>.<variant> (e.g. /menu/?p=tacos.zofood).
      const q = new URLSearchParams(window.location.search);
      const lang = q.get("lang") as Locale | null;
      if (lang && LOCALES.some((l) => l.id === lang)) useStore.getState().setLocale(lang);
      const p = q.get("p");
      if (p) {
        const [cat, variant] = p.split(".");
        useSheet.getState().openProduct(cat, variant);
      }
    });
  }, []);

  useEffect(() => {
    const l = LOCALES.find((x) => x.id === locale)!;
    document.documentElement.lang = locale === "dar" ? "ar-MA" : locale;
    document.documentElement.dir = l.dir;
  }, [locale]);

  // Live menu (availability, prices, open/closed). Refreshed every minute and when the tab comes back.
  useEffect(() => {
    const load = useMenu.getState().load;
    load();
    const id = setInterval(load, 60_000);
    const onVis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Offline support / installability.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  return <>{children}</>;
}
