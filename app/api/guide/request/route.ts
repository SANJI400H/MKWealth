import { NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { readJsonBody, readFormBody } from "@/lib/http";
import { marketingConsentFromCookieHeader } from "@/lib/consent";
import { submitLead } from "@/lib/leads";
import { RATE_LIMITS, clientIp, rateLimited } from "@/lib/rate-limit";
import {
  cookieShouldBeSecure,
  createGuideAccessToken,
  guideAccessCookieOptions,
  GUIDE_ACCESS_COOKIE,
} from "@/lib/guide-access";

/**
 * Investor Guide qualification.
 * Unlocks only after the lead row is saved. No cookie is issued if the details
 * could not be stored.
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
  const clientNotes = typeof input.notes === "string" ? input.notes : "";
  const cleanedNotes = clientNotes
    .replace(/\b\w+_status=\S+/gi, "")
    .replace(/\s+\|\s+/g, " | ")
    .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
    .trim();

  const result = await submitLead({
    ...input,
    source: "guide",
    intent: typeof input.intent === "string" ? input.intent : "Investor Guide qualification",
    leadScoreHint: "tier_2",
    notes: cleanedNotes ? `${cleanedNotes} | guide_status=auto_approved` : "guide_status=auto_approved",
  }, { marketingConsent: marketingConsentFromCookieHeader(request.headers.get("cookie")),
    unverified });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  if (!result.saved || !result.leadId) {
    return NextResponse.json(
      { error: "Your details could not be saved, so the guides stayed locked. Try again." },
      { status: 503 },
    );
  }

  const token = await createGuideAccessToken(result.leadId);
  if (!token) {
    return NextResponse.json(
      { error: "Guide access is not configured. Contact Morgan directly." },
      { status: 503 },
    );
  }

  const response = NextResponse.json({
    ok: true,
    status: "approved",
    emailed: result.emailed,
    saved: true,
    message: "Guide unlocked.",
  });
  response.cookies.set(GUIDE_ACCESS_COOKIE, token, guideAccessCookieOptions(cookieShouldBeSecure(request.url)));
  return response;
}
