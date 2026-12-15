import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, credentialVersion, readSessionToken, verifySessionToken } from "./auth.ts";
import { currentCredentials } from "./credentials.ts";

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

/** Fast check for proxy.ts: a genuine, unexpired session cookie. */
export function isAdmin(req: NextRequest): boolean {
  return verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
}

/** Full check: the session was also issued for the current password (a change signs others out). */
export async function isCurrentAdmin(req: NextRequest): Promise<boolean> {
  const session = readSessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) return false;
  const account = await currentCredentials();
  return Boolean(account && session.version === credentialVersion(account));
}

/** Checked in every admin route, not only in proxy.ts, so a matcher change can't open one up. */
export async function adminGuard(req: NextRequest, { write = false } = {}): Promise<NextResponse | null> {
  if (!(await isCurrentAdmin(req))) return json({ error: "Unauthorized" }, 401);
  if (write && !sameOrigin(req)) return json({ error: "Forbidden" }, 403);
  return null;
}
