import assert from "node:assert/strict";
import test from "node:test";
import { deriveStatus, parseLead } from "./leads.ts";

const session = { name: "Test Person", phone: "+971501234567", source: "strategy-session", leadScoreHint: "tier_1" };

test("a session lead needs only a name and phone, and does not wait for approval", () => {
  const lead = parseLead({ ...session, budgetRange: "AED 1M to 2M", marketingOptIn: true });
  assert.ok(lead.ok);
  assert.equal(lead.payload.email, "");
  assert.equal(lead.payload.marketingOptIn, false);
  assert.equal(deriveStatus(lead.payload), "qualified");
});

test("a session lead still refuses a broken email or a missing phone", () => {
  assert.equal(parseLead({ ...session, email: "not-an-email" }).ok, false);
  assert.equal(parseLead({ ...session, phone: "" }).ok, false);
});

test("every other form still requires an email", () => {
  assert.equal(parseLead({ ...session, source: "analyse" }).ok, false);
  assert.equal(parseLead({ ...session, source: "guide" }).ok, false);
});
