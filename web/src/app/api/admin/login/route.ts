import { checkPassword, loginAllowed, loginFailed, loginSucceeded, startSession } from "@/server/auth";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!loginAllowed(ip)) return Response.json({ error: "too_many" }, { status: 429 });
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (!checkPassword(String(password ?? ""))) {
    loginFailed(ip);
    return Response.json({ error: "wrong_password" }, { status: 401 });
  }
  loginSucceeded(ip);
  await startSession();
  return Response.json({ ok: true });
}
