import { test } from "node:test";
import assert from "node:assert/strict";
import { SESSION_MAX_AGE_S, adminConfigured, checkCredentials, createSessionToken, credentialVersion, hashPassword, readSessionToken, verifyPassword, verifySessionToken } from "../lib/server/auth.ts";

process.env.ADMIN_SESSION_SECRET = "test-secret-that-is-at-least-32-characters-long";
process.env.ADMIN_USERNAME = "admin";
process.env.ADMIN_PASSWORD_HASH = hashPassword("correct horse battery staple");

test("a fresh session token verifies", () => {
  assert.ok(verifySessionToken(createSessionToken()));
});

test("an expired token is refused", () => {
  const t = createSessionToken(Date.now() - SESSION_MAX_AGE_S * 1000 - 1);
  assert.equal(verifySessionToken(t), false);
});

test("a tampered token is refused", () => {
  const [payload, sig] = createSessionToken().split(".");
  const forged = Buffer.from(JSON.stringify({ exp: Date.now() + 9e12 })).toString("base64url");
  assert.equal(verifySessionToken(`${forged}.${sig}`), false);
  assert.equal(verifySessionToken(`${payload}.${sig.slice(0, -2)}xx`), false);
  assert.equal(verifySessionToken("garbage"), false);
  assert.equal(verifySessionToken(undefined), false);
});

test("a token signed with another secret is refused", () => {
  const t = createSessionToken();
  process.env.ADMIN_SESSION_SECRET = "a-different-secret-that-is-also-32-chars-long";
  assert.equal(verifySessionToken(t), false);
  process.env.ADMIN_SESSION_SECRET = "test-secret-that-is-at-least-32-characters-long";
});

test("a short session secret disables sign-in", () => {
  const keep = process.env.ADMIN_SESSION_SECRET;
  process.env.ADMIN_SESSION_SECRET = "too-short";
  assert.equal(adminConfigured(), false);
  assert.throws(() => createSessionToken());
  process.env.ADMIN_SESSION_SECRET = keep;
  assert.equal(adminConfigured(), true);
});

test("password hashes are salted and verify", () => {
  const a = hashPassword("pw"), b = hashPassword("pw");
  assert.notEqual(a, b);
  assert.ok(verifyPassword("pw", a));
  assert.ok(!verifyPassword("PW", a));
  assert.ok(!verifyPassword("pw", "not-a-hash"));
});

test("credentials need both the right username and password", () => {
  assert.ok(checkCredentials("admin", "correct horse battery staple"));
  assert.ok(!checkCredentials("admin", "wrong"));
  assert.ok(!checkCredentials("Admin", "correct horse battery staple"));
  assert.ok(!checkCredentials(undefined, "correct horse battery staple"));
  assert.ok(!checkCredentials("admin", "x".repeat(10_000)));
});

test("a session remembers which password it was issued for", () => {
  const a = { username: "admin", passwordHash: hashPassword("first password!") };
  const b = { username: "admin", passwordHash: hashPassword("second password!") };
  assert.notEqual(credentialVersion(a), credentialVersion(b));
  assert.notEqual(credentialVersion(a), credentialVersion({ ...a, username: "other" }));
  const t = createSessionToken(Date.now(), credentialVersion(a));
  assert.equal(readSessionToken(t)?.version, credentialVersion(a));
});

test("credentials can be checked against a stored account", () => {
  const stored = { username: "david", passwordHash: hashPassword("a new long password") };
  assert.ok(checkCredentials("david", "a new long password", stored));
  assert.ok(!checkCredentials("admin", "correct horse battery staple", stored));
  assert.ok(!checkCredentials("david", "a new long password", null));
});
