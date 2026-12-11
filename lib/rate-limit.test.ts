import assert from "node:assert/strict";
import test from "node:test";
import { clientIp, hit, resetRateLimits } from "./rate-limit.ts";

const rule = { name: "t", limit: 3, windowMs: 1000 };

test("allows up to the limit, then asks to retry", () => {
  resetRateLimits();
  assert.equal(hit(rule, "1.1.1.1", 0), null);
  assert.equal(hit(rule, "1.1.1.1", 10), null);
  assert.equal(hit(rule, "1.1.1.1", 20), null);
  assert.equal(hit(rule, "1.1.1.1", 30), 1);
  assert.equal(hit(rule, "2.2.2.2", 30), null, "other IPs are not affected");
  assert.equal(hit(rule, "1.1.1.1", 1001), null, "a new window starts");
});

test("prefers the Cloudflare client IP header", () => {
  const h = new Headers({ "cf-connecting-ip": "9.9.9.9", "x-forwarded-for": "8.8.8.8, 7.7.7.7" });
  assert.equal(clientIp(h), "9.9.9.9");
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "8.8.8.8, 7.7.7.7" })), "8.8.8.8");
});
