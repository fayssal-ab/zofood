import { guard } from "@/server/auth";
import { getSettings, setSetting } from "@/server/repo";
import { DAYS, storeStatus, type WeekHours } from "@/lib/hours";

export const dynamic = "force-dynamic";
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  const s = await getSettings();
  return Response.json({ ...s, status: storeStatus(s.hours, s.open_mode) });
}

export async function PUT(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  if (b.hours) {
    const h = b.hours as WeekHours;
    const ok = DAYS.every((d) => h[d] && typeof h[d].closed === "boolean" && TIME.test(h[d].open) && TIME.test(h[d].close));
    if (!ok) return Response.json({ error: "bad_hours" }, { status: 400 });
    await setSetting("hours", Object.fromEntries(DAYS.map((d) => [d, { closed: h[d].closed, open: h[d].open, close: h[d].close }])) as WeekHours);
  }
  if (b.open_mode && ["auto", "open", "closed"].includes(b.open_mode)) await setSetting("open_mode", b.open_mode);
  if ("delivery_fee" in b) await setSetting("delivery_fee", Math.max(0, Math.round(Number(b.delivery_fee) || 0)));
  if ("closed_message" in b) await setSetting("closed_message", String(b.closed_message ?? "").slice(0, 200));
  const s = await getSettings();
  return Response.json({ ...s, status: storeStatus(s.hours, s.open_mode) });
}
