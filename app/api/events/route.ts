import { NextResponse, type NextRequest } from "next/server";
import { readJsonBody, readFormBody } from "@/lib/http";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const MAX_PROPS_CHARS = 2_000;
const EVENT_NAME = /^[a-z][a-z0-9_.:-]{0,59}$/i;
const ID = /^[A-Za-z0-9_-]{8,80}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  const read = await readJsonBody(request, 8 * 1024);
  if (!read.ok) return read.response;
  const body = read.body as EventBody;

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!EVENT_NAME.test(name)) return NextResponse.json({ error: "name_required" }, { status: 400 });

  const visitor_id = typeof body.visitor_id === "string" && ID.test(body.visitor_id) ? body.visitor_id : null;
  const lead_id = typeof body.lead_id === "string" && UUID.test(body.lead_id) ? body.lead_id : null;
  const event_id = typeof body.event_id === "string" && ID.test(body.event_id) ? body.event_id : null;
  const page_path =
    typeof body.page_path === "string" && body.page_path.startsWith("/") ? body.page_path.slice(0, 300) : null;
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
