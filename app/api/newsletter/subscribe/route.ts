import { NextResponse } from "next/server";
import { checkTurnstile } from "@/lib/turnstile";
import { readJsonBody, readFormBody } from "@/lib/http";
import { RATE_LIMITS, clientIp, rateLimited } from "@/lib/rate-limit";
import { startSubscription } from "@/lib/newsletter";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SOURCES = new Set(["footer", "market-report", "insight", "guide-complete", "resources", "popup"]);

/** Public subscribe form: starts the double opt-in for the monthly market report. */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.subscribe);
  if (limited) return limited;

  const read = await readJsonBody(request, 8 * 1024);
  if (!read.ok) return read.response;
  const body = read.body;

  // Honeypot: real people never fill the hidden "company" field. Pretend it worked.
  if (typeof body.company === "string" && body.company.trim()) {
    return NextResponse.json({ ok: true, status: "pending" });
  }

  const bot = await checkTurnstile(body.turnstileToken, clientIp(request.headers));
  if (bot) return bot;

  const source = typeof body.source === "string" && SOURCES.has(body.source) ? body.source : "footer";
  const result = await startSubscription({
    email: body.email,
    name: body.name,
    source,
    visitorId: typeof body.visitorId === "string" ? body.visitorId : null,
    attribution: body.attribution,
    country: request.headers.get("cf-ipcountry"),
    userAgent: request.headers.get("user-agent"),
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  // Same answer whether or not the address was already on the list.
  return NextResponse.json(
    { ok: true, status: "pending" },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
