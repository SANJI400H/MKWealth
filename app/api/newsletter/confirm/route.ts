import { NextResponse } from "next/server";
import { readJsonBody, readFormBody } from "@/lib/http";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { confirmSubscription } from "@/lib/newsletter";
import { absoluteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Confirm button on /newsletter/confirm posts here. Confirmation needs a POST so mail
 * scanners that open links in advance cannot subscribe anyone.
 */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.confirm);
  if (limited) return limited;

  const form = await readFormBody(request);
  const result = await confirmSubscription(form?.get("token"));
  const status = result === "invalid" ? "invalid" : result === "error" ? "error" : "confirmed";
  return NextResponse.redirect(absoluteUrl(`/newsletter/confirm?status=${status}`), 303);
}
