import { NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { readJsonBody, readFormBody } from "@/lib/http";
import { marketingConsentFromCookieHeader } from "@/lib/consent";
import { submitLead } from "@/lib/leads";
import { RATE_LIMITS, clientIp, rateLimited } from "@/lib/rate-limit";
import { LEAD_NOT_DELIVERED_ERROR, leadWasDelivered } from "@/lib/leads-delivery";
import { createSessionActionToken } from "@/lib/session-access";
import { absoluteUrl, siteConfig } from "@/lib/site-config";
import { sendEmail } from "@/lib/email";

/**
 * Strategy session intake.
 * Saves lead as pending_manual and emails Morgan Approve / Reject links.
 * Morgan books Google Calendar + Meet after approval (no visitor self-booking).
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
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";

  const result = await submitLead({
    ...input,
    source: "strategy-session",
    intent:
      typeof input.intent === "string" && input.intent.trim()
        ? input.intent
        : "30-minute-strategy-session",
    leadScoreHint: "tier_1",
    notes:
      typeof input.notes === "string" && input.notes.replace(/\b\w+_status=\S+/gi, "").trim()
        ? `${input.notes.replace(/\b\w+_status=\S+/gi, "").trim()} | session_status=pending_manual`
        : "session_status=pending_manual",
  }, { marketingConsent: marketingConsentFromCookieHeader(request.headers.get("cookie")),
    unverified });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  // Link to the canonical site (never the request Host) with a token for this one lead.
  const token = email ? await createSessionActionToken({ leadId: result.leadId, email }) : null;
  const reviewUrl = token ? absoluteUrl(`/api/session/grant?t=${encodeURIComponent(token)}`) : "";

  const notify = process.env.LEAD_NOTIFY_EMAIL?.trim() ?? "";
  let approveEmailed = false;

  if (notify && reviewUrl) {
    approveEmailed = await sendEmail({
      to: notify,
      subject: `${unverified ? "[UNVERIFIED] " : ""}Strategy session request: ${result.payload.name} (${result.payload.budgetRange || "capital not stated"})`,
      text: [
        "A prospect requested a free 30-minute strategy session.",
        "",
        `Name: ${result.payload.name}`,
        `Phone: ${result.payload.phone}`,
        `Email: ${result.payload.email}`,
        `Owns property: ${result.payload.existingUaeProperty || "—"}`,
        `Capital: ${result.payload.budgetRange || "—"}`,
        `Market report opt-in: ${result.payload.marketingOptIn ? "yes" : "no"}`,
        "",
        "They were shown your booking calendar straight away and may already have picked a time.",
        "",
        "Review (approve or decline; on approve, paste the Meet link to email the client):",
        reviewUrl,
        "",
        "The link works for this lead only and expires in 14 days.",
        `Booking schedule: ${siteConfig.bookingUrl}`,
      ].join("\n"),
    });
  }

  const emailed = result.emailed || approveEmailed;
  if (!leadWasDelivered(result.saved, emailed)) {
    return NextResponse.json({ error: LEAD_NOT_DELIVERED_ERROR }, { status: 503 });
  }

  return NextResponse.json({
    ok: true,
    status: "pending",
    emailed,
    saved: result.saved,
    leadId: result.leadId,
    message:
      "Details received. Pick a time below, and Morgan will confirm with a Google Meet link.",
  });
}
