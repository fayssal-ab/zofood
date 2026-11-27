import type { RowDataPacket } from "mysql2/promise";
import { guard } from "@/server/auth";
import { q } from "@/server/db";

export const dynamic = "force-dynamic";

// Morocco is UTC+1 most of the year; stats are grouped in local time.
const TZ = "'+00:00', '+01:00'";

export async function GET(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const days = Math.min(365, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 7));
  const range = `created_at >= UTC_TIMESTAMP() - INTERVAL ${days} DAY AND status <> 'cancelled'`;
  const prev = `created_at >= UTC_TIMESTAMP() - INTERVAL ${days * 2} DAY AND created_at < UTC_TIMESTAMP() - INTERVAL ${days} DAY AND status <> 'cancelled'`;

  const kpi = async (where: string) =>
    (await q<RowDataPacket[]>(`SELECT COUNT(*) AS orders, COALESCE(SUM(total),0) AS revenue, COALESCE(SUM(discount),0) AS discounts FROM orders WHERE ${where}`))[0];

  const [now, before, top, byHour, byDay, byMode, bySize, promos, pending] = await Promise.all([
    kpi(range),
    kpi(prev),
    q<RowDataPacket[]>(
      `SELECT i.category_id, i.product_slug, i.label, SUM(i.qty) AS qty, SUM(i.qty * i.unit_price) AS revenue
       FROM order_items i JOIN orders o ON o.id = i.order_id
       WHERE o.created_at >= UTC_TIMESTAMP() - INTERVAL ${days} DAY AND o.status <> 'cancelled'
       GROUP BY i.category_id, i.product_slug, i.label ORDER BY qty DESC LIMIT 8`
    ),
    q<RowDataPacket[]>(`SELECT HOUR(CONVERT_TZ(created_at, ${TZ})) AS h, COUNT(*) AS n FROM orders WHERE ${range} GROUP BY h ORDER BY h`),
    q<RowDataPacket[]>(
      `SELECT DATE(CONVERT_TZ(created_at, ${TZ})) AS d, COUNT(*) AS n, COALESCE(SUM(total),0) AS revenue FROM orders WHERE ${range} GROUP BY d ORDER BY d`
    ),
    q<RowDataPacket[]>(`SELECT mode, COUNT(*) AS n FROM orders WHERE ${range} GROUP BY mode`),
    q<RowDataPacket[]>(
      `SELECT i.size, SUM(i.qty) AS n FROM order_items i JOIN orders o ON o.id = i.order_id WHERE i.size IS NOT NULL AND o.created_at >= UTC_TIMESTAMP() - INTERVAL ${days} DAY AND o.status <> 'cancelled' GROUP BY i.size`
    ),
    q<RowDataPacket[]>(`SELECT promo_code AS code, COUNT(*) AS n, SUM(discount) AS discount FROM orders WHERE ${range} AND promo_code IS NOT NULL GROUP BY promo_code ORDER BY n DESC`),
    q<RowDataPacket[]>(`SELECT COUNT(*) AS n FROM orders WHERE status = 'new'`),
  ]);

  const num = (v: unknown) => Number(v) || 0;
  return Response.json({
    days,
    kpi: {
      orders: num(now.orders),
      revenue: num(now.revenue),
      avg: num(now.orders) ? Math.round(num(now.revenue) / num(now.orders)) : 0,
      discounts: num(now.discounts),
      prevOrders: num(before.orders),
      prevRevenue: num(before.revenue),
      pending: num(pending[0]?.n),
    },
    top: top.map((r) => ({ category: r.category_id, slug: r.product_slug, label: r.label, qty: num(r.qty), revenue: num(r.revenue) })),
    byHour: byHour.map((r) => ({ h: num(r.h), n: num(r.n) })),
    byDay: byDay.map((r) => ({ d: r.d instanceof Date ? r.d.toISOString().slice(0, 10) : String(r.d), n: num(r.n), revenue: num(r.revenue) })),
    byMode: byMode.map((r) => ({ mode: r.mode, n: num(r.n) })),
    bySize: bySize.map((r) => ({ size: r.size, n: num(r.n) })),
    promos: promos.map((r) => ({ code: r.code, n: num(r.n), discount: num(r.discount) })),
  });
}
