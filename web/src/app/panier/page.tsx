"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence as Presence, motion as m } from "motion/react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { getCategory, getExtra, getSauce, getVariant } from "@/data/menu";
import { useT } from "@/i18n/useT";
import { unitPrice, useCartTotal, useStore, type Customer } from "@/lib/store";
import { orderMessage, waLink } from "@/lib/whatsapp";
import Photo from "@/components/Photo";
import { useMenu } from "@/lib/menuStore";
import { WhatsAppIcon as WaIcon } from "@/components/Form";
import { IconBag, IconScooter, IconTacos } from "@/components/icons";
import { CAT_STYLE } from "@/components/theme";
import Price from "@/components/Price";
import { Field, Segmented, WhatsAppIcon, inputCls } from "@/components/Form";

export default function CartPage() {
  const { t, tl } = useT();
  const { items, customer, setQty, remove, setCustomer, clear } = useStore();
  const locale = useStore((s) => s.locale);
  const status = useMenu((s) => s.status);
  const closed = status ? !status.open : false;
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id?: number; url: string; total: number } | null>(null);
  const total = useCartTotal();
  const [tried, setTried] = useState(false);

  const errors = {
    name: !customer.name.trim(),
    address: customer.mode === "delivery" && !customer.address.trim(),
    time: customer.when === "time" && !customer.time,
  };
  const valid = !errors.name && !errors.address && !errors.time;

  const promoError = (reason?: string, minTotal?: number) =>
    reason === "min_total" ? t("promo_min_total", { v: minTotal ?? 0 }) : t((`promo_${reason ?? "unknown"}`) as "promo_unknown");

  const checkPromo = async (code: string, subtotal: number) => {
    try {
      const r = await fetch("/api/promo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, subtotal }) });
      const d = await r.json();
      if (d.ok) {
        setPromo({ code: d.code, discount: d.discount });
        setPromoMsg(null);
      } else {
        setPromo(null);
        setPromoMsg(promoError(d.reason, d.minTotal));
      }
    } catch {
      setPromoMsg(t("offline"));
    }
  };

  // The discount depends on the cart total: re-check when the cart changes.
  const promoCode = promo?.code;
  useEffect(() => {
    if (!promoCode) return;
    let alive = true;
    fetch("/api/promo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: promoCode, subtotal: total }) })
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        if (d.ok) setPromo({ code: d.code, discount: d.discount });
        else {
          setPromo(null);
          setPromoMsg(promoError(d.reason, d.minTotal));
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, promoCode]);

  const send = async () => {
    setTried(true);
    setError(null);
    if (!valid) {
      document.getElementById("customer")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (closed || sending) return;
    // Open the tab now (inside the click) so pop-up blockers allow it; we point it to WhatsApp once the order is saved.
    const tab = window.open("", "_blank");
    setSending(true);
    let meta: { id?: number; discount?: number; promo?: string | null } = {};
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: items.map(({ categoryId, variantId, size, extras, sauces, note, qty }) => ({ categoryId, variantId, size, extras, sauces, note, qty })),
          promo: promo?.code,
          lang: locale,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok) meta = { id: d.id, discount: d.discount, promo: d.promo };
      else if (r.status === 422) {
        tab?.close();
        setSending(false);
        if (d.error === "closed") return void useMenu.getState().load();
        if (String(d.error).startsWith("promo_")) {
          setPromo(null);
          return void setPromoMsg(promoError(String(d.error).slice(6)));
        }
        useMenu.getState().load();
        return void setError(t("order_failed"));
      }
    } catch {
      /* offline or server down: still send the order on WhatsApp, without a number */
    }
    const url = waLink(orderMessage(items, customer, meta));
    if (tab) tab.location.href = url;
    else window.location.href = url;
    setDone({ id: meta.id, url, total: total - (meta.discount ?? 0) });
    setSending(false);
    clear();
    setPromo(null);
  };

  if (done) {
    return (
      <div className="flex flex-col items-center px-6 pt-16 text-center">
        <m.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
          className="grid h-28 w-28 place-items-center rounded-full bg-wa text-white shadow-[0_20px_50px_-12px_rgba(31,168,85,0.7)]"
        >
          <WaIcon size={56} />
        </m.div>
        {done.id && <p className="font-display mt-6 text-5xl text-brand">#{done.id}</p>}
        <h1 className="font-display mt-2 text-3xl text-ink">{t("added")}</h1>
        <p className="mt-1 max-w-xs text-ink-soft">{t("how_3")}</p>
        <a href={done.url} target="_blank" rel="noopener" className="mt-6 flex h-14 items-center gap-2 rounded-full bg-wa px-8 text-lg font-extrabold text-white shadow-lg active:scale-95">
          <WaIcon /> WhatsApp
        </a>
        <Link href="/menu/" className="mt-3 font-bold text-ink-soft underline">
          {t("see_menu")}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 pt-20 text-center">
        <div className="grid h-24 w-24 place-items-center rounded-full bg-brand-soft text-brand">
          <IconBag size={48} active className="text-ink" />
        </div>
        <h1 className="font-display mt-5 text-3xl text-ink">{t("cart_empty")}</h1>
        <p className="mt-1 text-ink-soft">{t("cart_empty_sub")}</p>
        <Link href="/menu/" className="mt-6 flex h-12 items-center rounded-full bg-brand px-8 font-extrabold text-white shadow-lg shadow-brand/30 active:scale-95">
          {t("see_menu")}
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 lg:mx-auto lg:max-w-7xl lg:px-8 lg:pt-6">
      <h1 className="font-display mt-4 text-3xl text-ink lg:text-6xl">{t("cart_title")}</h1>

      <div className="lg:mt-6 lg:grid lg:grid-cols-[1fr_420px] lg:items-start lg:gap-8">
      <ul className="mt-3 grid gap-3 lg:mt-0">
        <AnimatePresence initial={false}>
          {items.map((i) => {
            const c = getCategory(i.categoryId)!;
            const v = getVariant(i.categoryId, i.variantId)!;
            return (
              <motion.li
                key={i.key}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -60 }}
                className="flex gap-3 rounded-3xl border border-line bg-card p-3 shadow-sm"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl lg:h-24 lg:w-24" style={{ background: CAT_STYLE[c.id].bg }}>
                  <Photo kind={c.id} name={v.photo} sizes="96px" className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-extrabold leading-tight text-ink">
                      {tl(c.name)} {tl(v.name)}
                      {i.size && <span className="ms-1.5 inline-grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1.5 align-middle text-[11px] font-black text-white">{i.size}</span>}
                    </p>
                    <button onClick={() => remove(i.key)} aria-label={t("remove")} className="text-ink-soft active:scale-90">
                      <Trash2 size={18} />
                    </button>
                  </div>
                  {i.extras.length > 0 && (
                    <p className="mt-1 text-xs font-bold text-ink-soft">+ {i.extras.map((e) => (getExtra(e) ? tl(getExtra(e)!.name) : e)).join(", ")}</p>
                  )}
                  {i.sauces.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {i.sauces.map((s) => {
                        const so = getSauce(s);
                        return (
                          <span key={s} className="flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 text-[11px] font-bold">
                            <span className="h-2.5 w-2.5 rounded-full ring-1 ring-ink/15" style={{ background: so?.color }} />
                            {so ? tl(so.name) : s}
                          </span>
                        );
                      })}
                    </div>
                  )}
                  {i.note && <p className="mt-1 truncate text-xs italic text-ink-soft">“{i.note}”</p>}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded-full bg-cream">
                      <button aria-label="-" onClick={() => setQty(i.key, i.qty - 1)} className="grid h-8 w-8 place-items-center active:scale-90">
                        <Minus size={15} />
                      </button>
                      <span className="w-5 text-center font-extrabold tabular-nums">{i.qty}</span>
                      <button aria-label="+" onClick={() => setQty(i.key, Math.min(20, i.qty + 1))} className="grid h-8 w-8 place-items-center active:scale-90">
                        <Plus size={15} />
                      </button>
                    </div>
                    <Price value={unitPrice(i) * i.qty} className="font-extrabold text-brand" />
                  </div>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <div className="lg:sticky lg:top-24">
      <section id="customer" className="mt-6 scroll-mt-24 rounded-3xl border border-line bg-card p-4 lg:mt-0 lg:p-5">
        <h2 className="text-lg font-extrabold text-ink">{t("your_info")}</h2>
        <div className="mt-3 grid gap-3">
          <Field label={t("name")} error={tried && errors.name ? t("required") : undefined}>
            <input className={inputCls} value={customer.name} onChange={(e) => setCustomer({ name: e.target.value })} autoComplete="name" />
          </Field>
          <Field label={t("phone")}>
            <input className={inputCls} value={customer.phone} onChange={(e) => setCustomer({ phone: e.target.value })} type="tel" autoComplete="tel" inputMode="tel" dir="ltr" />
          </Field>
          <Field label={t("mode")}>
            <Segmented<Customer["mode"]>
              value={customer.mode}
              onChange={(mode) => setCustomer({ mode })}
              options={[
                { id: "delivery", icon: <IconScooter size={24} active={customer.mode === "delivery"} />, label: t("mode_delivery") },
                { id: "takeaway", icon: <IconBag size={24} active={customer.mode === "takeaway"} />, label: t("mode_takeaway") },
                { id: "onsite", icon: <IconTacos size={24} active={customer.mode === "onsite"} />, label: t("mode_onsite") },
              ]}
            />
          </Field>
          {customer.mode === "delivery" && (
            <Field label={t("address")} error={tried && errors.address ? t("required") : undefined}>
              <textarea className={`${inputCls} min-h-20 py-3`} value={customer.address} onChange={(e) => setCustomer({ address: e.target.value })} placeholder={t("address_ph")} autoComplete="street-address" />
            </Field>
          )}
          <Field label={t("when")} error={tried && errors.time ? t("required") : undefined}>
            <Segmented<Customer["when"]>
              value={customer.when}
              onChange={(when) => setCustomer({ when })}
              options={[
                { id: "asap", label: t("asap") },
                { id: "time", label: t("at_time") },
              ]}
            />
            {customer.when === "time" && <input type="time" className={`${inputCls} mt-2`} value={customer.time} onChange={(e) => setCustomer({ time: e.target.value })} dir="ltr" />}
          </Field>
        </div>
      </section>

      {/* Promo code */}
      <div className="mt-4 rounded-3xl border border-dashed border-brand/50 bg-brand-soft/40 p-3">
        {promo ? (
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-extrabold text-ink">
              <span className="rounded-lg bg-brand px-2 py-1 font-mono text-sm text-white">{promo.code}</span>
              <span className="text-sm text-[#178a45]">{t("promo_ok", { v: promo.discount })}</span>
            </span>
            <button onClick={() => setPromo(null)} className="text-sm font-bold text-ink-soft underline">
              {t("promo_remove")}
            </button>
          </div>
        ) : (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (promoInput.trim()) checkPromo(promoInput, total);
            }}
          >
            <input
              value={promoInput}
              onChange={(e) => {
                setPromoInput(e.target.value.toUpperCase());
                setPromoMsg(null);
              }}
              placeholder={t("promo_ph")}
              className="h-11 min-w-0 flex-1 rounded-2xl border border-line bg-card px-4 font-mono font-bold uppercase tracking-wider outline-none focus:border-brand"
              autoCapitalize="characters"
              dir="ltr"
            />
            <button className="h-11 shrink-0 rounded-2xl bg-ink px-4 text-sm font-extrabold text-white active:scale-95">{t("promo_apply")}</button>
          </form>
        )}
        {promoMsg && <p className="mt-1.5 px-1 text-xs font-bold text-[#c8341e]">{promoMsg}</p>}
      </div>

      <div className="mt-4 rounded-3xl bg-ink p-4 text-white">
        {promo && (
          <div className="mb-2 space-y-1 border-b border-white/10 pb-2 text-sm font-bold text-white/75">
            <div className="flex justify-between">
              <span>{t("subtotal")}</span>
              <Price value={total} />
            </div>
            <div className="flex justify-between text-gold">
              <span>{t("discount")}</span>
              <span>-<Price value={promo.discount} /></span>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between text-lg font-extrabold">
          <span>{t("total")}</span>
          <Presence mode="popLayout">
            <m.span key={total - (promo?.discount ?? 0)} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}>
              <Price value={total - (promo?.discount ?? 0)} />
            </m.span>
          </Presence>
        </div>
        {customer.mode === "delivery" && <p className="mt-1 text-xs text-white/70">{t("delivery_fee_note")}</p>}
        {error && <p className="mt-2 rounded-xl bg-[#c8341e] px-3 py-2 text-sm font-bold">{error}</p>}
        <button
          onClick={send}
          disabled={closed || sending}
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-wa text-lg font-extrabold text-white shadow-lg active:scale-[0.98] disabled:bg-white/20 disabled:text-white/70 disabled:shadow-none"
        >
          <WhatsAppIcon /> {closed ? t("closed_cart") : sending ? t("sending") : t("send_order")}
        </button>
      </div>
      </div>
      </div>
    </div>
  );
}
