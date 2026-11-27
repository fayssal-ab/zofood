import { guard } from "@/server/auth";
import { exec, q } from "@/server/db";
import { getMenu } from "@/server/repo";
import type { RowDataPacket } from "mysql2/promise";

export const dynamic = "force-dynamic";

const int = (v: unknown) => (v === null || v === undefined || v === "" ? null : Math.max(0, Math.min(100000, Math.round(Number(v)))));
const l10n = (v: unknown) => {
  const o = (v ?? {}) as Record<string, string>;
  const fr = String(o.fr ?? "").trim().slice(0, 60);
  return { fr, en: String(o.en || fr).slice(0, 60), ar: String(o.ar || fr).slice(0, 60), dar: String(o.dar || o.ar || fr).slice(0, 60) };
};
const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item";

/** Full menu including hidden items (admin view). */
export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return Response.json(await getMenu(true));
}

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  const name = l10n(b.name);
  const price = int(b.price);
  if (!b.categoryId || !name.fr || price === null) return Response.json({ error: "bad_request" }, { status: 400 });
  let slug = slugify(name.fr);
  const taken = await q<RowDataPacket[]>("SELECT slug FROM products WHERE category_id = ? AND slug LIKE ?", [b.categoryId, slug + "%"]);
  if (taken.length) slug = `${slug}-${taken.length + 1}`;
  const [{ m }] = await q<RowDataPacket[]>("SELECT COALESCE(MAX(sort), 0) + 1 AS m FROM products WHERE category_id = ?", [b.categoryId]);
  const r = await exec(
    "INSERT INTO products (category_id, slug, sort, name, price, price_l, price_xl, photo, color, badge) VALUES (?,?,?,?,?,?,?,?,?,?)",
    [b.categoryId, slug, m, JSON.stringify(name), price, int(b.priceL), int(b.priceXL), b.photo || null, b.color || null, ["best", "new"].includes(b.badge) ? b.badge : null]
  );
  return Response.json({ id: r.insertId, slug }, { status: 201 });
}

export async function PATCH(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  if (!Number.isInteger(b.id)) return Response.json({ error: "bad_request" }, { status: 400 });
  const sets: string[] = [];
  const vals: unknown[] = [];
  const set = (col: string, v: unknown) => {
    sets.push(`${col} = ?`);
    vals.push(v);
  };
  if (b.name) set("name", JSON.stringify(l10n(b.name)));
  if ("price" in b && int(b.price) !== null) set("price", int(b.price));
  if ("priceL" in b) set("price_l", int(b.priceL));
  if ("priceXL" in b) set("price_xl", int(b.priceXL));
  if ("available" in b) set("available", b.available ? 1 : 0);
  if ("active" in b) set("active", b.active ? 1 : 0);
  if ("badge" in b) set("badge", ["best", "new"].includes(b.badge) ? b.badge : null);
  if ("sort" in b) set("sort", Math.round(Number(b.sort) || 0));
  if (!sets.length) return Response.json({ error: "nothing_to_update" }, { status: 400 });
  vals.push(b.id);
  await exec(`UPDATE products SET ${sets.join(", ")} WHERE id = ?`, vals);
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id)) return Response.json({ error: "bad_request" }, { status: 400 });
  await exec("DELETE FROM products WHERE id = ?", [id]);
  return Response.json({ ok: true });
}
