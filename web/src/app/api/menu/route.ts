import { getPublicMenu } from "@/server/repo";

export const dynamic = "force-dynamic";

/** Public menu + availability + open/closed status. Short CDN cache so admin changes show within seconds. */
export async function GET() {
  try {
    const menu = await getPublicMenu();
    return Response.json(menu, { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30" } });
  } catch (e) {
    console.error("menu", e);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
