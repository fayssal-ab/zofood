"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, ExternalLink, LogOut, TicketPercent } from "lucide-react";
import Login from "@/components/admin/Login";
import Overview from "@/components/admin/Overview";
import Orders from "@/components/admin/Orders";
import MenuAdmin from "@/components/admin/MenuAdmin";
import Promos from "@/components/admin/Promos";
import Hours from "@/components/admin/Hours";
import { Logo } from "@/components/Logo";
import { IconCalendar, IconReceipt, IconTacos } from "@/components/icons";
import type { StoreStatus } from "@/lib/hours";

const TABS = [
  { id: "overview", label: "Aperçu", icon: BarChart3 },
  { id: "orders", label: "Commandes", icon: IconReceipt },
  { id: "menu", label: "Menu", icon: IconTacos },
  { id: "promos", label: "Promos", icon: TicketPercent },
  { id: "hours", label: "Horaires", icon: IconCalendar },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function AdminPage() {
  const [auth, setAuth] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [newCount, setNewCount] = useState(0);
  const [status, setStatus] = useState<StoreStatus | null>(null);

  const check = useCallback(() => {
    fetch("/api/admin/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setAuth(!!d.admin))
      .catch(() => setAuth(false));
  }, []);
  useEffect(check, [check]);
  const lost = useCallback(() => setAuth(false), []);

  // Header status + pending-orders badge, refreshed every 30 s.
  useEffect(() => {
    if (!auth) return;
    const tick = () => {
      fetch("/api/admin/settings", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => d && setStatus(d.status)).catch(() => {});
      fetch("/api/admin/stats?days=1", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => d && setNewCount(d.kpi.pending)).catch(() => {});
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [auth]);

  if (auth === null) return <div className="grid min-h-dvh place-items-center bg-[#1d0e04]"><div className="h-10 w-10 animate-spin rounded-full border-4 border-brand border-t-transparent" /></div>;
  if (!auth) return <Login onDone={check} />;

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuth(false);
  };

  return (
    <div className="min-h-dvh bg-cream lg:grid lg:grid-cols-[250px_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-[#1d0e04] p-5 text-white lg:flex">
        <Logo light size={42} />
        <p className="mt-1 ps-1 text-xs font-bold uppercase tracking-[0.2em] text-brand">Gérant</p>
        <nav className="mt-8 flex flex-col gap-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 text-start font-extrabold transition ${tab === id ? "text-white" : "text-white/60 hover:text-white"}`}
            >
              {tab === id && <motion.span layoutId="admin-tab" className="absolute inset-0 rounded-2xl bg-brand" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <Icon size={20} className="relative [--brand:#fff6]" />
              <span className="relative">{label}</span>
              {id === "orders" && newCount > 0 && <span className="relative ms-auto grid h-6 min-w-6 place-items-center rounded-full bg-gold px-1.5 text-xs text-ink">{newCount}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-2">
          <Link href="/" target="_blank" className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold text-white/70 hover:text-white">
            <ExternalLink size={16} /> Voir le site
          </Link>
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold text-white/70 hover:text-white">
            <LogOut size={16} /> Déconnexion
          </button>
        </div>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-10">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-cream/90 px-4 py-3 backdrop-blur lg:px-8 lg:py-5">
          <div className="flex items-center gap-3">
            <span className="lg:hidden">
              <Logo size={34} />
            </span>
            <h1 className="font-display hidden text-4xl text-ink lg:block">{TABS.find((t) => t.id === tab)!.label}</h1>
          </div>
          <div className="flex items-center gap-2">
            {status && (
              <button
                onClick={() => setTab("hours")}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-extrabold ${status.open ? "bg-[#1fa855]/15 text-[#178a45]" : "bg-[#c8341e]/15 text-[#c8341e]"}`}
              >
                <span className={`h-2 w-2 rounded-full ${status.open ? "animate-pulse bg-[#1fa855]" : "bg-[#c8341e]"}`} />
                {status.open ? "Ouvert" : "Fermé"}
              </button>
            )}
            <button onClick={logout} className="grid h-9 w-9 place-items-center rounded-full bg-card text-ink-soft ring-1 ring-line lg:hidden" aria-label="Déconnexion">
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main className="px-4 py-4 lg:px-8 lg:py-6">
          <h1 className="font-display mb-3 text-3xl text-ink lg:hidden">{TABS.find((t) => t.id === tab)!.label}</h1>
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
              {tab === "overview" && <Overview onUnauthorized={lost} />}
              {tab === "orders" && <Orders onUnauthorized={lost} onNewCount={setNewCount} />}
              {tab === "menu" && <MenuAdmin onUnauthorized={lost} />}
              {tab === "promos" && <Promos onUnauthorized={lost} />}
              {tab === "hours" && <Hours onUnauthorized={lost} onStatus={setStatus} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom tabs (mobile) */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-card lg:hidden">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)} className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-extrabold ${tab === id ? "text-brand" : "text-ink-soft"}`}>
            <Icon size={22} {...(Icon === BarChart3 || Icon === TicketPercent ? {} : { active: tab === id })} />
            {label}
            {id === "orders" && newCount > 0 && <span className="absolute end-3 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] text-white">{newCount}</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
