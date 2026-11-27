"use client";

import { useEffect, useState } from "react";
import { DAYS, type DayKey, type OpenMode, type StoreStatus, type WeekHours } from "@/lib/hours";
import { api } from "./api";
import { Btn, Card, inputCls, Toggle } from "./ui";

const DAY_FR: Record<DayKey, string> = { mon: "Lundi", tue: "Mardi", wed: "Mercredi", thu: "Jeudi", fri: "Vendredi", sat: "Samedi", sun: "Dimanche" };

interface Settings {
  hours: WeekHours;
  open_mode: OpenMode;
  closed_message: string;
  status: StoreStatus;
}

export default function Hours({ onUnauthorized, onStatus }: { onUnauthorized: () => void; onStatus: (s: StoreStatus) => void }) {
  const [s, setS] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    api<Settings>("settings")
      .then(setS)
      .catch((e) => e.message === "unauthorized" && onUnauthorized());
  }, [onUnauthorized]);

  const save = async (patch: Partial<Settings>) => {
    setSaving(true);
    const d = await api<Settings>("settings", { method: "PUT", json: patch });
    setS(d);
    onStatus(d.status);
    setSaving(false);
    setOk(true);
    setTimeout(() => setOk(false), 1500);
  };

  if (!s) return <div className="h-64 animate-pulse rounded-3xl bg-card" />;
  const setDay = (d: DayKey, v: Partial<WeekHours[DayKey]>) => setS({ ...s, hours: { ...s.hours, [d]: { ...s.hours[d], ...v } } });

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr] lg:items-start">
      <Card title="État du snack">
        <div className={`mb-4 rounded-2xl p-4 text-white ${s.status.open ? "bg-[#1fa855]" : "bg-[#c8341e]"}`}>
          <p className="font-display text-3xl">{s.status.open ? "Ouvert" : "Fermé"}</p>
          <p className="text-sm font-bold opacity-90">
            {s.status.open ? (s.status.closesAt ? `Ferme à ${s.status.closesAt}` : "Ouverture forcée") : s.status.opensAt ? `Réouvre ${DAY_FR[s.status.opensAt.day].toLowerCase()} à ${s.status.opensAt.time}` : "Fermeture forcée"}
          </p>
        </div>
        <div className="grid gap-2">
          {[
            { id: "auto", t: "Automatique", d: "Suit les horaires de la semaine" },
            { id: "open", t: "Forcer ouvert", d: "Accepter les commandes maintenant" },
            { id: "closed", t: "Forcer fermé", d: "Congé, rupture, imprévu…" },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => save({ open_mode: m.id as OpenMode })}
              className={`rounded-2xl border-2 px-4 py-3 text-start transition ${s.open_mode === m.id ? "border-brand bg-brand-soft" : "border-line hover:border-brand/40"}`}
            >
              <span className="block font-extrabold text-ink">{m.t}</span>
              <span className="text-xs font-semibold text-ink-soft">{m.d}</span>
            </button>
          ))}
        </div>
        <label className="mt-4 block text-xs font-extrabold text-ink-soft">
          Message affiché quand c&apos;est fermé (optionnel)
          <input
            defaultValue={s.closed_message}
            onBlur={(e) => e.target.value !== s.closed_message && save({ closed_message: e.target.value })}
            placeholder="Ex : Fermé pour l'Aïd, retour lundi"
            className={`${inputCls} mt-1`}
          />
        </label>
      </Card>

      <Card
        title="Horaires de la semaine"
        action={
          <Btn onClick={() => save({ hours: s.hours })} disabled={saving}>
            {ok ? "Enregistré" : saving ? "…" : "Enregistrer"}
          </Btn>
        }
      >
        <p className="mb-3 text-xs font-semibold text-ink-soft">Heure du Maroc. Une fermeture après minuit (ex : 12:00 → 01:00) est gérée automatiquement.</p>
        <ul className="divide-y divide-line">
          {DAYS.map((d) => {
            const h = s.hours[d];
            return (
              <li key={d} className="flex flex-wrap items-center gap-3 py-3">
                <span className="w-24 font-extrabold text-ink">{DAY_FR[d]}</span>
                <Toggle on={!h.closed} onChange={(v) => setDay(d, { closed: !v })} label="Ouvert ce jour" tone="green" />
                {h.closed ? (
                  <span className="text-sm font-bold text-ink-soft">Fermé toute la journée</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <input type="time" value={h.open} onChange={(e) => setDay(d, { open: e.target.value })} className={`${inputCls} w-32`} />
                    <span className="font-bold text-ink-soft">→</span>
                    <input type="time" value={h.close} onChange={(e) => setDay(d, { close: e.target.value })} className={`${inputCls} w-32`} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
