"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { IconBag, IconScooter } from "./icons";
import { SITE } from "@/data/site";
import { useT } from "@/i18n/useT";
import { useCartCount, useCartTotal } from "@/lib/store";
import { waLink } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import LangSwitch from "./LangSwitch";
import { WhatsAppIcon } from "./Form";
import Price from "./Price";

const LINKS = [
  { href: "/", key: "nav_home" },
  { href: "/menu/", key: "nav_menu" },
  { href: "/reservation/", key: "nav_booking" },
  { href: "/infos/", key: "nav_info" },
] as const;

/**
 * Desktop header: an announcement strip, then a wide open bar that turns into a
 * floating dark pill once the page is scrolled.
 */
export default function DesktopHeader({ path }: { path: string | null }) {
  const { t } = useT();
  const count = useCartCount();
  const total = useCartTotal();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (href: string) => (href === "/" ? path === "/" : path?.startsWith(href.replace(/\/$/, "")));

  return (
    <>
      {/* Announcement strip */}
      <div className="hidden bg-ink text-white lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-2 text-sm font-bold">
          <span className="flex items-center gap-2">
            <IconScooter size={18} active className="text-white" /> {t("delivery_badge")} · {SITE.city}
          </span>
          <a href={waLink("Salam Zo Food")} target="_blank" rel="noopener" className="flex items-center gap-2 text-white/80 transition hover:text-gold" dir="ltr">
            <WhatsAppIcon size={16} /> {SITE.whatsappDisplay}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 hidden px-6 pt-3 lg:block">
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-6 rounded-full transition-all duration-500 ${
            scrolled ? "bg-[#1d0e04]/90 px-3 py-2.5 shadow-[0_20px_50px_-18px_rgba(29,14,4,0.7)] ring-1 ring-white/10 backdrop-blur-xl" : "bg-transparent px-2 py-3"
          }`}
        >
          <Link href="/" aria-label="Zo Food" className="ps-2">
            <Logo light={scrolled} size={46} />
          </Link>

          <nav aria-label="Navigation" className={`flex items-center gap-1 rounded-full p-1.5 transition-colors ${scrolled ? "bg-white/5" : "bg-card shadow-[0_10px_30px_-16px_rgba(43,23,8,0.45)] ring-1 ring-line"}`}>
            {LINKS.map(({ href, key }) => {
              const on = active(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={`relative rounded-full px-6 py-2.5 text-[17px] font-extrabold transition-colors ${
                    on ? "text-white" : scrolled ? "text-white/75 hover:text-white" : "text-ink hover:text-brand"
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="desk-pill"
                      className="absolute inset-0 rounded-full bg-brand shadow-[0_8px_20px_-6px_rgba(242,107,29,0.8)]"
                      transition={{ type: "spring", stiffness: 480, damping: 36 }}
                    />
                  )}
                  <span className="relative">{t(key)}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={waLink("Salam Zo Food")}
              target="_blank"
              rel="noopener"
              aria-label="WhatsApp"
              className="grid h-12 w-12 place-items-center rounded-full bg-wa text-white shadow-lg transition hover:scale-105"
            >
              <WhatsAppIcon size={22} />
            </a>
            <LangSwitch />
            <Link
              href="/panier/"
              className={`flex h-12 items-center gap-2.5 rounded-full pe-5 ps-1.5 text-[16px] font-extrabold shadow-lg transition hover:scale-[1.03] ${
                scrolled ? "bg-brand text-white" : "bg-ink text-white"
              }`}
            >
              <span data-cart-target className={`relative grid h-9 w-9 place-items-center rounded-full ${scrolled ? "bg-white/20" : "bg-brand"}`}>
                <IconBag size={20} className="text-white" />
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -end-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] text-ink"
                  >
                    {count}
                  </motion.span>
                )}
              </span>
              {count > 0 ? <Price value={total} /> : t("nav_cart")}
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
