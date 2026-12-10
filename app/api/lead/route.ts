import { NextResponse } from "next/server";
import { marketingConsentFromCookieHeader } from "@/lib/consent";
import { submitLead } from "@/lib/leads";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const result = await submitLead((body ?? {}) as Record<string, unknown>, {
    marketingConsent: marketingConsentFromCookieHeader(request.headers.get("cookie")),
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
