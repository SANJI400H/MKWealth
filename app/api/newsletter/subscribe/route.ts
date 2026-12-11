import { NextResponse } from "next/server";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { startSubscription } from "@/lib/newsletter";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SOURCES = new Set(["footer", "market-report", "insight", "guide-complete", "resources", "popup"]);

/** Public subscribe form: starts the double opt-in for the monthly market report. */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.lead);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    body = ((await request.json()) ?? {}) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: real people never fill the hidden "company" field. Pretend it worked.
  if (typeof body.company === "string" && body.company.trim()) {
    return NextResponse.json({ ok: true, status: "pending" });
  }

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
