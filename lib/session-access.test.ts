import assert from "node:assert/strict";
import test from "node:test";
import { createSessionActionToken, verifySessionActionToken } from "./session-access.ts";
import { escapeHtml } from "./signing.ts";
import { parseLead } from "./leads.ts";

process.env.SESSION_GRANT_SECRET = "x".repeat(48);
const LEAD = "0b7a1c3e-1111-4222-8333-944455556666";

test("a session token round-trips for its lead", async () => {
  const token = await createSessionActionToken({ leadId: LEAD, email: "A@Example.com" });
  assert.ok(token);
  assert.deepEqual(await verifySessionActionToken(token), { leadId: LEAD, email: "a@example.com" });
});

test("a session token never contains the secret", async () => {
  const token = await createSessionActionToken({ leadId: LEAD, email: "a@example.com" });
  assert.ok(!token!.includes(process.env.SESSION_GRANT_SECRET!));
});

test("tampered, expired and foreign-key tokens are refused", async () => {
  const token = (await createSessionActionToken({ leadId: LEAD, email: "a@example.com" }))!;
  const [body, sig] = token.split(".");
  const forged = Buffer.from(`${LEAD}|evil@example.com|9999999999`).toString("base64url");
  assert.equal(await verifySessionActionToken(`${forged}.${sig}`), null);
  assert.equal(await verifySessionActionToken(`${body}.${sig}x`), null);
  assert.equal(await verifySessionActionToken(token, Date.now() + 15 * 86400 * 1000), null);
  process.env.SESSION_GRANT_SECRET = "y".repeat(48);
  assert.equal(await verifySessionActionToken(token), null);
  process.env.SESSION_GRANT_SECRET = "x".repeat(48);
});

test("no token is minted without a long secret", async () => {
  process.env.SESSION_GRANT_SECRET = "short";
  assert.equal(await createSessionActionToken({ leadId: LEAD, email: "a@example.com" }), null);
  process.env.SESSION_GRANT_SECRET = "x".repeat(48);
});

test("escapeHtml neutralises markup", () => {
  assert.equal(escapeHtml(`<svg/onload="x">'&`), "&lt;svg/onload=&quot;x&quot;&gt;&#39;&amp;");
});

test("lead emails with markup are rejected", () => {
  const base = { name: "Test Lead", phone: "+971500000000", source: "contact" };
  assert.equal(parseLead({ ...base, email: "<svg/onload=alert(1)>@x.co" }).ok, false);
  assert.equal(parseLead({ ...base, email: "a\"b@x.co" }).ok, false);
  assert.equal(parseLead({ ...base, email: "first.last+tag@sub.example.co.uk" }).ok, true);
});
