// Admin sign-in for /admin. One account, set by ADMIN_USERNAME and ADMIN_PASSWORD_HASH
// ("salt:hash", scrypt, made with scripts/set-admin-password.mjs). Sessions are HMAC-signed
// tokens in an httpOnly cookie, signed with ADMIN_SESSION_SECRET (32+ characters).
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "showcase_admin";
export const SESSION_MAX_AGE_S = 8 * 60 * 60;
const KEY_LENGTH = 64;

const b64url = (buf: Buffer) => buf.toString("base64url");

function secret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
}

export function adminConfigured(): boolean {
  return Boolean(secret() && process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD_HASH);
}

function sign(payload: string, key: string): string {
  return b64url(createHmac("sha256", key).update(payload).digest());
}

export function createSessionToken(now = Date.now()): string {
  const key = secret();
  if (!key) throw new Error("ADMIN_SESSION_SECRET is not set (32+ characters).");
  const payload = b64url(Buffer.from(JSON.stringify({ exp: now + SESSION_MAX_AGE_S * 1000, n: b64url(randomBytes(8)) })));
  return `${payload}.${sign(payload, key)}`;
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): boolean {
  const key = secret();
  if (!key || !token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload, key));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof exp === "number" && exp > now;
  } catch {
    return false;
  }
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

/** Checks a sign-in. Always runs scrypt, so a wrong username takes as long as a wrong password. */
export function checkCredentials(username: unknown, password: unknown): boolean {
  const wantUser = process.env.ADMIN_USERNAME ?? "";
  const stored = process.env.ADMIN_PASSWORD_HASH ?? "";
  if (typeof username !== "string" || typeof password !== "string" || !wantUser || !stored) return false;
  if (password.length > 512) return false;
  const userOk = username.length === wantUser.length && timingSafeEqual(Buffer.from(username), Buffer.from(wantUser));
  const passOk = verifyPassword(password, stored);
  return userOk && passOk;
}
