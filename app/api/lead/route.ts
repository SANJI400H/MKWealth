import { NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { readJsonBody, readFormBody } from "@/lib/http";
import { marketingConsentFromCookieHeader } from "@/lib/consent";
import { submitLead } from "@/lib/leads";
import { RATE_LIMITS, clientIp, rateLimited } from "@/lib/rate-limit";
import { LEAD_NOT_DELIVERED_ERROR, leadWasDelivered } from "@/lib/leads-delivery";
import {
  cookieShouldBeSecure,
  createToolsAccessToken,
  shouldUnlockToolsForLeadSource,
  TOOLS_ACCESS_COOKIE,
  toolsAccessCookieOptions,
} from "@/lib/tools-access";

export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.lead);
  if (limited) return limited;

  const read = await readJsonBody(request);
  if (!read.ok) return read.response;
  const body: unknown = read.body;
  // Never turn a real enquiry away: a failed bot check only tags the lead.
  const unverified =
    (await verifyTurnstile((body as Record<string, unknown>).turnstileToken, clientIp(request.headers))) === "failed";

  const input = { ...((body ?? {}) as Record<string, unknown>) };
  // Visitors can't promote their own lead: only the hints the site's own forms use are kept,
  // and status markers in notes are reserved for the server.
  const source = typeof input.source === "string" ? input.source : "";
  const hint = typeof input.leadScoreHint === "string" ? input.leadScoreHint : "";
  const highAllowed = source === "analyse" || source === "desk-request";
  input.leadScoreHint =
    hint === "tier_3" || hint === "base" || hint === "tier_2" || (hint === "high" && highAllowed) ? hint : "";
  if (typeof input.notes === "string") {
    input.notes = input.notes.replace(/\b\w+_status=\S+/gi, "").trim();
  }

  const result = await submitLead(input, {
    marketingConsent: marketingConsentFromCookieHeader(request.headers.get("cookie")),
    unverified,
  });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  if (!leadWasDelivered(result.saved, result.emailed)) {
    return NextResponse.json({ error: LEAD_NOT_DELIVERED_ERROR }, { status: 503 });
  }

  const response = NextResponse.json({
    ok: true,
    emailed: result.emailed,
    saved: result.saved,
    leadId: result.leadId,
  });

  if (result.saved && shouldUnlockToolsForLeadSource(result.payload.source)) {
    const token = await createToolsAccessToken();
    if (token) {
      response.cookies.set(
        TOOLS_ACCESS_COOKIE,
        token,
        toolsAccessCookieOptions(cookieShouldBeSecure(request.url)),
      );
    }
  }

  return response;
}
