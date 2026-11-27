"use client";

import { create } from "zustand";
import { EXTRAS, MENU, SAUCES, setLiveMenu, type Category, type Extra, type Sauce } from "@/data/menu";
import type { StoreStatus, WeekHours, OpenMode } from "@/lib/hours";

interface MenuState {
  categories: Category[];
  extras: Extra[];
  sauces: Sauce[];
  /** null until the server answered (or when offline). */
  status: StoreStatus | null;
  hours: WeekHours | null;
  mode: OpenMode | null;
  closedMessage: string;
  live: boolean;
  load: () => Promise<void>;
}

/** Menu shown in the app: the bundled menu first, then the live one from the database. */
export const useMenu = create<MenuState>((set) => ({
  categories: MENU,
  extras: EXTRAS,
  sauces: SAUCES,
  status: null,
  hours: null,
  mode: null,
  closedMessage: "",
  live: false,
  load: async () => {
    try {
      const r = await fetch("/api/menu", { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      if (!Array.isArray(d.categories) || d.categories.length === 0) return;
      setLiveMenu({ categories: d.categories, extras: d.extras, sauces: d.sauces });
      set({
        categories: d.categories,
        extras: d.extras,
        sauces: d.sauces,
        status: d.status,
        hours: d.settings?.hours ?? null,
        mode: d.settings?.open_mode ?? null,
        closedMessage: d.settings?.closed_message ?? "",
        live: true,
      });
    } catch {
      /* offline: keep the bundled menu */
    }
  },
}));
