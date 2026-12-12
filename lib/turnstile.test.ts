import assert from "node:assert/strict";
import test from "node:test";
import { checkTurnstile, verifyTurnstile } from "./turnstile.ts";

test("bot check is off without a secret", async () => {
  delete process.env.TURNSTILE_SECRET_KEY;
  assert.equal(await verifyTurnstile("", null), "off");
  assert.equal(await checkTurnstile(undefined, null), null);
});

test("missing token fails: lead forms tag it, the newsletter form refuses it", async () => {
  process.env.TURNSTILE_SECRET_KEY = "test-secret";
  assert.equal(await verifyTurnstile(undefined, "1.2.3.4"), "failed");
  const refused = await checkTurnstile("", "1.2.3.4");
  assert.equal(refused?.status, 400);
  delete process.env.TURNSTILE_SECRET_KEY;
});
