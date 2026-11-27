"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import type { Category, Extra, L10n, Sauce, Variant } from "@/data/menu";
import { api } from "./api";
import { Btn, Card, inputCls, NumberInput, Toggle } from "./ui";

type AdminVariant = Variant & { dbId: number; active: boolean };
type AdminCategory = Omit<Category, "variants"> & { active: boolean; variants: AdminVariant[] };
interface AdminMenu {
  categories: AdminCategory[];
  extras: Extra[];
  sauces: Sauce[];
}

export default function MenuAdmin({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [menu, setMenu] = useState<AdminMenu | null>(null);
  const [open, setOpen] = useState<string | null>("tacos");
  const [saved, setSaved] = useState(false);

  const load = useCallback(
    () =>
      api<AdminMenu>("products")
        .then(setMenu)
        .catch((e) => e.message === "unauthorized" && onUnauthorized()),
    [onUnauthorized]
  );
  useEffect(() => {
    load();
  }, [load]);

  const flash = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
  };
  const patch = async (path: string, json: unknown) => {
    await api(path, { method: "PATCH", json });
    flash();
    load();
  };

  if (!menu) return <div className="h-64 animate-pulse rounded-3xl bg-card" />;

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {saved && (
          <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-x-0 top-4 z-50 mx-auto w-fit rounded-full bg-[#1fa855] px-4 py-2 text-sm font-extrabold text-white shadow-lg">
            Enregistré
          </motion.div>
        )}
      </AnimatePresence>

      <p className="rounded-2xl bg-brand-soft px-4 py-3 text-sm font-bold text-ink">
        Les changements sont visibles sur le site en moins d&apos;une minute. <b>Épuisé</b> = visible mais non commandable · <b>Masqué</b> = n&apos;apparaît plus.
      </p>

      {menu.categories.map((c) => (
        <section key={c.id} className="overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-line">
          <div className="flex items-center gap-3 p-4">
            <button onClick={() => setOpen(open === c.id ? null : c.id)} className="flex flex-1 items-center gap-3 text-start">
              <ChevronDown size={20} className={`text-ink-soft transition ${open === c.id ? "rotate-180" : ""}`} />
              <span className={`font-display text-2xl ${c.active ? "text-ink" : "text-ink-soft line-through"}`}>{c.name.fr}</span>
              <span className="text-xs font-bold text-ink-soft">
                {c.variants.length} produit(s)
                {c.variants.some((v) => v.available === false) && <span className="ms-1 text-[#c8341e]">· {c.variants.filter((v) => v.available === false).length} épuisé(s)</span>}
              </span>
            </button>
            <span className="hidden text-xs font-bold text-ink-soft sm:inline">{c.active ? "Visible" : "Masquée"}</span>
            <Toggle on={c.active} onChange={(v) => patch("categories", { id: c.id, active: v })} label="Catégorie visible" tone="green" />
          </div>

          <AnimatePresence initial={false}>
            {open === c.id && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                <div className="border-t border-line">
                  <div className="hidden grid-cols-[1fr_auto_auto_auto] items-center gap-3 bg-cream px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider text-ink-soft lg:grid">
                    <span>Produit</span>
                    <span className="w-[260px] text-center">{c.sized ? "Prix M · L · XL" : "Prix"}</span>
                    <span className="w-24 text-center">Disponible</span>
                    <span className="w-20" />
                  </div>
                  <ul className="divide-y divide-line">
                    {c.variants.map((v) => (
                      <ProductRow key={v.dbId} v={v} sized={!!c.sized} onPatch={(json) => patch("products", { id: v.dbId, ...json })} onDelete={async () => {
                        if (!confirm(`Supprimer « ${v.name.fr} » définitivement ?`)) return;
                        await api(`products?id=${v.dbId}`, { method: "DELETE" });
                        flash();
                        load();
                      }} />
                    ))}
                  </ul>
                  <AddProduct category={c} onAdded={() => { flash(); load(); }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      ))}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Suppléments">
          <ul className="divide-y divide-line">
            {menu.extras.map((x) => (
              <li key={x.id} className="flex items-center gap-3 py-2.5">
                <span className={`flex-1 font-bold ${x.available === false ? "text-ink-soft line-through" : "text-ink"}`}>{x.name.fr}</span>
                <NumberInput value={x.price} onCommit={(price) => patch("extras", { id: x.id, price })} className="w-24" />
                <Toggle on={x.available !== false} onChange={(available) => patch("extras", { id: x.id, available })} label="Disponible" tone="green" />
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Sauces">
          <ul className="divide-y divide-line">
            {menu.sauces.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2.5">
                <span className="h-4 w-4 rounded-full ring-1 ring-ink/15" style={{ background: s.color }} />
                <span className={`flex-1 font-bold ${s.available === false ? "text-ink-soft line-through" : "text-ink"}`}>{s.name.fr}</span>
                <Toggle on={s.available !== false} onChange={(available) => patch("sauces", { id: s.id, available })} label="Disponible" tone="green" />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function ProductRow({ v, sized, onPatch, onDelete }: { v: AdminVariant; sized: boolean; onPatch: (j: Record<string, unknown>) => void; onDelete: () => void }) {
  return (
    <li className={`grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 lg:grid-cols-[1fr_auto_auto_auto] ${v.active ? "" : "bg-cream/60"}`}>
      <div className="min-w-0">
        <p className={`truncate font-extrabold ${v.available === false || !v.active ? "text-ink-soft" : "text-ink"}`}>
          {v.name.fr}
          {v.available === false && <span className="ms-2 rounded-full bg-[#c8341e] px-2 py-0.5 text-[10px] text-white">ÉPUISÉ</span>}
          {!v.active && <span className="ms-2 rounded-full bg-ink/15 px-2 py-0.5 text-[10px] text-ink-soft">MASQUÉ</span>}
        </p>
        <p className="truncate text-xs text-ink-soft" dir="rtl">{v.name.dar}</p>
      </div>
      <div className="col-span-2 flex gap-1.5 lg:col-span-1 lg:w-[260px]">
        <NumberInput value={v.price} onCommit={(price) => onPatch({ price })} className="flex-1" suffix={sized ? "M" : "DH"} />
        {sized && (
          <>
            <NumberInput value={v.sizes?.L ?? null} onCommit={(priceL) => onPatch({ priceL })} className="flex-1" suffix="L" />
            <NumberInput value={v.sizes?.XL ?? null} onCommit={(priceXL) => onPatch({ priceXL })} className="flex-1" suffix="XL" />
          </>
        )}
      </div>
      <div className="row-start-1 flex items-center justify-end gap-2 lg:row-auto lg:w-24 lg:justify-center">
        <Toggle on={v.available !== false} onChange={(available) => onPatch({ available })} label="Disponible" tone="green" />
      </div>
      <div className="col-span-2 flex justify-end gap-1 lg:col-span-1 lg:w-20">
        <button onClick={() => onPatch({ active: !v.active })} className="grid h-9 w-9 place-items-center rounded-xl text-ink-soft hover:bg-cream" title={v.active ? "Masquer" : "Afficher"}>
          {v.active ? <Eye size={17} /> : <EyeOff size={17} />}
        </button>
        <button onClick={onDelete} className="grid h-9 w-9 place-items-center rounded-xl text-ink-soft hover:bg-[#c8341e]/10 hover:text-[#c8341e]" title="Supprimer">
          <Trash2 size={17} />
        </button>
      </div>
    </li>
  );
}

function AddProduct({ category, onAdded }: { category: AdminCategory; onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState<L10n>({ fr: "", en: "", ar: "", dar: "" });
  const [price, setPrice] = useState("");
  const [priceL, setPriceL] = useState("");
  const [priceXL, setPriceXL] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await api("products", { method: "POST", json: { categoryId: category.id, name, price, priceL: category.sized ? priceL : undefined, priceXL: category.sized ? priceXL : undefined } });
      setName({ fr: "", en: "", ar: "", dar: "" });
      setPrice("");
      setPriceL("");
      setPriceXL("");
      setOpen(false);
      onAdded();
    } catch {
      setErr("Vérifiez le nom et le prix.");
    }
  };

  if (!open)
    return (
      <div className="border-t border-line p-3">
        <Btn tone="ghost" onClick={() => setOpen(true)} className="w-full">
          <Plus size={16} /> Ajouter un produit à {category.name.fr}
        </Btn>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-2 border-t border-line bg-cream/60 p-4 lg:grid-cols-4">
      <input required placeholder="Nom (français)" value={name.fr} onChange={(e) => setName({ ...name, fr: e.target.value })} className={inputCls} />
      <input placeholder="Nom en darija (optionnel)" value={name.dar} onChange={(e) => setName({ ...name, dar: e.target.value })} className={inputCls} dir="rtl" />
      <input placeholder="Nom en arabe (optionnel)" value={name.ar} onChange={(e) => setName({ ...name, ar: e.target.value })} className={inputCls} dir="rtl" />
      <input placeholder="Nom en anglais (optionnel)" value={name.en} onChange={(e) => setName({ ...name, en: e.target.value })} className={inputCls} />
      <div className="flex gap-2 lg:col-span-2">
        <input required type="number" min={0} placeholder={category.sized ? "Prix M" : "Prix"} value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
        {category.sized && (
          <>
            <input required type="number" min={0} placeholder="Prix L" value={priceL} onChange={(e) => setPriceL(e.target.value)} className={inputCls} />
            <input required type="number" min={0} placeholder="Prix XL" value={priceXL} onChange={(e) => setPriceXL(e.target.value)} className={inputCls} />
          </>
        )}
      </div>
      <div className="flex gap-2 lg:col-span-2 lg:justify-end">
        <Btn type="button" tone="ghost" onClick={() => setOpen(false)}>
          Annuler
        </Btn>
        <Btn type="submit">
          <Plus size={16} /> Ajouter
        </Btn>
      </div>
      {err && <p className="text-sm font-bold text-[#c8341e] lg:col-span-4">{err}</p>}
    </form>
  );
}
