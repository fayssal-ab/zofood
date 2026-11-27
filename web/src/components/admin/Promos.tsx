"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { api, DH } from "./api";
import { Btn, Card, inputCls, Toggle } from "./ui";

interface Promo {
  code: string;
  kind: "percent" | "fixed";
  value: number;
  min_total: number;
  max_uses: number | null;
  used: number;
  ends_at: string | null;
  active: boolean;
}

const randomCode = () => "ZO" + Math.random().toString(36).slice(2, 7).toUpperCase();

export default function Promos({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [list, setList] = useState<Promo[] | null>(null);
  const [form, setForm] = useState({ code: "", kind: "percent", value: "10", minTotal: "", maxUses: "", endsAt: "" });
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(() => api<Promo[]>("promos").then(setList).catch((e) => e.message === "unauthorized" && onUnauthorized()), [onUnauthorized]);
  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await api("promos", { method: "POST", json: { ...form, endsAt: form.endsAt ? new Date(form.endsAt + "T23:59:59").toISOString() : null } });
      setForm({ code: "", kind: "percent", value: "10", minTotal: "", maxUses: "", endsAt: "" });
      load();
    } catch (e) {
      setErr((e as Error).message === "exists" ? "Ce code existe déjà." : "Vérifiez les champs (un % doit être entre 1 et 100).");
    }
  };

  const status = (p: Promo) => {
    if (!p.active) return { t: "Désactivé", c: "bg-ink/10 text-ink-soft" };
    if (p.ends_at && new Date(p.ends_at) < new Date()) return { t: "Expiré", c: "bg-ink/10 text-ink-soft" };
    if (p.max_uses != null && p.used >= p.max_uses) return { t: "Épuisé", c: "bg-ink/10 text-ink-soft" };
    return { t: "Actif", c: "bg-[#1fa855]/15 text-[#178a45]" };
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[380px_1fr] lg:items-start">
      <Card title="Nouveau code promo" className="lg:sticky lg:top-6">
        <form onSubmit={create} className="space-y-3">
          <div className="flex gap-2">
            <input required placeholder="CODE" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") })} className={`${inputCls} font-mono uppercase tracking-widest`} />
            <Btn type="button" tone="ghost" onClick={() => setForm({ ...form, code: randomCode() })} title="Générer">
              Auto
            </Btn>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-cream p-1">
            {[
              { id: "percent", l: "Pourcentage %" },
              { id: "fixed", l: "Montant DH" },
            ].map((k) => (
              <button type="button" key={k.id} onClick={() => setForm({ ...form, kind: k.id })} className={`rounded-lg py-2 text-sm font-extrabold ${form.kind === k.id ? "bg-card text-brand shadow" : "text-ink-soft"}`}>
                {k.l}
              </button>
            ))}
          </div>
          <label className="block text-xs font-extrabold text-ink-soft">
            Réduction {form.kind === "percent" ? "(%)" : "(DH)"}
            <input required type="number" min={1} max={form.kind === "percent" ? 100 : undefined} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className={`${inputCls} mt-1`} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs font-extrabold text-ink-soft">
              Commande min. (DH)
              <input type="number" min={0} placeholder="0" value={form.minTotal} onChange={(e) => setForm({ ...form, minTotal: e.target.value })} className={`${inputCls} mt-1`} />
            </label>
            <label className="block text-xs font-extrabold text-ink-soft">
              Utilisations max.
              <input type="number" min={1} placeholder="Illimité" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} className={`${inputCls} mt-1`} />
            </label>
          </div>
          <label className="block text-xs font-extrabold text-ink-soft">
            Valable jusqu&apos;au (optionnel)
            <input type="date" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} className={`${inputCls} mt-1`} />
          </label>
          {err && <p className="text-sm font-bold text-[#c8341e]">{err}</p>}
          <Btn type="submit" className="w-full">
            <Plus size={16} /> Créer le code
          </Btn>
        </form>
      </Card>

      <div className="space-y-3">
        {list === null ? (
          <div className="h-40 animate-pulse rounded-3xl bg-card" />
        ) : list.length === 0 ? (
          <p className="rounded-3xl bg-card py-14 text-center font-bold text-ink-soft ring-1 ring-line">Aucun code promo. Créez le premier à gauche.</p>
        ) : (
          list.map((p) => {
            const st = status(p);
            return (
              <div key={p.code} className="relative flex items-center gap-4 overflow-hidden rounded-3xl bg-card p-4 shadow-sm ring-1 ring-line">
                <div className="grid h-16 w-20 shrink-0 place-items-center rounded-2xl bg-brand text-white">
                  <span className="font-display text-2xl leading-none">{p.kind === "percent" ? `-${p.value}%` : `-${p.value}`}</span>
                  {p.kind === "fixed" && <span className="-mt-3 text-[10px] font-bold">DH</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <button onClick={() => navigator.clipboard?.writeText(p.code)} className="flex items-center gap-1 font-mono text-lg font-black tracking-wider text-ink" title="Copier">
                      {p.code} <Copy size={13} className="text-ink-soft" />
                    </button>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${st.c}`}>{st.t}</span>
                  </div>
                  <p className="text-xs font-bold text-ink-soft">
                    {p.used}
                    {p.max_uses ? ` / ${p.max_uses}` : ""} utilisation(s)
                    {p.min_total ? ` · dès ${DH(p.min_total)}` : ""}
                    {p.ends_at ? ` · jusqu'au ${new Date(p.ends_at).toLocaleDateString("fr-FR")}` : ""}
                  </p>
                  {p.max_uses ? (
                    <div className="mt-1.5 h-1.5 rounded-full bg-cream">
                      <div className="h-1.5 rounded-full bg-brand" style={{ width: `${Math.min(100, (p.used / p.max_uses) * 100)}%` }} />
                    </div>
                  ) : null}
                </div>
                <Toggle on={p.active} onChange={async (active) => { await api("promos", { method: "PATCH", json: { code: p.code, active } }); load(); }} label="Actif" tone="green" />
                <button
                  onClick={async () => {
                    if (!confirm(`Supprimer le code ${p.code} ?`)) return;
                    await api(`promos?code=${encodeURIComponent(p.code)}`, { method: "DELETE" });
                    load();
                  }}
                  className="grid h-9 w-9 place-items-center rounded-xl text-ink-soft hover:bg-[#c8341e]/10 hover:text-[#c8341e]"
                  title="Supprimer"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
