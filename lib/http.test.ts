import assert from "node:assert/strict";
import test from "node:test";
import { readJsonBody } from "./http.ts";
import { limitKey } from "./rate-limit.ts";
import { parseLead } from "./leads.ts";

function chunked(text: string): Request {
  const bytes = new TextEncoder().encode(text);
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (let i = 0; i < bytes.length; i += 1024) controller.enqueue(bytes.slice(i, i + 1024));
      controller.close();
    },
  });
  // No Content-Length: the cap has to hold while streaming.
  return new Request("http://localhost/api/lead", { method: "POST", body, duplex: "half" } as RequestInit);
}

test("readJsonBody refuses a chunked body over the cap", async () => {
  const result = await readJsonBody(chunked(JSON.stringify({ name: "x".repeat(50_000) })));
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.response.status, 413);
});

test("readJsonBody accepts a small object and rejects arrays", async () => {
  const ok = await readJsonBody(chunked(JSON.stringify({ name: "Ann" })));
  assert.equal(ok.ok, true);
  const arr = await readJsonBody(chunked("[1,2]"));
  assert.equal(arr.ok, false);
});

test("limitKey groups an IPv6 /64 and leaves IPv4 alone", () => {
  assert.equal(limitKey("203.0.113.9"), "203.0.113.9");
  assert.equal(limitKey("2001:db8:1:2:aaaa::1"), limitKey("2001:db8:1:2:bbbb:cccc:dddd:eeee"));
  assert.equal(limitKey("2001:db8::1"), "2001:db8:0:0::/64");
  assert.notEqual(limitKey("2001:db8:1:2::1"), limitKey("2001:db8:1:3::1"));
});

test("parseLead caps lengths, strips control characters and unknown sources", () => {
  const parsed = parseLead({
    name: "Ann\r\nBcc: x@y.z " + "a".repeat(500),
    email: "ann@morgankaiser.com",
    phone: "+971501234567",
    source: "admin-override",
    intent: "i".repeat(1000),
    attribution: { blob: "z".repeat(10_000) },
  });
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.ok(parsed.payload.name.length <= 120);
  assert.ok(!/[\r\n]/.test(parsed.payload.name));
  assert.equal(parsed.payload.source, "contact");
  assert.ok(parsed.payload.intent.length <= 120);
  assert.equal(parsed.payload.attribution, "");
});
