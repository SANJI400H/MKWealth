import assert from "node:assert/strict";
import { test } from "node:test";
import { looksLikeTestEmail, normalizeEmail } from "./newsletter.ts";
import { normalizePhone, parseLead } from "./leads.ts";

test("normalizeEmail lowercases and rejects junk", () => {
  assert.equal(normalizeEmail("  Omer@Gmail.COM "), "omer@gmail.com");
  assert.equal(normalizeEmail("not-an-email"), null);
  assert.equal(normalizeEmail("<x>@y.co"), null);
  assert.equal(normalizeEmail(42), null);
});

test("looksLikeTestEmail flags test traffic only", () => {
  assert.equal(looksLikeTestEmail("verify4-1@example.com"), true);
  assert.equal(looksLikeTestEmail("ops@site.invalid"), true);
  assert.equal(looksLikeTestEmail("real@gmail.com", "Test User"), true);
  assert.equal(looksLikeTestEmail("real@gmail.com", "Omer"), false);
  assert.equal(looksLikeTestEmail("tester@gmail.com", "Testa Rossa"), false);
});

test("phone numbers need a country code", () => {
  assert.equal(normalizePhone("00971 50 123 4567"), "+971501234567");
  assert.equal(normalizePhone("+971 (50) 123-4567"), "+971501234567");
  const base = { name: "Omer Malik", email: "omer@gmail.com", source: "guide" };
  assert.equal(parseLead({ ...base, phone: "566593539" }).ok, false);
  assert.equal(parseLead({ ...base, phone: "+971566593539" }).ok, true);
  // Calculator leads may leave the phone empty, but a typed number must still be valid.
  assert.equal(parseLead({ ...base, source: "calculator", phone: "" }).ok, true);
  assert.equal(parseLead({ ...base, source: "calculator", phone: "0501234567" }).ok, false);
});

test("market report opt-in is only true when ticked", () => {
  const base = { name: "Omer Malik", email: "omer@gmail.com", phone: "+971501234567", source: "guide" };
  const on = parseLead({ ...base, marketingOptIn: true });
  const off = parseLead({ ...base, marketingOptIn: "yes please" });
  assert.ok(on.ok && on.payload.marketingOptIn === true);
  assert.ok(off.ok && off.payload.marketingOptIn === false);
});
