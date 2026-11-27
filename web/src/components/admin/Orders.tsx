"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MapPin, Phone, RefreshCw } from "lucide-react";
import { api, DH } from "./api";
import { Btn } from "./ui";

interface Order {
  id: number;
  created_at: string;
  customer_name: string;
  phone: string | null;
  mode: string;
  address: string | null;
  deliver_at: string | null;
  subtotal: number;
  discount: number;
  total: number;
  promo_code: string | null;
  status: "new" | "confirmed" | "delivered" | "cancelled";
  items: { id: number; label: string; size: string | null; extras: string[]; sauces: string[]; note: string | null; qty: number; unit_price: number }[];
}

const STATUS = {
  new: { label: "Nouvelle", cls: "bg-brand text-white" },
  confirmed: { label: "Confirmée", cls: "bg-[#2a6fd1] text-white" },
  delivered: { label: "Livrée", cls: "bg-[#1fa855] text-white" },
  cancelled: { label: "Annulée", cls: "bg-ink/15 text-ink-soft" },
} as const;
const MODE: Record<string, string> = { delivery: "Livraison", takeaway: "À emporter", onsite: "Sur place" };
const FILTERS = [
  { id: "", label: "Toutes" },
  { id: "new", label: "Nouvelles" },
  { id: "confirmed", label: "Confirmées" },
  { id: "delivered", label: "Livrées" },
  { id: "cancelled", label: "Annulées" },
];

const waPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.startsWith("0") ? "212" + d.slice(1) : d;
};

export default function Orders({ onUnauthorized, onNewCount }: { onUnauthorized: () => void; onNewCount: (n: number) => void }) {
  const [filter, setFilter] = useState("");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const d = await api<Order[]>(`orders${filter ? `?status=${filter}` : ""}`);
      setOrders(d);
      if (!filter) onNewCount(d.filter((o) => o.status === "new").length);
    } catch (e) {
      if ((e as Error).message === "unauthorized") onUnauthorized();
    } finally {
      setBusy(false);
    }
  }, [filter, onUnauthorized, onNewCount]);

  useEffect(() => {
    // Deferred so the first load does not set state synchronously inside the effect.
    const run = () => void Promise.resolve().then(load);
    run();
    const id = setInterval(run, 20_000); // live-ish: new orders show up within 20 s
    return () => clearInterval(id);
  }, [load]);

  const setStatus = async (id: number, status: Order["status"]) => {
    setOrders((o) => o?.map((x) => (x.id === id ? { ...x, status } : x)) ?? null);
    await api("orders", { method: "PATCH", json: { id, status } }).catch(() => load());
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto rounded-2xl bg-card p-1.5 shadow-sm ring-1 ring-line lg:flex-none">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`shrink-0 rounded-xl px-4 py-2 text-sm font-extrabold transition ${filter === f.id ? "bg-ink text-white" : "text-ink-soft hover:bg-cream"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Btn tone="ghost" onClick={load} aria-label="Actualiser">
          <RefreshCw size={16} className={busy ? "animate-spin" : ""} />
        </Btn>
      </div>

      {orders === null ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-3xl bg-card" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <p className="rounded-3xl bg-card py-16 text-center font-bold text-ink-soft ring-1 ring-line">Aucune commande ici pour le moment.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {orders.map((o) => (
              <motion.article
                key={o.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`flex flex-col rounded-3xl bg-card p-4 shadow-sm ring-1 ${o.status === "new" ? "ring-2 ring-brand" : "ring-line"}`}
              >
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-2xl leading-none text-ink">#{o.id}</p>
                    <p className="mt-1 text-xs font-bold text-ink-soft">
                      {new Date(o.created_at).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {MODE[o.mode] ?? o.mode}
                      {o.deliver_at ? ` · pour ${o.deliver_at}` : ""}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span>
                </header>

                <p className="mt-3 font-extrabold text-ink">{o.customer_name}</p>
                {o.address && (
                  <p className="mt-0.5 flex items-start gap-1 text-sm text-ink-soft">
                    <MapPin size={14} className="mt-0.5 shrink-0" /> {o.address}
                  </p>
                )}

                <ul className="mt-3 space-y-1.5 border-t border-dashed border-line pt-3 text-sm">
                  {o.items.map((it) => (
                    <li key={it.id}>
                      <div className="flex justify-between gap-2 font-bold text-ink">
                        <span>
                          {it.qty} × {it.label}
                          {it.size && <span className="ms-1 rounded bg-brand px-1 text-[10px] text-white">{it.size}</span>}
                        </span>
                        <span className="tabular-nums">{DH(it.qty * it.unit_price)}</span>
                      </div>
                      {(it.extras?.length > 0 || it.sauces?.length > 0 || it.note) && (
                        <p className="text-xs text-ink-soft">{[...(it.extras ?? []), ...(it.sauces ?? []), it.note].filter(Boolean).join(" · ")}</p>
                      )}
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex items-end justify-between border-t border-line pt-3">
                  <div className="text-xs font-bold text-ink-soft">{o.discount > 0 && <>Promo {o.promo_code}: -{DH(o.discount)}</>}</div>
                  <p className="font-display text-2xl text-ink">{DH(o.total)}</p>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {o.status === "new" && <Btn onClick={() => setStatus(o.id, "confirmed")}>Confirmer</Btn>}
                  {(o.status === "new" || o.status === "confirmed") && (
                    <Btn tone="ink" onClick={() => setStatus(o.id, "delivered")}>
                      Livrée
                    </Btn>
                  )}
                  {o.status !== "cancelled" && o.status !== "delivered" && (
                    <Btn tone="danger" onClick={() => confirm(`Annuler la commande #${o.id} ?`) && setStatus(o.id, "cancelled")}>
                      Annuler
                    </Btn>
                  )}
                  {o.phone && (
                    <a href={`https://wa.me/${waPhone(o.phone)}`} target="_blank" rel="noopener" className="ms-auto inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1fa855]/12 px-3 text-sm font-extrabold text-[#178a45]">
                      <Phone size={15} /> {o.phone}
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
