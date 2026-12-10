import { NextResponse } from "next/server";
import { marketingConsentFromCookieHeader } from "@/lib/consent";
import { submitLead } from "@/lib/leads";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { LEAD_NOT_DELIVERED_ERROR, leadWasDelivered } from "@/lib/leads-delivery";
import { createSessionActionToken } from "@/lib/session-access";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

/**
 * Strategy session intake.
 * Saves lead as pending_manual and emails Morgan Approve / Reject links.
 * Morgan books Google Calendar + Meet after approval (no visitor self-booking).
 */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.lead);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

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
      typeof input.notes === "string" && input.notes.trim()
        ? `${input.notes} | session_status=pending_manual`
        : "session_status=pending_manual",
  }, { marketingConsent: marketingConsentFromCookieHeader(request.headers.get("cookie")) });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  // Link to the canonical site (never the request Host) with a token for this one lead.
  const token = email ? await createSessionActionToken({ leadId: result.leadId, email }) : null;
  const reviewUrl = token ? absoluteUrl(`/api/session/grant?t=${encodeURIComponent(token)}`) : "";

  const apiKey = process.env.RESEND_API_KEY;
  const notify = process.env.LEAD_NOTIFY_EMAIL;
  const from = process.env.LEAD_FROM_EMAIL ?? "Morgan Kaiser <onboarding@resend.dev>";
  let approveEmailed = false;

  if (apiKey && notify && reviewUrl) {
    try {
      const sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [notify],
          subject: `Strategy session pending: ${email || result.payload.email}`,
          text: [
            "A prospect requested a 30-minute strategy session and awaits your approval.",
            "",
            `Name: ${result.payload.name}`,
            `Phone: ${result.payload.phone}`,
            `Email: ${result.payload.email}`,
            `Owns property: ${result.payload.existingUaeProperty || "—"}`,
            `Capital: ${result.payload.budgetRange || "—"}`,
            `Notes: ${result.payload.notes}`,
            "",
            "Review (opens the site, where you approve or reject; on approve, paste the Meet link to email the client):",
            reviewUrl,
            "",
            "The link works for this lead only and expires in 14 days.",
            "",
            "After Approve: create a Google Calendar event with Meet for their email,",
            "paste the Meet link on the approval page, and the client is emailed that link.",
            `Booking schedule: ${siteConfig.bookingUrl}`,
          ].join("\n"),
        }),
      });
      approveEmailed = sent.ok;
      if (!sent.ok) {
        console.error("[lead] resend send failed", sent.status, await sent.text().catch(() => ""));
      }
    } catch (error) {
      console.error("[lead] resend send failed", error);
    }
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
      "Details received. Morgan will review your request and send a calendar invite with Google Meet if approved.",
  });
}
