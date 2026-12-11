import { NextResponse } from "next/server";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { readJsonBody, readFormBody } from "@/lib/http";
import { guideLeadFromCookies } from "@/lib/guide-session";
import { parseWatchBody, recordGuideWatch } from "@/lib/guide-watch";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.watch);
  if (limited) return limited;
  const lead = await guideLeadFromCookies();
  if (!lead) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const read = await readJsonBody(request);
  if (!read.ok) return read.response;
  const body: unknown = read.body;

  const parsed = parseWatchBody(body);
  if (!parsed) return NextResponse.json({ error: "Invalid watch event." }, { status: 400 });

  await recordGuideWatch({
    leadId: lead.leadId,
    videoId: parsed.videoId,
    event: parsed.event,
    positionSec: parsed.positionSec,
    durationSec: parsed.durationSec,
    userAgent: request.headers.get("user-agent") ?? "",
  });

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
