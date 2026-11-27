import { guard } from "@/server/auth";
import { exec } from "@/server/db";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  if (typeof b.id !== "string") return Response.json({ error: "bad_request" }, { status: 400 });
  if ("active" in b) await exec("UPDATE categories SET active = ? WHERE id = ?", [b.active ? 1 : 0, b.id]);
  if ("sort" in b) await exec("UPDATE categories SET sort = ? WHERE id = ?", [Math.round(Number(b.sort) || 0), b.id]);
  return Response.json({ ok: true });
}
