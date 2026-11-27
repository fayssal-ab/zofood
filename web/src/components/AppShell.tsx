"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBag, IconCalendar, IconHome, IconPin, IconTacos } from "./icons";
import { motion, AnimatePresence } from "motion/react";
import { Logo } from "./Logo";
import LangSwitch from "./LangSwitch";
import Toast from "./Toast";
import ProductSheet from "./ProductSheet";
import CartBar from "./CartBar";
import Footer from "./Footer";
import { ClosedBanner } from "./StoreStatus";
import DesktopHeader from "./DesktopHeader";
import { useT } from "@/i18n/useT";
import { useCartCount } from "@/lib/store";

const TABS = [
  { href: "/", icon: IconHome, key: "nav_home" },
  { href: "/menu/", icon: IconTacos, key: "nav_menu" },
  { href: "/panier/", icon: IconBag, key: "nav_cart" },
  { href: "/reservation/", icon: IconCalendar, key: "nav_booking" },
  { href: "/infos/", icon: IconPin, key: "nav_info" },
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t } = useT();
  const count = useCartCount();

  // Printable QR page and admin dashboard: no app chrome.
  if (path?.startsWith("/qr") || path?.startsWith("/admin")) return <>{children}</>;

  const active = (href: string) => (href === "/" ? path === "/" : path?.startsWith(href.replace(/\/$/, "")));

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-cream shadow-[0_0_60px_rgba(90,42,12,0.15)] lg:max-w-none lg:shadow-none">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/85 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-4 px-4 py-2.5">
          <Link href="/" aria-label="Zo Food">
            <Logo />
          </Link>
          <LangSwitch />
        </div>
      </header>
      <DesktopHeader path={path} />
      <ClosedBanner />

      <main className="flex-1 pb-44 lg:-mt-2 lg:pb-0">{children}</main>

      <Footer />

      {/* Mobile tab bar */}
      <nav className="pb-safe fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-line bg-card/95 backdrop-blur-md lg:hidden">
        <ul className="grid grid-cols-5">
          {TABS.map(({ href, icon: Icon, key }) => {
            const on = active(href);
            return (
              <li key={href}>
                <Link href={href} className="relative flex flex-col items-center gap-0.5 pb-2 pt-2.5 text-[11px] font-bold" aria-current={on ? "page" : undefined}>
                  {on && <motion.span layoutId="tab-pill" className="absolute top-1 h-8 w-14 rounded-full bg-brand-soft" transition={{ type: "spring", stiffness: 500, damping: 35 }} />}
                  <span className="relative" {...(key === "nav_cart" ? { "data-cart-target": "" } : {})}>
                    <motion.span className="block" animate={on ? { y: [0, -4, 0], rotate: [0, -8, 0] } : {}} transition={{ duration: 0.45 }}>
                      <Icon size={25} active={on} className={on ? "text-ink" : "text-ink-soft"} />
                    </motion.span>
                    <AnimatePresence>
                      {key === "nav_cart" && count > 0 && (
                        <motion.span
                          key={count}
                          initial={{ scale: 0.4 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="absolute -end-2.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[10px] text-white ring-2 ring-card"
                        >
                          {count}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                  <span className={`relative ${on ? "text-brand" : "text-ink-soft"}`}>{t(key)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <CartBar />
      <ProductSheet />
      <Toast />
    </div>
  );
}
