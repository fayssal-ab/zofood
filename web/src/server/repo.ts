import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import type { Category, CategoryId, Extra, L10n, Sauce, Size, Variant } from "@/data/menu";
import { storeStatus, type StoreStatus } from "@/lib/hours";
import { exec, pool, q, ensureSchema } from "./db";
import { DEFAULT_SETTINGS, type Settings } from "./settings";

const j = <T,>(v: unknown): T => (typeof v === "string" ? JSON.parse(v) : (v as T));

export interface PublicMenu {
  categories: Category[];
  extras: Extra[];
  sauces: Sauce[];
  status: StoreStatus;
  settings: Pick<Settings, "hours" | "open_mode" | "delivery_fee" | "closed_message">;
}

export async function getSettings(): Promise<Settings> {
  const rows = await q<RowDataPacket[]>("SELECT k, v FROM settings");
  const out = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const r of rows) out[r.k] = j(r.v);
  return out as Settings;
}

export async function setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
  await exec("INSERT INTO settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [k, JSON.stringify(v)]);
}

/** Full menu from the database. `all` includes hidden categories / products (admin). */
export async function getMenu(all = false) {
  const cats = await q<RowDataPacket[]>(`SELECT * FROM categories ${all ? "" : "WHERE active = 1"} ORDER BY sort, id`);
  const prods = await q<RowDataPacket[]>(`SELECT * FROM products ${all ? "" : "WHERE active = 1"} ORDER BY sort, id`);
  const extras = await q<RowDataPacket[]>("SELECT * FROM extras ORDER BY price");
  const sauces = await q<RowDataPacket[]>("SELECT * FROM sauces ORDER BY id");

  const categories = cats.map((c) => ({
    id: c.id as CategoryId,
    name: j<L10n>(c.name),
    tagline: j<L10n>(c.tagline),
    note: c.note ? j<L10n>(c.note) : undefined,
    sauces: !!c.sauces,
    sized: !!c.sized,
    extras: c.extras ? j<string[]>(c.extras) : undefined,
    active: !!c.active,
    variants: prods
      .filter((p) => p.category_id === c.id)
      .map(
        (p): Variant & { dbId: number; active: boolean } => ({
          dbId: p.id,
          id: p.slug,
          name: j<L10n>(p.name),
          price: p.price,
          sizes: p.price_l != null && p.price_xl != null ? { M: p.price, L: p.price_l, XL: p.price_xl } : undefined,
          photo: p.photo ?? undefined,
          color: p.color ?? undefined,
          badge: p.badge ?? undefined,
          available: !!p.available,
          active: !!p.active,
        })
      ),
  }));
  return {
    categories: all ? categories : categories.filter((c) => c.variants.length > 0),
    extras: extras.map((x) => ({ id: x.id, name: j<L10n>(x.name), price: x.price, photo: x.photo, available: !!x.available })),
    sauces: sauces.map((s) => ({ id: s.id, name: j<L10n>(s.name), color: s.color, available: !!s.available })),
  };
}

export async function getPublicMenu(): Promise<PublicMenu> {
  const [menu, settings] = await Promise.all([getMenu(false), getSettings()]);
  return {
    ...menu,
    status: storeStatus(settings.hours, settings.open_mode),
    settings: { hours: settings.hours, open_mode: settings.open_mode, delivery_fee: settings.delivery_fee, closed_message: settings.closed_message },
  };
}

/* ---------------- promo codes ---------------- */

export interface PromoResult {
  ok: boolean;
  code?: string;
  discount: number;
  reason?: "unknown" | "expired" | "used_up" | "min_total" | "inactive";
  minTotal?: number;
}

export async function checkPromo(rawCode: string, subtotal: number): Promise<PromoResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, discount: 0, reason: "unknown" };
  const [p] = await q<RowDataPacket[]>("SELECT * FROM promo_codes WHERE code = ?", [code]);
  if (!p) return { ok: false, discount: 0, reason: "unknown" };
  if (!p.active) return { ok: false, discount: 0, reason: "inactive" };
  if (p.ends_at && new Date(p.ends_at) < new Date()) return { ok: false, discount: 0, reason: "expired" };
  if (p.max_uses != null && p.used >= p.max_uses) return { ok: false, discount: 0, reason: "used_up" };
  if (subtotal < p.min_total) return { ok: false, discount: 0, reason: "min_total", minTotal: p.min_total };
  const discount = p.kind === "percent" ? Math.round((subtotal * p.value) / 100) : Math.min(p.value, subtotal);
  return { ok: true, code, discount };
}

/* ---------------- orders ---------------- */

export interface OrderInput {
  customer: { name: string; phone?: string; mode: "delivery" | "takeaway" | "onsite"; address?: string; when: "asap" | "time"; time?: string };
  items: { categoryId: string; variantId: string; size?: Size; extras: string[]; sauces: string[]; note?: string; qty: number }[];
  promo?: string;
  lang?: string;
}

export class OrderError extends Error {
  constructor(public code: string, message?: string) {
    super(message ?? code);
  }
}

export async function createOrder(input: OrderInput) {
  const settings = await getSettings();
  if (!storeStatus(settings.hours, settings.open_mode).open) throw new OrderError("closed");
  const { categories, extras } = await getMenu(false);

  const c = input.customer;
  if (!c?.name?.trim()) throw new OrderError("name");
  if (c.mode === "delivery" && !c.address?.trim()) throw new OrderError("address");
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 40) throw new OrderError("items");

  // Prices always come from the database, never from the browser.
  const lines = input.items.map((it) => {
    const cat = categories.find((x) => x.id === it.categoryId);
    const v = cat?.variants.find((x) => x.id === it.variantId);
    if (!cat || !v) throw new OrderError("unknown_item", `${it.categoryId}.${it.variantId}`);
    if (v.available === false) throw new OrderError("sold_out", `${it.categoryId}.${it.variantId}`);
    const qty = Math.max(1, Math.min(20, Math.floor(Number(it.qty) || 1)));
    const size = cat.sized && v.sizes ? (["M", "L", "XL"].includes(it.size ?? "") ? it.size : "M") : undefined;
    const ex = (it.extras ?? []).filter((id) => cat.extras?.includes(id) && extras.find((e) => e.id === id && e.available !== false));
    const unit = (size && v.sizes ? v.sizes[size] : v.price) + ex.reduce((s, id) => s + (extras.find((e) => e.id === id)?.price ?? 0), 0);
    return { cat, v, qty, size, extras: ex, sauces: (it.sauces ?? []).slice(0, 3), note: (it.note ?? "").slice(0, 160), unit };
  });
  const subtotal = lines.reduce((s, l) => s + l.unit * l.qty, 0);

  const conn = await pool().getConnection();
  try {
    await conn.beginTransaction();
    let discount = 0;
    let promo: string | null = null;
    if (input.promo?.trim()) {
      const r = await checkPromo(input.promo, subtotal);
      if (!r.ok) throw new OrderError("promo_" + r.reason);
      // Reserve one use atomically (guards against two orders using the last slot).
      const [u] = await conn.execute<import("mysql2").ResultSetHeader>(
        "UPDATE promo_codes SET used = used + 1 WHERE code = ? AND active = 1 AND (max_uses IS NULL OR used < max_uses)",
        [r.code!]
      );
      if (u.affectedRows !== 1) throw new OrderError("promo_used_up");
      discount = r.discount;
      promo = r.code!;
    }
    const total = Math.max(0, subtotal - discount);
    const [res] = await conn.execute<import("mysql2").ResultSetHeader>(
      "INSERT INTO orders (customer_name, phone, mode, address, deliver_at, subtotal, discount, total, promo_code, lang) VALUES (?,?,?,?,?,?,?,?,?,?)",
      [c.name.trim().slice(0, 80), c.phone?.trim().slice(0, 32) || null, c.mode, c.mode === "delivery" ? c.address!.trim().slice(0, 255) : null, c.when === "time" ? (c.time ?? "").slice(0, 8) : null, subtotal, discount, total, promo, (input.lang ?? "fr").slice(0, 4)]
    );
    for (const l of lines) {
      await conn.execute(
        "INSERT INTO order_items (order_id, category_id, product_slug, label, size, extras, sauces, note, qty, unit_price) VALUES (?,?,?,?,?,?,?,?,?,?)",
        [res.insertId, l.cat.id, l.v.id, `${l.cat.name.fr} ${l.v.name.fr}`.slice(0, 120), l.size ?? null, JSON.stringify(l.extras), JSON.stringify(l.sauces), l.note || null, l.qty, l.unit]
      );
    }
    await conn.commit();
    return { id: res.insertId, subtotal, discount, total, promo };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export { ensureSchema };
