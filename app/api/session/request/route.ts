import { NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { readJsonBody, readFormBody } from "@/lib/http";
import { marketingConsentFromCookieHeader } from "@/lib/consent";
import { submitLead } from "@/lib/leads";
import { RATE_LIMITS, clientIp, rateLimited } from "@/lib/rate-limit";
import { LEAD_NOT_DELIVERED_ERROR, leadWasDelivered } from "@/lib/leads-delivery";

/**
 * Strategy session intake.
 * Saves the lead and alerts Morgan before the visitor sees the calendar, so nobody is lost if they
 * stop there. The visitor then books a time directly: there is no approval step.
 */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.lead);
  if (limited) return limited;

  const read = await readJsonBody(request);
  if (!read.ok) return read.response;
  const body: unknown = read.body;
  // Never turn a real enquiry away: a failed bot check only tags the lead.
  const unverified =
    (await verifyTurnstile((body as Record<string, unknown>).turnstileToken, clientIp(request.headers))) === "failed";

  const input = (body ?? {}) as Record<string, unknown>;

  const result = await submitLead({
    ...input,
    source: "strategy-session",
    intent:
      typeof input.intent === "string" && input.intent.trim()
        ? input.intent
        : "30-minute-strategy-session",
    leadScoreHint: "tier_1",
    // Visitors can't set internal status tags through the notes field.
    notes: typeof input.notes === "string" ? input.notes.replace(/\b\w+_status=\S+/gi, "").trim() : "",
  }, { marketingConsent: marketingConsentFromCookieHeader(request.headers.get("cookie")),
    unverified });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  if (!leadWasDelivered(result.saved, result.emailed)) {
    return NextResponse.json({ error: LEAD_NOT_DELIVERED_ERROR }, { status: 503 });
  }

  return NextResponse.json({
    ok: true,
    emailed: result.emailed,
    saved: result.saved,
    leadId: result.leadId,
  });
}
