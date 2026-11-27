"use client";

import { useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { AnimatePresence, motion } from "motion/react";
import { X, Minus, Plus, Check } from "lucide-react";
import { IconFlame, IconFries, IconTacos } from "./icons";
import Photo from "./Photo";
import { getCategory, getExtra, MAX_SAUCES, SIZES, variantPrice, type Size } from "@/data/menu";
import { useMenu } from "@/lib/menuStore";
import { useT } from "@/i18n/useT";
import { unitPrice, useStore } from "@/lib/store";
import { useToast } from "./Toast";
import Poster from "./Poster";
import { CAT_STYLE } from "./theme";
import Price from "./Price";
import { flyToCart } from "@/lib/flyToCart";


interface SheetState {
  open: { categoryId: string; variantId: string } | null;
  openProduct: (categoryId: string, variantId?: string) => void;
  close: () => void;
}

export const useSheet = create<SheetState>((set) => ({
  open: null,
  openProduct: (categoryId, variantId) => {
    const cat = getCategory(categoryId);
    if (!cat) return;
    set({ open: { categoryId, variantId: variantId ?? cat.variants[0].id } });
  },
  close: () => set({ open: null }),
}));

export default function ProductSheet() {
  const { open, close } = useSheet();
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label="Fermer" className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={close} />
          <motion.div
            role="dialog"
            aria-modal="true"
            className="relative flex max-h-[94dvh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[28px] bg-cream shadow-2xl lg:h-[min(680px,90vh)] lg:max-w-5xl lg:flex-row lg:rounded-[32px]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <SheetBody key={open.categoryId} categoryId={open.categoryId} initialVariant={open.variantId} onDone={close} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SheetBody({ categoryId, initialVariant, onDone }: { categoryId: string; initialVariant: string; onDone: () => void }) {
  const { t, tl } = useT();
  const cat = useMenu((s) => s.categories.find((c) => c.id === categoryId)) ?? getCategory(categoryId)!;
  const allSauces = useMenu((s) => s.sauces);
  const allExtras = useMenu((s) => s.extras);
  const addItem = useStore((s) => s.addItem);
  const toast = useToast((s) => s.show);
  const [variantId, setVariantId] = useState(
    cat.variants.find((v) => v.id === initialVariant && v.available !== false)?.id ?? cat.variants.find((v) => v.available !== false)?.id ?? initialVariant
  );
  const [size, setSize] = useState<Size | undefined>(cat.sized ? "M" : undefined);
  const [extras, setExtras] = useState<string[]>([]);
  const [sauces, setSauces] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);

  const variant = cat.variants.find((v) => v.id === variantId) ?? cat.variants[0];
  const soldOut = variant.available === false;
  const price = unitPrice({ categoryId, variantId, size, extras });
  const sauceObjs = useMemo(() => sauces.map((id) => allSauces.find((s) => s.id === id)!).filter(Boolean), [sauces, allSauces]);
  const extraObjs = useMemo(() => extras.map((id) => getExtra(id)!).filter(Boolean), [extras]);
  const isDrink = cat.id === "juice" || cat.id === "soda";

  const toggleSauce = (id: string) => {
    navigator.vibrate?.(12);
    setSauces((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= MAX_SAUCES ? [...s.slice(1), id] : [...s, id]));
  };
  const toggleExtra = (id: string) => {
    navigator.vibrate?.(12);
    setExtras((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const add = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (soldOut) return;
    const photo = variant.photo ?? CAT_STYLE[cat.id]?.photo;
    flyToCart(e.currentTarget, photo ? `/photos/${photo}-640.webp` : undefined, qty);
    addItem({ categoryId, variantId, size, extras, sauces, note, qty });
    navigator.vibrate?.(30);
    toast(t("added"));
    onDone();
  };

  return (
    <>
      {/* Poster with live picks */}
      <Poster kind={cat.id} photo={variant.photo} className="h-[34dvh] min-h-[220px] shrink-0 lg:h-auto lg:w-[46%]" wordSize="text-[110px] lg:text-[150px]" sizes="(min-width: 1024px) 460px, 100vw">
        <button onClick={onDone} aria-label="Fermer" className="absolute end-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-card/90 text-ink shadow active:scale-95 lg:hidden">
          <X size={20} />
        </button>
        <AnimatePresence>
          {size && (
            <motion.span
              key={size}
              initial={{ scale: 0.4, rotate: -30, opacity: 0 }}
              animate={{ scale: 1, rotate: -8, opacity: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 18 }}
              className="font-display absolute start-4 top-4 grid h-16 w-16 place-items-center rounded-full bg-brand text-3xl text-white shadow-xl lg:h-20 lg:w-20 lg:text-4xl"
            >
              {size}
            </motion.span>
          )}
        </AnimatePresence>
        <div className="absolute bottom-3 start-3 flex flex-wrap items-center gap-1.5 lg:bottom-6 lg:start-6">
          <AnimatePresence>
            {extraObjs.map((x) => (
              <motion.span
                key={x.id}
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: -3 }}
                exit={{ scale: 0 }}
                className="flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-xs font-extrabold text-ink shadow"
              >
                {x.id === "frites" ? <IconFries size={15} active /> : <IconFlame size={15} active />} {tl(x.name)}
              </motion.span>
            ))}
            {sauceObjs.map((s) => (
              <motion.span
                key={s.id}
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 22 }}
                className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-ink shadow"
              >
                <span className="h-3 w-3 rounded-full ring-1 ring-ink/20" style={{ background: s.color }} />
                {tl(s.name)}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      </Poster>

      <div className="flex min-h-0 flex-1 flex-col">
      <button onClick={onDone} aria-label="Fermer" className="absolute end-4 top-4 z-10 hidden h-10 w-10 place-items-center rounded-full bg-card text-ink shadow transition hover:bg-brand hover:text-white lg:grid">
        <X size={20} />
      </button>
      <div className="flex-1 overflow-y-auto px-5 pb-4 pt-4 lg:px-8 lg:pt-8">
        <h2 className="font-display text-3xl leading-tight text-ink lg:pe-12 lg:text-4xl">
          {tl(cat.name)} <span className="text-brand">{tl(variant.name)}</span>
        </h2>
        {cat.note && <p className="mt-1 text-sm text-ink-soft">{tl(cat.note)}</p>}

        {cat.variants.length > 1 && (
          <Section title={t("choose_variant")}>
            <div className="flex flex-wrap gap-2">
              {cat.variants.map((v) => (
                <Chip key={v.id} on={v.id === variantId} disabled={v.available === false} onClick={() => setVariantId(v.id)}>
                  {tl(v.name)}
                  {v.available === false ? (
                    <span className="rounded-full bg-ink/10 px-1.5 text-[10px] uppercase">{t("sold_out")}</span>
                  ) : (
                    <span className="opacity-70">· <Price value={variantPrice(v, size)} currency={false} /></span>
                  )}
                </Chip>
              ))}
            </div>
          </Section>
        )}

        {cat.sized && variant.sizes && (
          <Section title={t("choose_option")}>
            <div className="grid grid-cols-3 gap-2">
              {SIZES.map((sz, i) => {
                const on = size === sz;
                return (
                  <button
                    key={sz}
                    onClick={() => setSize(sz)}
                    aria-pressed={on}
                    className={`relative flex flex-col items-center gap-1 overflow-hidden rounded-2xl border-2 pb-2.5 pt-3 transition active:scale-[0.97] ${on ? "border-brand bg-brand-soft" : "border-line bg-card"}`}
                  >
                    <span className="grid h-10 place-items-end">
                      <IconTacos size={22 + i * 8} active={on} className="text-ink" />
                    </span>
                    <span className="font-display text-2xl leading-none text-ink">{sz}</span>
                    <Price value={variant.sizes![sz]} className={`text-sm font-extrabold ${on ? "text-brand" : "text-ink-soft"}`} />
                  </button>
                );
              })}
            </div>
          </Section>
        )}

        {cat.extras && cat.extras.length > 0 && (
          <Section title={t("choose_extras")}>
            <div className="grid grid-cols-3 gap-2">
              {cat.extras.map((id) => {
                const x = allExtras.find((e) => e.id === id) ?? getExtra(id)!;
                const on = extras.includes(id);
                const off = x.available === false;
                return (
                  <button
                    key={id}
                    onClick={() => !off && toggleExtra(id)}
                    disabled={off}
                    aria-pressed={on}
                    className={`group relative overflow-hidden rounded-2xl border-2 text-start transition active:scale-[0.97] disabled:opacity-45 disabled:grayscale ${on ? "border-brand shadow-lg shadow-brand/25" : "border-line"}`}
                  >
                    <span className="relative block aspect-[4/3] overflow-hidden bg-ink">
                      <Photo kind="fries" name={x.photo} sizes="160px" className="h-full w-full transition duration-500 group-hover:scale-110" />
                      <span className={`absolute end-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-white transition ${on ? "bg-brand" : "bg-black/30"}`}>
                        {on && <Check size={14} strokeWidth={3.5} className="text-white" />}
                      </span>
                    </span>
                    <span className={`block px-2 py-1.5 ${on ? "bg-brand-soft" : "bg-card"}`}>
                      <span className="line-clamp-2 block text-[12px] font-extrabold leading-tight text-ink">{tl(x.name)}</span>
                      <span className="text-[12px] font-extrabold text-brand">{off ? t("sold_out") : <>+<Price value={x.price} /></>}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Section>
        )}

        {cat.sauces && (
          <Section title={t("choose_sauces")} hint={t("sauces_hint", { n: MAX_SAUCES })}>
            <div className="flex flex-wrap gap-2">
              {allSauces.map((s) => (
                <Chip key={s.id} on={sauces.includes(s.id)} disabled={s.available === false} onClick={() => toggleSauce(s.id)}>
                  <span className="h-3.5 w-3.5 rounded-full ring-1 ring-ink/15" style={{ background: s.color }} />
                  {tl(s.name)}
                </Chip>
              ))}
            </div>
          </Section>
        )}

        {!isDrink && (
          <Section title={t("note")}>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 120))}
              placeholder={t("note_ph")}
              className="w-full rounded-2xl border border-line bg-card px-4 py-3 outline-none focus:border-brand"
            />
          </Section>
        )}
      </div>

      {/* footer */}
      <div className="pb-safe flex items-center gap-3 border-t border-line bg-card px-5 pt-3 lg:px-8">
        <div className="mb-3 flex items-center rounded-full border border-line bg-cream">
          <button aria-label="-" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center active:scale-90">
            <Minus size={18} />
          </button>
          <span className="w-6 text-center text-lg font-extrabold tabular-nums">{qty}</span>
          <button aria-label="+" onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid h-11 w-11 place-items-center active:scale-90">
            <Plus size={18} />
          </button>
        </div>
        <button
          onClick={add}
          disabled={soldOut}
          className="mb-3 flex h-12 min-w-0 flex-1 items-center justify-between gap-2 whitespace-nowrap rounded-full bg-brand px-5 font-extrabold text-white shadow-lg shadow-brand/30 active:scale-[0.98] disabled:bg-ink/30 disabled:shadow-none"
        >
          <span className="truncate">{soldOut ? t("sold_out") : t("add")}</span>
          <motion.span key={price * qty} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <Price value={price * qty} />
          </motion.span>
        </button>
      </div>
      </div>
    </>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-base font-extrabold text-ink">{title}</h3>
        {hint && <span className="text-xs font-semibold text-ink-soft">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

function Chip({ on, onClick, disabled, children }: { on: boolean; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through ${
        on ? "border-brand bg-brand text-white shadow-md shadow-brand/25" : "border-line bg-card text-ink"
      }`}
    >
      {children}
    </button>
  );
}
