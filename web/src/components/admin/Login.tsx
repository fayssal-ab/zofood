"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Lock } from "lucide-react";
import { LogoMark } from "../Logo";

export default function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    setBusy(false);
    if (r.ok) return onDone();
    setErr(r.status === 429 ? "Trop d'essais. Réessayez dans 15 minutes." : "Mot de passe incorrect.");
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-[#1d0e04] p-4">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(242,107,29,0.45),transparent_60%)]" />
      <motion.form
        onSubmit={submit}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative w-full max-w-sm rounded-[32px] bg-cream p-7 shadow-2xl"
      >
        <div className="flex flex-col items-center text-center">
          <LogoMark size={64} />
          <h1 className="font-display mt-3 text-3xl text-ink">Espace gérant</h1>
          <p className="text-sm font-semibold text-ink-soft">Zo Food · tableau de bord</p>
        </div>
        <label className="mt-6 flex h-12 items-center gap-2 rounded-2xl border border-line bg-card px-4 focus-within:border-brand">
          <Lock size={18} className="text-ink-soft" />
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Mot de passe" autoFocus autoComplete="current-password" className="h-full flex-1 bg-transparent font-bold outline-none" />
        </label>
        {err && <p className="mt-2 text-sm font-bold text-[#c8341e]">{err}</p>}
        <button disabled={busy || !pw} className="mt-4 h-12 w-full rounded-2xl bg-brand font-extrabold text-white shadow-[0_12px_28px_-10px_rgba(242,107,29,0.9)] transition active:scale-[0.98] disabled:opacity-50">
          {busy ? "Connexion…" : "Se connecter"}
        </button>
      </motion.form>
    </div>
  );
}
