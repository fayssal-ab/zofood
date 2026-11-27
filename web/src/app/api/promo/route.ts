import { checkPromo } from "@/server/repo";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const subtotal = Math.max(0, Math.floor(Number(body.subtotal) || 0));
  const r = await checkPromo(String(body.code ?? "").slice(0, 32), subtotal);
  return Response.json(r);
}
