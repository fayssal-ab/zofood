"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Locale, Size } from "@/data/menu";
import { getCategory, getExtra, getVariant, variantPrice } from "@/data/menu";
import { DEFAULT_LOCALE } from "@/i18n/dict";

export interface CartItem {
  key: string;
  categoryId: string;
  variantId: string;
  /** Tacos size; undefined for single-size products. */
  size?: Size;
  /** Paid extras (ids of EXTRAS). */
  extras: string[];
  sauces: string[];
  note: string;
  qty: number;
}

export interface Customer {
  name: string;
  phone: string;
  mode: "delivery" | "takeaway" | "onsite";
  address: string;
  when: "asap" | "time";
  time: string;
}

interface State {
  locale: Locale;
  items: CartItem[];
  customer: Customer;
  setLocale: (l: Locale) => void;
  addItem: (item: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setCustomer: (c: Partial<Customer>) => void;
}

const itemKey = (i: Omit<CartItem, "key" | "qty">) =>
  [i.categoryId, i.variantId, i.size ?? "-", [...i.extras].sort().join("+"), [...i.sauces].sort().join("+"), i.note.trim()].join("|");

export const unitPrice = (i: Pick<CartItem, "categoryId" | "variantId" | "size" | "extras">) => {
  const v = getVariant(i.categoryId, i.variantId);
  if (!v) return 0;
  return variantPrice(v, i.size) + i.extras.reduce((sum, id) => sum + (getExtra(id)?.price ?? 0), 0);
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      items: [],
      customer: { name: "", phone: "", mode: "delivery", address: "", when: "asap", time: "" },
      setLocale: (locale) => set({ locale }),
      addItem: (item) =>
        set((s) => {
          const key = itemKey(item);
          const existing = s.items.find((i) => i.key === key);
          if (existing) {
            return { items: s.items.map((i) => (i.key === key ? { ...i, qty: i.qty + item.qty } : i)) };
          }
          return { items: [...s.items, { ...item, key }] };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          items: qty <= 0 ? s.items.filter((i) => i.key !== key) : s.items.map((i) => (i.key === key ? { ...i, qty } : i)),
        })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
      setCustomer: (c) => set((s) => ({ customer: { ...s.customer, ...c } })),
    }),
    {
      name: "zofood",
      version: 2,
      // v1 carts used the old menu (gratiné prices, Hiroshima…): start them fresh.
      migrate: (state, version) => {
        const st = state as State;
        return (version < 2 ? { ...st, items: [] } : st) as State;
      },
      storage: createJSONStorage(() => localStorage),
      // Rehydrated manually after mount (see Providers) to avoid hydration mismatches.
      skipHydration: true,
      // Drop items whose product no longer exists on the menu.
      onRehydrateStorage: () => (state) => {
        if (state) state.items = state.items.filter((i) => getCategory(i.categoryId) && getVariant(i.categoryId, i.variantId));
      },
    }
  )
);

export const useCartCount = () => useStore((s) => s.items.reduce((n, i) => n + i.qty, 0));
export const useCartTotal = () => useStore((s) => s.items.reduce((n, i) => n + unitPrice(i) * i.qty, 0));
