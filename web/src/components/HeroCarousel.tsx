"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { getCategory, minPrice, type ModelKind } from "@/data/menu";
import { useT } from "@/i18n/useT";
import { useSheet } from "./ProductSheet";
import Poster from "./Poster";
import Price from "./Price";
import { CAT_STYLE } from "./theme";

const SLIDES: ModelKind[] = ["tacos", "pizza", "pasticcio", "burger"];

/** Swipeable poster carousel (native scroll-snap, autoplay, RTL-safe). */
export default function HeroCarousel({ className = "" }: { className?: string }) {
  const { t, tl, rtl } = useT();
  const openProduct = useSheet((s) => s.openProduct);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const paused = useRef(false);

  // Which slide is visible.
  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setIndex(Number((e.target as HTMLElement).dataset.i))),
      { root, threshold: 0.6 }
    );
    root.querySelectorAll("[data-i]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const go = (i: number) => {
    const el = track.current?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    const root = track.current;
    if (el && root) root.scrollTo({ left: el.offsetLeft - root.offsetLeft, behavior: "smooth" });
  };

  // Autoplay, paused while the user touches / hovers.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!paused.current && document.visibilityState === "visible") go((index + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
  }, [index]);

  return (
    <div
      className={`relative min-w-0 ${className}`}
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
      onTouchStart={() => (paused.current = true)}
      onTouchEnd={() => setTimeout(() => (paused.current = false), 4000)}
    >
      <div ref={track} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[32px]" dir="ltr">
        {SLIDES.map((k, i) => {
          const cat = getCategory(k)!;
          const st = CAT_STYLE[k];
          const photo = k === "tacos" ? "grill" : undefined;
          return (
            <div key={k} data-i={i} className="h-full w-full shrink-0 snap-center snap-always">
              <Poster kind={k} photo={photo} className="h-full w-full" wordSize="text-[110px] lg:text-[150px]" priority={i === 0} sizes="(min-width: 1024px) 560px, 100vw" photoBox="absolute inset-x-[2%] top-[12%] bottom-[30%]">
                <div className="flex h-full flex-col justify-between p-5 lg:p-7" dir={rtl ? "rtl" : "ltr"}>
                  <span
                    className="sticker grid h-[78px] w-[78px] place-items-center self-end rounded-full p-2 text-center font-black leading-none shadow-xl lg:h-24 lg:w-24"
                    style={{ background: st.accent, color: st.accent === "#ffc53d" || st.accent === "#5bd1ff" ? "#2b1708" : "#fff" }}
                  >
                    <span>
                      <span className="block text-[10px] uppercase lg:text-xs">{t("from")}</span>
                      <Price value={minPrice(cat)} className="text-xl lg:text-2xl" />
                    </span>
                  </span>
                  <div>
                    <p className="font-display text-[42px] leading-[0.9] drop-shadow-sm lg:text-6xl">{tl(cat.name)}</p>
                    <p className="mt-1 font-semibold opacity-80">{tl(cat.tagline)}</p>
                    <button
                      onClick={() => openProduct(k)}
                      className="mt-4 flex h-12 items-center gap-2 rounded-full bg-brand px-5 font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(242,107,29,0.9)] transition hover:gap-3 active:scale-95"
                    >
                      {t("hero_cta")} <ArrowRight size={18} className="rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </Poster>
            </div>
          );
        })}
      </div>
      <div className="absolute bottom-4 end-5 flex gap-1.5" dir="ltr">
        {SLIDES.map((k, i) => (
          <button
            key={k}
            aria-label={`${i + 1}`}
            onClick={() => go(i)}
            className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-brand" : "w-2 bg-current opacity-40"}`}
            style={{ color: "#fff" }}
          />
        ))}
      </div>
    </div>
  );
}
