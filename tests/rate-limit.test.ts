import { test } from "node:test";
import assert from "node:assert/strict";
import { RateLimiter } from "../lib/server/rate-limit.ts";

test("allows up to the limit, then blocks until the window ends", () => {
  const r = new RateLimiter(3, 1000);
  assert.deepEqual([1, 2, 3, 4].map(() => r.take("ip", 0)), [true, true, true, false]);
  assert.equal(r.take("ip", 999), false);
  assert.equal(r.take("ip", 1000), true);
});

test("keys are counted separately and reset clears one", () => {
  const r = new RateLimiter(1, 1000);
  assert.ok(r.take("a", 0));
  assert.ok(r.take("b", 0));
  assert.ok(!r.take("a", 0));
  r.reset("a");
  assert.ok(r.take("a", 0));
});
