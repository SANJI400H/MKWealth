import assert from "node:assert/strict";
import test from "node:test";
import { calendlyEmbedUrl, calendlyEvent, isCalendlyUrl } from "./booking.ts";
import { deriveStatus, parseLead } from "./leads.ts";

test("only real https Calendly links count as Calendly", () => {
  assert.equal(isCalendlyUrl("https://calendly.com/someone/30min"), true);
  assert.equal(isCalendlyUrl("http://calendly.com/someone/30min"), false);
  assert.equal(isCalendlyUrl("https://calendly.com.evil.example/x"), false);
  assert.equal(isCalendlyUrl("https://calendar.google.com/appointments/schedules/abc"), false);
  assert.equal(isCalendlyUrl(""), false);
});

test("the embed link keeps existing settings", () => {
  const url = new URL(calendlyEmbedUrl("https://calendly.com/someone/30min?month=2027-01"));
  assert.equal(url.searchParams.get("month"), "2027-01");
  assert.equal(url.searchParams.get("hide_event_type_details"), "1");
});

test("messages are only trusted when Calendly itself sent them", () => {
  const booked = { event: "calendly.event_scheduled" };
  assert.equal(calendlyEvent("https://calendly.com", booked), "calendly.event_scheduled");
  assert.equal(calendlyEvent("https://evil.example", booked), "");
  assert.equal(calendlyEvent("https://calendly.com", { event: "other" }), "");
  assert.equal(calendlyEvent("https://calendly.com", null), "");
});

test("a short-form session lead is accepted and does not wait for approval", () => {
  const lead = parseLead({
    name: "Test Person",
    email: "person@example.com",
    phone: "+971501234567",
    source: "strategy-session",
    budgetRange: "AED 1M to 2M",
    leadScoreHint: "tier_1",
  });
  assert.ok(lead.ok);
  assert.equal(deriveStatus(lead.payload), "qualified");
});
