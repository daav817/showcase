import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanRef, countryOf, deviceOf, isBot, parseVisit, referrerHost } from "../lib/visits.ts";

const HOST = "showcase.energiapower.llc";
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

test("a page view keeps the path without its query", () => {
  assert.deepEqual(parseVisit({ kind: "view", path: "/apps/sign?ref=x#top", referrer: "https://www.linkedin.com/feed/", ref: "Acme-2026" }, HOST), {
    kind: "view", path: "/apps/sign", target: null, referrer: "linkedin.com", ref: "acme-2026",
  });
});

test("admin and API paths are never counted", () => {
  for (const path of ["/admin", "/admin/login", "/api/visit", "/api"]) assert.equal(parseVisit({ path }, HOST), null);
  assert.ok(parseVisit({ path: "/administrators-guide" }, HOST));
});

test("bad input is refused", () => {
  assert.equal(parseVisit(null, HOST), null);
  assert.equal(parseVisit({ path: "apps" }, HOST), null);
  assert.equal(parseVisit({ kind: "hack", path: "/" }, HOST), null);
  assert.equal(parseVisit({ kind: "demo", path: "/apps/sign" }, HOST), null);
  assert.equal(parseVisit({ kind: "demo", path: "/apps/sign", target: "../x" }, HOST), null);
  assert.equal(parseVisit({ kind: "demo", path: "/apps/sign", target: "sign" }, HOST)?.target, "sign");
});

test("links within the site are not a source", () => {
  assert.equal(referrerHost("https://showcase.energiapower.llc/research", HOST), null);
  assert.equal(referrerHost("https://www.google.com/", HOST), "google.com");
  assert.equal(referrerHost("javascript:alert(1)", HOST), null);
  assert.equal(referrerHost("not a url", HOST), null);
});

test("link labels are limited to simple text", () => {
  assert.equal(cleanRef("  ACME_app "), "acme_app");
  assert.equal(cleanRef("<script>"), null);
  assert.equal(cleanRef("x".repeat(41)), null);
  assert.equal(cleanRef(7), null);
});

test("bots, devices and countries", () => {
  assert.equal(isBot(CHROME), false);
  assert.equal(isBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
  assert.equal(isBot("LinkedInBot/1.0 (compatible; Mozilla/5.0)"), true);
  assert.equal(isBot("Mozilla/5.0 HeadlessChrome/131.0 Safari/537.36 ......"), true);
  assert.equal(isBot(null), true);
  assert.equal(deviceOf(CHROME), "computer");
  assert.equal(deviceOf(IPHONE), "phone");
  assert.equal(deviceOf("Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X)"), "tablet");
  assert.equal(countryOf("us"), "US");
  assert.equal(countryOf("XX"), null);
  assert.equal(countryOf(null), null);
});
