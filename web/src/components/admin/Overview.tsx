"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { api, DH } from "./api";
import { Card } from "./ui";

interface Stats {
  days: number;
  kpi: { orders: number; revenue: number; avg: number; discounts: number; prevOrders: number; prevRevenue: number; pending: number };
  top: { category: string; slug: string; label: string; qty: number; revenue: number }[];
  byHour: { h: number; n: number }[];
  byDay: { d: string; n: number; revenue: number }[];
  byMode: { mode: string; n: number }[];
  bySize: { size: string; n: number }[];
  promos: { code: string; n: number; discount: number }[];
}

const RANGES = [
  { d: 1, label: "Aujourd'hui" },
  { d: 7, label: "7 jours" },
  { d: 30, label: "30 jours" },
  { d: 365, label: "1 an" },
];
const MODES: Record<string, string> = { delivery: "Livraison", takeaway: "À emporter", onsite: "Sur place" };

export default function Overview({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [days, setDays] = useState(7);
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => {
    let alive = true;
    api<Stats>(`stats?days=${days}`)
      .then((d) => alive && setS(d))
      .catch((e) => e.message === "unauthorized" && onUnauthorized());
    return () => {
      alive = false;
    };
  }, [days, onUnauthorized]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-2xl bg-card p-1.5 shadow-sm ring-1 ring-line lg:w-fit">
        {RANGES.map((r) => (
          <button
            key={r.d}
            onClick={() => setDays(r.d)}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-extrabold transition lg:flex-none ${days === r.d ? "bg-ink text-white" : "text-ink-soft hover:bg-cream"}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {!s ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-3xl bg-card" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label="Commandes" value={String(s.kpi.orders)} prev={s.kpi.prevOrders} now={s.kpi.orders} hero />
            <Kpi label="Chiffre d'affaires" value={DH(s.kpi.revenue)} prev={s.kpi.prevRevenue} now={s.kpi.revenue} />
            <Kpi label="Panier moyen" value={DH(s.kpi.avg)} />
            <Kpi label="Réductions promo" value={DH(s.kpi.discounts)} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Card title="Commandes par jour">
              <Bars data={s.byDay.map((d) => ({ key: d.d, label: shortDate(d.d), value: d.n, tip: `${shortDate(d.d)} · ${d.n} commande(s) · ${DH(d.revenue)}` }))} empty="Pas encore de commandes sur cette période." />
            </Card>
            <Card title="Top produits">
              <TopList items={s.top} />
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card title="Heures de pointe" className="lg:col-span-2">
              <Bars
                data={Array.from({ length: 24 }, (_, h) => {
                  const n = s.byHour.find((x) => x.h === h)?.n ?? 0;
                  return { key: String(h), label: h % 3 === 0 ? `${h}h` : "", value: n, tip: `${h}h–${h + 1}h · ${n} commande(s)` };
                })}
                empty="Pas encore de commandes sur cette période."
              />
            </Card>
            <div className="space-y-4">
              <Card title="Mode de commande">
                <Split items={s.byMode.map((m) => ({ label: MODES[m.mode] ?? m.mode, n: m.n }))} />
              </Card>
              <Card title="Tailles de tacos">
                <Split items={["M", "L", "XL"].map((z) => ({ label: `Taille ${z}`, n: s.bySize.find((x) => x.size === z)?.n ?? 0 }))} />
              </Card>
            </div>
          </div>

          {s.promos.length > 0 && (
            <Card title="Codes promo utilisés">
              <ul className="divide-y divide-line">
                {s.promos.map((p) => (
                  <li key={p.code} className="flex items-center justify-between py-2 text-sm font-bold">
                    <span className="rounded-lg bg-brand-soft px-2 py-1 font-mono text-brand">{p.code}</span>
                    <span className="text-ink-soft">
                      {p.n} utilisation(s) · <span className="text-ink">-{DH(p.discount)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

const shortDate = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

function Kpi({ label, value, prev, now, hero }: { label: string; value: string; prev?: number; now?: number; hero?: boolean }) {
  const delta = prev !== undefined && now !== undefined && prev > 0 ? Math.round(((now - prev) / prev) * 100) : null;
  return (
    <div className={`relative overflow-hidden rounded-3xl p-4 lg:p-5 ${hero ? "bg-ink text-white" : "bg-card text-ink ring-1 ring-line"}`}>
      {hero && <div className="pointer-events-none absolute -end-8 -top-8 h-32 w-32 rounded-full bg-brand/40 blur-2xl" />}
      <p className={`relative text-xs font-extrabold uppercase tracking-wider ${hero ? "text-white/60" : "text-ink-soft"}`}>{label}</p>
      <p className="font-display relative mt-1 text-3xl tabular-nums lg:text-4xl">{value}</p>
      {delta !== null && (
        <p className={`relative mt-1 flex items-center gap-1 text-xs font-extrabold ${delta >= 0 ? "text-[#1fa855]" : "text-[#e0573c]"}`}>
          {delta >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {delta >= 0 ? "+" : ""}
          {delta}% vs période précédente
        </p>
      )}
    </div>
  );
}

/** Single-series vertical bar chart (one hue, rounded data ends, hover tooltip). */
function Bars({ data, empty }: { data: { key: string; label: string; value: number; tip: string }[]; empty: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  if (data.every((d) => d.value === 0)) return <p className="grid h-40 place-items-center text-sm font-semibold text-ink-soft">{empty}</p>;
  return (
    <div className="relative">
      <div className="flex h-44 items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
        {data.map((d, i) => (
          <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end" onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)}>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(d.value / max) * 100}%` }}
              transition={{ duration: 0.5, delay: i * 0.015, ease: [0.22, 1, 0.36, 1] }}
              className={`min-h-[2px] w-full rounded-t-[4px] transition-colors ${hover === i ? "bg-ink" : "bg-brand"}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px] border-t border-line pt-1">
        {data.map((d) => (
          <span key={d.key} className="flex-1 truncate text-center text-[10px] font-bold text-ink-soft">
            {d.label}
          </span>
        ))}
      </div>
      {hover !== null && (
        <div className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-xl bg-ink px-3 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-lg">
          {data[hover].tip}
        </div>
      )}
    </div>
  );
}

function TopList({ items }: { items: Stats["top"] }) {
  if (!items.length) return <p className="py-10 text-center text-sm font-semibold text-ink-soft">Aucune vente pour l&apos;instant.</p>;
  const max = Math.max(...items.map((i) => i.qty));
  return (
    <ol className="space-y-2.5">
      {items.map((it, i) => (
        <li key={`${it.category}-${it.slug}`} title={`${it.label} · ${it.qty} vendus · ${DH(it.revenue)}`}>
          <div className="flex items-baseline justify-between gap-2 text-sm font-bold">
            <span className="truncate text-ink">
              <span className="me-1.5 text-ink-soft">{i + 1}.</span>
              {it.label}
            </span>
            <span className="shrink-0 tabular-nums text-ink">{it.qty}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-cream">
            <motion.div initial={{ width: 0 }} animate={{ width: `${(it.qty / max) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.05 }} className="h-2 rounded-full bg-brand" />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Split({ items }: { items: { label: string; n: number }[] }) {
  const total = items.reduce((s, i) => s + i.n, 0);
  if (!total) return <p className="py-4 text-center text-sm font-semibold text-ink-soft">—</p>;
  return (
    <ul className="space-y-2">
      {items.map((i) => {
        const pct = Math.round((i.n / total) * 100);
        return (
          <li key={i.label}>
            <div className="flex justify-between text-sm font-bold text-ink">
              <span>{i.label}</span>
              <span className="tabular-nums">
                {pct}% <span className="text-ink-soft">({i.n})</span>
              </span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-cream">
              <div className="h-2 rounded-full bg-ink" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
