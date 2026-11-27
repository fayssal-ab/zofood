import type { RowDataPacket } from "mysql2/promise";
import { guard } from "@/server/auth";
import { exec, q } from "@/server/db";

export const dynamic = "force-dynamic";
const STATUSES = ["new", "confirmed", "delivered", "cancelled"];

export async function GET(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status");
  const where = status && STATUSES.includes(status) ? "WHERE status = ?" : "";
  const orders = await q<RowDataPacket[]>(`SELECT * FROM orders ${where} ORDER BY id DESC LIMIT 100`, where ? [status] : []);
  const ids = orders.map((o) => o.id);
  const items = ids.length ? await q<RowDataPacket[]>(`SELECT * FROM order_items WHERE order_id IN (${ids.map(() => "?").join(",")})`, ids) : [];
  return Response.json(
    orders.map((o) => ({
      ...o,
      created_at: new Date(o.created_at).toISOString(),
      items: items
        .filter((i) => i.order_id === o.id)
        .map((i) => ({ ...i, extras: typeof i.extras === "string" ? JSON.parse(i.extras) : i.extras, sauces: typeof i.sauces === "string" ? JSON.parse(i.sauces) : i.sauces })),
    }))
  );
}

export async function PATCH(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const { id, status } = await req.json().catch(() => ({}));
  if (!Number.isInteger(id) || !STATUSES.includes(status)) return Response.json({ error: "bad_request" }, { status: 400 });
  await exec("UPDATE orders SET status = ? WHERE id = ?", [status, id]);
  return Response.json({ ok: true });
}
