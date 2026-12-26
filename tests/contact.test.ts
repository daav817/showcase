import { test } from "node:test";
import assert from "node:assert/strict";
import { LIMITS, MIN_FILL_MS, TOPICS, escapeHtml, isStatus, validateContact } from "../lib/contact.ts";

const now = 1_800_000_000_000;
const good = { name: "Sam Rivera", company: "Example Co", phone: "(555) 010-1234", email: "sam@example.com", message: "Hello there", website: "", startedAt: now - 10_000 };

test("accepts a normal message and trims it", () => {
  const r = validateContact({ ...good, name: "  Sam Rivera  " }, now);
  assert.equal(r.ok, true);
  if (r.ok === true) assert.equal(r.value.name, "Sam Rivera");
});

test("optional fields become null", () => {
  const r = validateContact({ ...good, company: "  ", phone: undefined }, now);
  assert.ok(r.ok === true && r.value.company === null && r.value.phone === null);
});

test("keeps a known topic and drops anything else", () => {
  for (const topic of Object.keys(TOPICS)) {
    const r = validateContact({ ...good, topic }, now);
    assert.ok(r.ok === true && r.value.topic === topic);
  }
  for (const topic of [undefined, "", "toString", "<b>", 3]) {
    const r = validateContact({ ...good, topic }, now);
    assert.ok(r.ok === true && r.value.topic === null);
  }
});

test("requires name, email and message", () => {
  for (const k of ["name", "email", "message"]) assert.equal(validateContact({ ...good, [k]: "" }, now).ok, false);
});

test("rejects a bad email or phone", () => {
  assert.equal(validateContact({ ...good, email: "not-an-email" }, now).ok, false);
  assert.equal(validateContact({ ...good, email: "a@b.c<script>" }, now).ok, false);
  assert.equal(validateContact({ ...good, phone: "call me maybe" }, now).ok, false);
});

test("enforces length limits", () => {
  assert.equal(validateContact({ ...good, name: "x".repeat(LIMITS.name + 1) }, now).ok, false);
  assert.equal(validateContact({ ...good, message: "x".repeat(LIMITS.message + 1) }, now).ok, false);
  assert.equal(validateContact({ ...good, message: "x".repeat(LIMITS.message) }, now).ok, true);
});

test("flags bots: honeypot filled, sent too fast, or no timestamp", () => {
  assert.equal(validateContact({ ...good, website: "http://spam.example" }, now).ok, "spam");
  assert.equal(validateContact({ ...good, startedAt: now - MIN_FILL_MS + 1 }, now).ok, "spam");
  assert.equal(validateContact({ ...good, startedAt: undefined }, now).ok, "spam");
});

test("strips control characters", () => {
  const r = validateContact({ ...good, message: "line1\nline2\u0000\u0007" }, now);
  assert.ok(r.ok === true && r.value.message === "line1\nline2");
});

test("rejects non-objects", () => {
  assert.equal(validateContact(null, now).ok, false);
  assert.equal(validateContact("hi", now).ok, false);
});

test("escapeHtml neutralizes markup", () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
});

test("isStatus only allows known statuses", () => {
  assert.ok(isStatus("replied"));
  assert.ok(!isStatus("deleted"));
  assert.ok(!isStatus(1));
});
