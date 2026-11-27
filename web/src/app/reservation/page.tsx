"use client";

import { useMemo, useState } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { Minus, Plus } from "lucide-react";
import { useT } from "@/i18n/useT";
import { useStore } from "@/lib/store";
import { bookingMessage, waLink } from "@/lib/whatsapp";
import { Field, WhatsAppIcon, inputCls } from "@/components/Form";

const SLOTS = ["12:00", "12:30", "13:00", "13:30", "14:00", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function ReservationPage() {
  const { t, locale } = useT();
  const customer = useStore((s) => s.customer);
  // null = untouched → falls back to what the customer typed in the cart.
  const [nameInput, setName] = useState<string | null>(null);
  const [phoneInput, setPhone] = useState<string | null>(null);
  const name = nameInput ?? customer.name;
  const phone = phoneInput ?? customer.phone;
  const [picked, setDate] = useState("");
  const [time, setTime] = useState("20:00");
  const [people, setPeople] = useState(2);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  // Dates computed on the client (static export → no server "today").
  const client = useIsClient();
  const days = useMemo(() => {
    if (!client) return [];
    const now = new Date();
    return Array.from({ length: 10 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i));
  }, [client]);
  const date = picked || (days[0] ? iso(days[0]) : "");

  const lang = locale === "dar" ? "ar-MA" : locale;
  const send = () => {
    setTried(true);
    if (!name.trim() || !date || !time) return;
    window.open(waLink(bookingMessage({ name, phone, date, time, people, note })), "_blank", "noopener");
  };

  return (
    <div className="px-4 lg:mx-auto lg:max-w-7xl lg:px-8 lg:pt-6">
      <h1 className="font-display mt-4 text-3xl text-ink lg:text-6xl">{t("booking_title")}</h1>
      <p className="text-ink-soft lg:text-lg">{t("booking_sub")}</p>

      <div className="lg:mt-6 lg:grid lg:grid-cols-[1fr_400px] lg:items-start lg:gap-8">
      <section className="mt-4 rounded-3xl border border-line bg-card p-4 lg:mt-0 lg:p-6">
        <Field label={t("date")}>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
            {days.map((d) => {
              const id = iso(d);
              const on = id === date;
              return (
                <button
                  key={id}
                  onClick={() => setDate(id)}
                  aria-pressed={on}
                  className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border py-2 lg:w-auto transition active:scale-95 ${on ? "border-brand bg-brand text-white shadow-md shadow-brand/30" : "border-line bg-cream text-ink"}`}
                >
                  <span className="text-[11px] font-bold uppercase opacity-80">{d.toLocaleDateString(lang, { weekday: "short" })}</span>
                  <span className="text-xl font-extrabold leading-tight">{d.getDate()}</span>
                  <span className="text-[11px] font-bold opacity-80">{d.toLocaleDateString(lang, { month: "short" })}</span>
                </button>
              );
            })}
          </div>
        </Field>

        <div className="mt-4">
          <Field label={t("time")}>
            <div className="grid grid-cols-4 gap-2 lg:grid-cols-6" dir="ltr">
              {SLOTS.map((s) => (
                <button
                  key={s}
                  onClick={() => setTime(s)}
                  aria-pressed={time === s}
                  className={`rounded-xl border py-2 text-sm font-extrabold tabular-nums transition active:scale-95 ${time === s ? "border-brand bg-brand-soft text-brand" : "border-line bg-cream text-ink"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </Field>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm font-extrabold text-ink">{t("people")}</span>
          <div className="flex items-center rounded-full bg-cream">
            <button aria-label="-" onClick={() => setPeople((p) => Math.max(1, p - 1))} className="grid h-11 w-11 place-items-center active:scale-90">
              <Minus size={18} />
            </button>
            <span className="w-8 text-center text-xl font-extrabold tabular-nums">{people}</span>
            <button aria-label="+" onClick={() => setPeople((p) => Math.min(30, p + 1))} className="grid h-11 w-11 place-items-center active:scale-90">
              <Plus size={18} />
            </button>
          </div>
        </div>
      </section>

      <div className="lg:sticky lg:top-24">
      <section className="mt-4 grid gap-3 rounded-3xl border border-line bg-card p-4 lg:mt-0 lg:p-6">
        <Field label={t("name")} error={tried && !name.trim() ? t("required") : undefined}>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </Field>
        <Field label={t("phone")}>
          <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" />
        </Field>
        <Field label={t("note")}>
          <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value.slice(0, 140))} />
        </Field>
      </section>

      <button onClick={send} className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-wa text-lg font-extrabold text-white shadow-lg active:scale-[0.98]">
        <WhatsAppIcon /> {t("send_booking")}
      </button>
      </div>
      </div>
    </div>
  );
}
