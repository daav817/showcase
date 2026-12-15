import type { NextRequest } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_S, adminConfigured, checkCredentials, createSessionToken } from "@/lib/server/auth.ts";
import { clientIp, json, sameOrigin } from "@/lib/server/http.ts";
import { RateLimiter } from "@/lib/server/rate-limit.ts";

export const dynamic = "force-dynamic";

const attempts = new RateLimiter(5, 15 * 60_000); // 5 tries per address per 15 minutes
const overall = new RateLimiter(30, 15 * 60_000); // and 30 in total, against spread-out guessing

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ error: "Forbidden" }, 403);
  if (!adminConfigured()) return json({ error: "Admin sign-in is not configured." }, 503);
  const ip = clientIp(req);
  if (!attempts.take(ip) || !overall.take("all")) return json({ error: "Too many attempts. Try again in 15 minutes." }, 429);

  const body = await req.json().catch(() => null);
  if (!checkCredentials(body?.username, body?.password)) {
    console.warn(`Admin sign-in failed from ${ip}`);
    return json({ error: "Wrong username or password." }, 401);
  }
  attempts.reset(ip);
  const res = json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  });
  return res;
}
