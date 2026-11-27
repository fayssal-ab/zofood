"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { getExtra, SIZES, type Category } from "@/data/menu";
import { useMenu } from "@/lib/menuStore";
import { useT } from "@/i18n/useT";
import { useSheet } from "@/components/ProductSheet";
import Poster from "@/components/Poster";
import Photo from "@/components/Photo";
import Price from "@/components/Price";
import Badge from "@/components/Badge";
import { isDrink } from "@/components/theme";

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ًͯ-ْ]/g, "");

export default function MenuPage() {
  const { t, tl } = useT();
  const openProduct = useSheet((s) => s.openProduct);
  const [q, setQ] = useState("");
  const MENU = useMenu((s) => s.categories);
  const [active, setActive] = useState<string>(MENU[0]?.id ?? "tacos");
  const chips = useRef<HTMLDivElement>(null);

  // Filter variants by any language name, so "kefta", "poulet" or "دجاج" all work.
  const filtered = useMemo(() => {
    const nq = norm(q.trim());
    if (!nq) return MENU;
    return MENU.map((c) => {
      const catHit = Object.values(c.name).some((n) => norm(n).includes(nq));
      return { ...c, variants: catHit ? c.variants : c.variants.filter((v) => Object.values(v.name).some((n) => norm(n).includes(nq))) };
    }).filter((c) => c.variants.length);
  }, [q, MENU]);

  // Highlight the category currently on screen.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-130px 0px -60% 0px" }
    );
    MENU.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [filtered, MENU]);

  // Deep link from home (/menu/#pizza).
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 150);
  }, []);

  useEffect(() => {
    chips.current?.querySelector(`[data-id="${active}"]`)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [active]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
  };

  return (
    <div className="lg:mx-auto lg:grid lg:max-w-7xl lg:grid-cols-[250px_1fr] lg:gap-10 lg:px-8 lg:pt-10">
      <div className="sticky top-[59px] z-30 bg-cream/95 px-4 pb-2 pt-3 backdrop-blur lg:top-24 lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <h1 className="font-display text-[34px] leading-none text-ink lg:text-6xl">{t("menu_title")}</h1>
        <label className="mt-2 flex h-12 items-center gap-2 rounded-full border border-line bg-card px-4 shadow-sm focus-within:border-brand lg:mt-6">
          <Search size={18} className="text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} className="h-full flex-1 bg-transparent outline-none" type="search" />
          {q && (
            <button onClick={() => setQ("")} aria-label="Effacer">
              <X size={18} />
            </button>
          )}
        </label>
        <div ref={chips} className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-6 lg:flex-col lg:overflow-visible lg:px-0">
          {filtered.map((c) => (
            <button
              key={c.id}
              data-id={c.id}
              onClick={() => go(c.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-extrabold transition lg:rounded-2xl lg:px-5 lg:py-3 lg:text-start lg:text-base ${active === c.id ? "border-ink bg-ink text-white" : "border-line bg-card text-ink hover:border-brand"}`}
            >
              {tl(c.name)}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-6 lg:px-0">
        {filtered.length === 0 && <p className="py-16 text-center font-bold text-ink-soft lg:col-span-2">{t("no_results")}</p>}
        {filtered.map((c) => (
          <CategoryBlock key={c.id} c={c} onPick={(v) => openProduct(c.id, v)} />
        ))}
      </div>
    </div>
  );
}

function CategoryBlock({ c, onPick }: { c: Category; onPick: (variantId: string) => void }) {
  const { t, tl } = useT();
  const drink = isDrink(c.id);
  return (
    <section id={c.id} className="scroll-mt-36 pt-6 lg:scroll-mt-28 lg:pb-8 lg:pt-0">
      <Poster
        kind={c.id}
        className="h-40 rounded-[28px] shadow-[0_14px_28px_-16px_rgba(43,23,8,0.6)] lg:h-48"
        wordSize="text-[84px] lg:text-[100px]"
        shade="bg-gradient-to-r from-[#1d0e04] via-[#1d0e04]/70 to-transparent rtl:bg-gradient-to-l"
        sizes="(min-width: 1024px) 420px, 92vw"
      >
        <div className="relative z-10 max-w-[62%] p-4 lg:p-5">
          <h2 className="font-display text-[32px] leading-none lg:text-4xl">{tl(c.name)}</h2>
          <p className="mt-1 text-sm font-semibold opacity-80">{tl(c.tagline)}</p>
          {c.sized && (
            <div className="mt-2 flex gap-1" dir="ltr">
              {SIZES.map((s) => (
                <span key={s} className="grid h-7 min-w-7 place-items-center rounded-full bg-brand px-1.5 text-xs font-black text-white">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </Poster>
      {c.note && <p className="mt-2 px-1 text-xs font-semibold text-ink-soft">{tl(c.note)}</p>}
      {c.extras && (
        <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto">
          {c.extras.map((id) => {
            const x = getExtra(id)!;
            return (
              <span key={id} className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-card py-1 pe-3 ps-1 text-[11px] font-extrabold text-ink">
                <span className="h-6 w-6 overflow-hidden rounded-full">
                  <Photo kind="fries" name={x.photo} sizes="48px" className="h-full w-full" />
                </span>
                {tl(x.name)} <span className="text-brand">+<Price value={x.price} /></span>
              </span>
            );
          })}
        </div>
      )}

      {c.sized && (
        <div className="mt-3 flex justify-end gap-1 pe-[52px] text-[11px] font-black text-ink-soft" dir="ltr">
          {SIZES.map((s) => (
            <span key={s} className="w-11 text-center">
              {s}
            </span>
          ))}
        </div>
      )}
      <ul className="mt-1.5 divide-y divide-dashed divide-line overflow-hidden rounded-[24px] border border-line bg-card">
        {c.variants.map((v) => (
          <li key={v.id}>
            <button
              onClick={() => onPick(v.id)}
              disabled={v.available === false}
              className="flex w-full items-center gap-2 px-4 py-3.5 text-start transition active:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50 lg:hover:bg-cream"
            >
              {drink && <span className="h-5 w-5 shrink-0 rounded-full shadow-inner ring-2 ring-white" style={{ background: v.color }} />}
              {v.photo && (
                <span className="h-9 w-9 shrink-0 overflow-hidden rounded-xl">
                  <Photo kind={c.id} name={v.photo} sizes="72px" className="h-full w-full" />
                </span>
              )}
              <span className="min-w-0 flex-1 font-bold text-ink">
                <span className={v.available === false ? "line-through decoration-2" : ""}>{tl(v.name)}</span>
                {v.available === false && <span className="ms-2 rounded-full bg-[#c8341e] px-2 py-0.5 align-middle text-[10px] font-extrabold uppercase text-white">{t("sold_out")}</span>}
                {v.badge && (
                  <span className="ms-2 rounded-full bg-ink px-2 py-0.5 align-middle text-[10px] font-extrabold text-white">
                    <Badge kind={v.badge} label={v.badge === "best" ? t("badge_best") : t("badge_new")} />
                  </span>
                )}
              </span>
              {v.sizes ? (
                <span className="flex gap-1" dir="ltr">
                  {SIZES.map((s, i) => (
                    <span key={s} className={`w-11 text-center font-extrabold ${i === 2 ? "text-brand" : "text-ink"}`}>
                      <Price value={v.sizes![s]} currency={false} />
                    </span>
                  ))}
                </span>
              ) : (
                <Price value={v.price} className="font-extrabold text-ink" />
              )}
              <span className={`ms-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-white shadow-md ${v.available === false ? "bg-ink/25 shadow-none" : "bg-brand shadow-brand/30"}`}>
                <Plus size={18} strokeWidth={3} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
