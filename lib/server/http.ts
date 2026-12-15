import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "./auth.ts";

const NO_STORE = { "Cache-Control": "no-store" };

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });

/** The visitor's address: Cloudflare's header first, then the proxy chain. */
export function clientIp(req: NextRequest): string {
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

/** Rejects cross-site posts: the browser's Origin must be this site. */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function isAdmin(req: NextRequest): boolean {
  return verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
}

/** Checked in every admin route, not only in proxy.ts, so a matcher change can't open one up. */
export function adminGuard(req: NextRequest, { write = false } = {}): NextResponse | null {
  if (!isAdmin(req)) return json({ error: "Unauthorized" }, 401);
  if (write && !sameOrigin(req)) return json({ error: "Forbidden" }, 403);
  return null;
}
