import { NextResponse } from "next/server";
import { readJsonBody, readFormBody } from "@/lib/http";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { unsubscribe } from "@/lib/newsletter";
import { absoluteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Two callers:
 * - the button on /newsletter/unsubscribe (form post, token in the body), and
 * - mail apps' one-click unsubscribe (RFC 8058: POST, token in the query string).
 */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.unsubscribe);
  if (limited) return limited;

  const url = new URL(request.url);
  const queryToken = url.searchParams.get("token");
  const form = await readFormBody(request);
  const token = form?.get("token") ?? queryToken;
  const ok = await unsubscribe(token);

  if (queryToken && !form?.get("token")) {
    // One-click from a mail app: a plain status is all it reads.
    return new NextResponse(null, { status: ok ? 200 : 400 });
  }
  return NextResponse.redirect(absoluteUrl(`/newsletter/unsubscribe?status=${ok ? "done" : "invalid"}`), 303);
}
