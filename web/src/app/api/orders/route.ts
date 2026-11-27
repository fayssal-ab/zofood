import { createOrder, OrderError, type OrderInput } from "@/server/repo";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as OrderInput | null;
  if (!body) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    const order = await createOrder(body);
    return Response.json(order, { status: 201 });
  } catch (e) {
    if (e instanceof OrderError) return Response.json({ error: e.code, detail: e.message }, { status: 422 });
    console.error("order", e);
    return Response.json({ error: "server" }, { status: 500 });
  }
}
