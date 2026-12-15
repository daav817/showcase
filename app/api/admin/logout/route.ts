import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/server/auth.ts";
import { json, sameOrigin } from "@/lib/server/http.ts";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ error: "Forbidden" }, 403);
  const res = json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
