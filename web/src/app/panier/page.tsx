"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { getCategory, getExtra, getSauce, getVariant } from "@/data/menu";
import { useT } from "@/i18n/useT";
import { unitPrice, useCartTotal, useStore, type Customer } from "@/lib/store";
import { orderMessage, waLink } from "@/lib/whatsapp";
import Photo from "@/components/Photo";
import { IconBag, IconScooter, IconTacos } from "@/components/icons";
import { CAT_STYLE } from "@/components/theme";
import Price from "@/components/Price";
import { Field, Segmented, WhatsAppIcon, inputCls } from "@/components/Form";

export default function CartPage() {
  const { t, tl } = useT();
  const { items, customer, setQty, remove, setCustomer } = useStore();
  const total = useCartTotal();
  const [tried, setTried] = useState(false);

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

  const errors = {
    name: !customer.name.trim(),
    address: customer.mode === "delivery" && !customer.address.trim(),
    time: customer.when === "time" && !customer.time,
  };
  const valid = !errors.name && !errors.address && !errors.time;

  const send = () => {
    setTried(true);
    if (!valid) {
      document.getElementById("customer")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.open(waLink(orderMessage(items, customer)), "_blank", "noopener");
  };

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
                  <Photo kind={c.id} sizes="96px" className="h-full w-full" />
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

      <div className="mt-4 rounded-3xl bg-ink p-4 text-white">
        <div className="flex items-center justify-between text-lg font-extrabold">
          <span>{t("total")}</span>
          <Price value={total} />
        </div>
        {customer.mode === "delivery" && <p className="mt-1 text-xs text-white/70">{t("delivery_fee_note")}</p>}
        <button onClick={send} className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-wa text-lg font-extrabold text-white shadow-lg active:scale-[0.98]">
          <WhatsAppIcon /> {t("send_order")}
        </button>
      </div>
      </div>
      </div>
    </div>
  );
}
