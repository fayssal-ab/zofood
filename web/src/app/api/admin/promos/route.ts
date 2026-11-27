import type { RowDataPacket } from "mysql2/promise";
import { guard } from "@/server/auth";
import { exec, q } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  const rows = await q<RowDataPacket[]>("SELECT * FROM promo_codes ORDER BY created_at DESC");
  return Response.json(rows.map((r) => ({ ...r, active: !!r.active, ends_at: r.ends_at ? new Date(r.ends_at).toISOString() : null })));
}

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  const code = String(b.code ?? "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 32);
  const kind = b.kind === "fixed" ? "fixed" : "percent";
  const value = Math.round(Number(b.value) || 0);
  if (!code || value <= 0 || (kind === "percent" && value > 100)) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    await exec("INSERT INTO promo_codes (code, kind, value, min_total, max_uses, ends_at) VALUES (?,?,?,?,?,?)", [
      code,
      kind,
      value,
      Math.max(0, Math.round(Number(b.minTotal) || 0)),
      b.maxUses ? Math.max(1, Math.round(Number(b.maxUses))) : null,
      b.endsAt ? new Date(b.endsAt) : null,
    ]);
  } catch (e) {
    if ((e as { code?: string }).code === "ER_DUP_ENTRY") return Response.json({ error: "exists" }, { status: 409 });
    throw e;
  }
  return Response.json({ ok: true, code }, { status: 201 });
}

export async function PATCH(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  if (typeof b.code !== "string") return Response.json({ error: "bad_request" }, { status: 400 });
  await exec("UPDATE promo_codes SET active = ? WHERE code = ?", [b.active ? 1 : 0, b.code]);
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const code = new URL(req.url).searchParams.get("code");
  if (!code) return Response.json({ error: "bad_request" }, { status: 400 });
  await exec("DELETE FROM promo_codes WHERE code = ?", [code]);
  return Response.json({ ok: true });
}
