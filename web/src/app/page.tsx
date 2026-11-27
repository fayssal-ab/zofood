"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { IconCalendar, IconChat, IconReceipt, IconScooter, IconSend, IconTacos } from "@/components/icons";
import { minPrice } from "@/data/menu";
import { useMenu } from "@/lib/menuStore";
import { OpenPill } from "@/components/StoreStatus";
import { useT } from "@/i18n/useT";
import { useSheet } from "@/components/ProductSheet";
import Poster from "@/components/Poster";
import Price from "@/components/Price";
import Badge, { Spark } from "@/components/Badge";
import InstallCard from "@/components/InstallCard";
import HeroCarousel from "@/components/HeroCarousel";
import Tilt from "@/components/Tilt";

const MARQUEE = ["TACOS", "GRATINÉ", "PIZZA", "PASTICCIO", "BURGER", "FRESH JUICE"];

export default function Home() {
  const { t, tl } = useT();
  const openProduct = useSheet((s) => s.openProduct);
  const MENU = useMenu((s) => s.categories);
  const favourites = MENU.flatMap((c) => c.variants.filter((v) => v.badge).map((v) => ({ c, v })));

  return (
    <div className="overflow-x-hidden">
      {/* HERO */}
      <section className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-5 px-3 pt-4 lg:grid-cols-[minmax(0,1fr)_520px] lg:items-center lg:gap-14 lg:px-8 lg:pt-12">
        <div className="px-2 lg:px-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-brand">{t("hero_kicker")}</p>
            <OpenPill />
          </div>
          <h1 className="font-display mt-2 text-[40px] leading-[0.95] text-ink lg:text-[76px]">{t("hero_title")}</h1>
          <p className="mt-3 max-w-lg font-semibold text-ink-soft lg:text-lg">{t("hero_sub")}</p>
          <div className="mt-5 hidden gap-3 lg:flex">
            <Link href="/menu/" className="flex h-14 items-center gap-2 rounded-2xl bg-brand px-7 text-lg font-extrabold text-white shadow-[0_14px_30px_-10px_rgba(242,107,29,0.9)] transition hover:-translate-y-0.5">
              <IconTacos size={24} active className="text-white [--brand:#fff3]" /> {t("hero_cta")}
            </Link>
            <Link href="/reservation/" className="flex h-14 items-center gap-2 rounded-2xl border-2 border-ink px-7 text-lg font-extrabold text-ink transition hover:bg-ink hover:text-white">
              <IconCalendar size={22} /> {t("hero_cta2")}
            </Link>
          </div>
          <ul className="mt-8 hidden gap-6 lg:flex">
            {[
              { icon: IconScooter, label: t("delivery_badge") },
              { icon: IconChat, label: t("how_3") },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 font-bold text-ink">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-card text-ink shadow-sm ring-1 ring-line">
                  <Icon size={26} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <Tilt max={5} className="w-full">
          <HeroCarousel className="aspect-[4/5] max-h-[560px] w-full lg:aspect-[5/6]" />
        </Tilt>

        <div className="grid grid-cols-2 gap-2 px-1 lg:hidden">
          <Link href="/menu/" className="flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-brand text-[16px] font-extrabold text-white shadow-[0_10px_30px_-8px_rgba(242,107,29,0.9)] active:scale-95">
            <IconTacos size={22} active className="text-white [--brand:#fff3]" /> {t("hero_cta")}
          </Link>
          <Link href="/reservation/" className="flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-ink text-[15px] font-extrabold text-white active:scale-95">
            <IconCalendar size={21} /> {t("hero_cta2")}
          </Link>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="relative z-10 -mx-2 mt-8 -rotate-2 overflow-hidden bg-brand py-2.5 text-white shadow-lg lg:mt-16 lg:py-4" dir="ltr" aria-hidden>
        <div className="marquee flex w-max gap-6 whitespace-nowrap font-display text-xl tracking-wide lg:text-3xl">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i} className="flex items-center gap-6">
              {w} <Spark className="h-5 w-5 text-gold lg:h-7 lg:w-7" />
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl lg:px-8">
        {/* CATEGORIES */}
        <div className="px-4 lg:px-0">
          <SectionTitle>{t("categories")}</SectionTitle>
        </div>
        <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-3 pt-1 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
          {MENU.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 3) * 0.06 }}
              className="snap-start"
            >
              <Link href={`/menu/#${c.id}`} className="group block w-44 overflow-hidden rounded-[26px] shadow-[0_12px_24px_-12px_rgba(43,23,8,0.5)] active:scale-[0.97] lg:w-auto">
                <Poster kind={c.id} className="h-56 lg:h-72" wordSize="text-[64px] lg:text-[96px]" sizes="(min-width: 1024px) 380px, 180px" photoBox="absolute inset-x-[4%] top-[14%] bottom-[28%]">
                  <div className="flex h-full flex-col justify-end p-3.5 lg:p-5">
                    <span className="font-display text-[24px] leading-none lg:text-4xl">{tl(c.name)}</span>
                    <span className="mt-1 flex items-center justify-between text-xs font-bold opacity-90 lg:text-sm">
                      <span>
                        {t("from")} <Price value={minPrice(c)} />
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white transition group-hover:rotate-45">
                        <ArrowUpRight size={17} className="rtl:-scale-x-100" />
                      </span>
                    </span>
                  </div>
                </Poster>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* FAVOURITES */}
        <div className="px-4 lg:px-0">
          <SectionTitle>{t("best_sellers")}</SectionTitle>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {favourites.map(({ c, v }, i) => (
              <motion.button
                key={`${c.id}-${v.id}`}
                onClick={() => openProduct(c.id, v.id)}
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 4) * 0.05 }}
                className="group flex flex-col overflow-hidden rounded-[26px] border border-line bg-card text-start shadow-sm transition hover:-translate-y-1 hover:shadow-xl active:scale-[0.97]"
              >
                <Poster kind={c.id} photo={v.photo} className="h-32 lg:h-44" wordSize="text-[54px] lg:text-[70px]" sizes="(min-width: 1024px) 270px, 45vw" photoBox="absolute inset-x-[4%] top-[10%] bottom-0">
                  <span className="absolute start-2.5 top-2.5 rounded-full bg-ink px-2 py-0.5 text-[10px] font-extrabold text-white">
                    <Badge kind={v.badge} label={v.badge === "best" ? t("badge_best") : t("badge_new")} />
                  </span>
                </Poster>
                <div className="p-3">
                  <p className="line-clamp-1 font-extrabold leading-tight text-ink">{tl(v.name)}</p>
                  <p className="line-clamp-1 text-xs font-bold text-ink-soft">{tl(c.name)}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <Price value={v.price} className="text-lg font-black text-brand" />
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-lg font-black text-white transition group-hover:scale-110">+</span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>

          {/* HOW IT WORKS */}
          <SectionTitle>{t("how_title")}</SectionTitle>
          <ol className="grid gap-2 lg:grid-cols-3 lg:gap-5">
            {[
              { icon: IconTacos, text: t("how_1") },
              { icon: IconReceipt, text: t("how_2") },
              { icon: IconSend, text: t("how_3") },
            ].map(({ icon: Icon, text }, i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-sm lg:flex-col lg:items-start lg:gap-4 lg:rounded-3xl lg:p-6">
                <span className="font-display grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-ink text-xl text-gold lg:h-14 lg:w-14 lg:text-2xl">{i + 1}</span>
                <span className="flex-1 font-bold text-ink lg:text-lg">{text}</span>
                <Icon size={28} className="text-ink lg:order-first lg:mb-1" />
              </li>
            ))}
          </ol>

          <InstallCard className="mt-6 lg:hidden" />
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display mb-3 mt-8 flex items-center gap-2 text-[26px] text-ink lg:mb-6 lg:mt-16 lg:text-5xl">
      <span className="h-6 w-1.5 rounded-full bg-brand lg:h-10 lg:w-2" />
      {children}
    </h2>
  );
}
