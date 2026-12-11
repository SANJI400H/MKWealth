import { NextResponse, type NextRequest } from "next/server";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const MAX_PROPS_CHARS = 4_000;

type EventBody = {
  name?: unknown;
  visitor_id?: unknown;
  lead_id?: unknown;
  event_id?: unknown;
  page_path?: unknown;
  props?: unknown;
};

/**
 * First-party event log. Always accepts valid payloads.
 * Persists to public.events when the table exists; otherwise 202 + server log.
 */
export async function POST(request: NextRequest) {
  const limited = rateLimited(request, RATE_LIMITS.events);
  if (limited) return limited;

  let body: EventBody;
  try {
    body = ((await request.json()) ?? {}) as EventBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.slice(0, 80) : "";
  if (!name) return NextResponse.json({ error: "name_required" }, { status: 400 });

  const visitor_id = typeof body.visitor_id === "string" ? body.visitor_id.slice(0, 80) : null;
  const lead_id = typeof body.lead_id === "string" ? body.lead_id.slice(0, 80) : null;
  const event_id = typeof body.event_id === "string" ? body.event_id.slice(0, 80) : null;
  const page_path = typeof body.page_path === "string" ? body.page_path.slice(0, 500) : null;
  const rawProps = body.props && typeof body.props === "object" && !Array.isArray(body.props) ? body.props : {};
  // Keep stored analytics small: oversized props are dropped, not stored.
  const props = JSON.stringify(rawProps).length <= MAX_PROPS_CHARS ? rawProps : { truncated: true };

  const row = {
    name,
    visitor_id,
    lead_id,
    event_id,
    page_path,
    props,
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("events").insert(row);
    if (error) {
      // Table may not exist yet — do not fail the client beacon
      if (process.env.NODE_ENV === "development") {
        console.warn("[events] insert skipped:", error.message);
      }
      return NextResponse.json({ ok: true, stored: false }, { status: 202 });
    }
    return NextResponse.json({ ok: true, stored: true });
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[events]", row);
  }
  return NextResponse.json({ ok: true, stored: false }, { status: 202 });
}
