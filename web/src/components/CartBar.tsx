"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { IconBag } from "./icons";
import { useT } from "@/i18n/useT";
import { useCartCount, useCartTotal } from "@/lib/store";
import Price from "./Price";

/** Floating "view cart" bar shown above the tab bar while the cart has items. */
export default function CartBar() {
  const path = usePathname();
  const { t } = useT();
  const count = useCartCount();
  const total = useCartTotal();
  const show = count > 0 && !path?.startsWith("/panier") && !path?.startsWith("/confidentialite");

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className="fixed bottom-[calc(72px+env(safe-area-inset-bottom))] left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 px-3 lg:hidden"
        >
          <Link href="/panier/" className="flex h-14 items-center gap-3 rounded-2xl bg-ink px-4 text-white shadow-[0_14px_30px_-10px_rgba(43,23,8,0.7)] active:scale-[0.98]">
            <motion.span key={count} initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} className="relative grid h-9 w-9 place-items-center rounded-xl bg-brand">
              <IconBag size={20} className="text-white" />
              <span className="absolute -end-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-black text-ink">{count}</span>
            </motion.span>
            <span className="flex-1">
              <span className="block font-extrabold leading-tight">{t("view_cart")}</span>
              <span className="block text-xs text-white/60">{t("items_n", { n: count })}</span>
            </span>
            <Price value={total} className="text-lg font-black" />
            <ArrowRight size={18} className="text-gold rtl:rotate-180" />
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
