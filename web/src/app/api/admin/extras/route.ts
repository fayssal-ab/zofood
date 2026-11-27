import { guard } from "@/server/auth";
import { exec } from "@/server/db";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  if (typeof b.id !== "string") return Response.json({ error: "bad_request" }, { status: 400 });
  if ("available" in b) await exec("UPDATE extras SET available = ? WHERE id = ?", [b.available ? 1 : 0, b.id]);
  if ("price" in b) await exec("UPDATE extras SET price = ? WHERE id = ?", [Math.max(0, Math.round(Number(b.price) || 0)), b.id]);
  return Response.json({ ok: true });
}
