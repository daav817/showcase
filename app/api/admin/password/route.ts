import type { NextRequest } from "next/server";
import { PASSWORD_MAX, PASSWORD_MIN, USERNAME_RE, checkCredentials, credentialVersion, envCredentials, hashPassword } from "@/lib/server/auth.ts";
import { currentCredentials } from "@/lib/server/credentials.ts";
import { saveStoredCredentials } from "@/lib/server/db.ts";
import { adminGuard, clientIp, json } from "@/lib/server/http.ts";
import { RateLimiter } from "@/lib/server/rate-limit.ts";
import { setSessionCookie } from "@/lib/server/session-cookie.ts";

export const dynamic = "force-dynamic";

const attempts = new RateLimiter(5, 15 * 60_000); // wrong "current password" guesses from a stolen session

/** Changes the admin username and password. Needs the current password; signs out other sessions. */
export async function PUT(req: NextRequest) {
  const denied = await adminGuard(req, { write: true });
  if (denied) return denied;
  const ip = clientIp(req);
  if (!attempts.take(ip)) return json({ error: "Too many attempts. Try again in 15 minutes." }, 429);

  const body = await req.json().catch(() => null);
  const account = await currentCredentials();
  const env = envCredentials();
  if (!account || !env) return json({ error: "Admin sign-in is not configured." }, 503);
  if (!checkCredentials(account.username, body?.currentPassword, account)) return json({ error: "Your current password is wrong." }, 400);

  const username = typeof body?.username === "string" && body.username.trim() ? body.username.trim() : account.username;
  const password = body?.newPassword;
  if (!USERNAME_RE.test(username)) return json({ error: "Use 3-64 letters, numbers or . _ @ - for the username." }, 400);
  if (typeof password !== "string" || password.length < PASSWORD_MIN || password.length > PASSWORD_MAX)
    return json({ error: `The new password must be ${PASSWORD_MIN} to ${PASSWORD_MAX} characters.` }, 400);
  if (checkCredentials(account.username, password, account)) return json({ error: "Choose a password you haven't used here." }, 400);

  const next = { username, passwordHash: hashPassword(password) };
  await saveStoredCredentials(next.username, next.passwordHash, credentialVersion(env));
  attempts.reset(ip);
  console.warn(`Admin credentials changed from ${ip}`);
  return setSessionCookie(json({ ok: true, username }), credentialVersion(next));
}

export async function GET(req: NextRequest) {
  const denied = await adminGuard(req);
  if (denied) return denied;
  return json({ username: (await currentCredentials())?.username ?? "" });
}
