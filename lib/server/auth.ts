// Admin sign-in for /admin. One account. The deploy secret sets it (ADMIN_USERNAME and
// ADMIN_PASSWORD_HASH, "salt:hash" scrypt, made with scripts/set-admin-password.mjs); a change
// made in Admin -> Settings is stored in the database and wins (see lib/server/credentials.ts).
// Sessions are HMAC-signed tokens in an httpOnly cookie, signed with ADMIN_SESSION_SECRET
// (32+ characters). Each token carries the version of the credentials it was issued for, so
// changing the password signs out every other session.
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "showcase_admin";
export const SESSION_MAX_AGE_S = 8 * 60 * 60;
const KEY_LENGTH = 64;

const b64url = (buf: Buffer) => buf.toString("base64url");

function secret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
}

export type Credentials = { username: string; passwordHash: string };

/** The account from the deploy secret, or null if it isn't set. */
export function envCredentials(): Credentials | null {
  const username = process.env.ADMIN_USERNAME ?? "";
  const passwordHash = process.env.ADMIN_PASSWORD_HASH ?? "";
  return username && passwordHash ? { username, passwordHash } : null;
}

export function adminConfigured(): boolean {
  return Boolean(secret() && envCredentials());
}

/** A short fingerprint of an account; it changes whenever the username or password does. */
export function credentialVersion(c: Credentials): string {
  return createHash("sha256").update(`${c.username}\n${c.passwordHash}`).digest("base64url").slice(0, 16);
}

function sign(payload: string, key: string): string {
  return b64url(createHmac("sha256", key).update(payload).digest());
}

export function createSessionToken(now = Date.now(), version = ""): string {
  const key = secret();
  if (!key) throw new Error("ADMIN_SESSION_SECRET is not set (32+ characters).");
  const payload = b64url(Buffer.from(JSON.stringify({ exp: now + SESSION_MAX_AGE_S * 1000, v: version, n: b64url(randomBytes(8)) })));
  return `${payload}.${sign(payload, key)}`;
}

/** The session's credential version if the token is genuine and unexpired, otherwise null. */
export function readSessionToken(token: string | undefined | null, now = Date.now()): { version: string } | null {
  const key = secret();
  if (!key || !token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload, key));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { exp, v } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof exp === "number" && exp > now ? { version: typeof v === "string" ? v : "" } : null;
  } catch {
    return null;
  }
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): boolean {
  return readSessionToken(token, now) !== null;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, KEY_LENGTH).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const want = Buffer.from(hash, "hex");
  const got = scryptSync(password, salt, KEY_LENGTH);
  return want.length === got.length && timingSafeEqual(want, got);
}

export const USERNAME_RE = /^[A-Za-z0-9._@-]{3,64}$/;
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 512;

/** Checks a sign-in. Always runs scrypt, so a wrong username takes as long as a wrong password. */
export function checkCredentials(username: unknown, password: unknown, account: Credentials | null = envCredentials()): boolean {
  const wantUser = account?.username ?? "";
  const stored = account?.passwordHash ?? "";
  if (typeof username !== "string" || typeof password !== "string" || !wantUser || !stored) return false;
  if (password.length > PASSWORD_MAX) return false;
  const userOk = username.length === wantUser.length && timingSafeEqual(Buffer.from(username), Buffer.from(wantUser));
  const passOk = verifyPassword(password, stored);
  return userOk && passOk;
}
