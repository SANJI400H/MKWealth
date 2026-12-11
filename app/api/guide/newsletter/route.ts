import { NextResponse } from "next/server";
import { guideLeadFromCookies } from "@/lib/guide-session";
import { startSubscription } from "@/lib/newsletter";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type GuideLeadRow = {
  full_name: string;
  phone: string;
  email: string;
};

/**
 * Market report signup at the end of the private guide. Uses the saved guide lead,
 * so the visitor is not asked for their details again; they still confirm by email.
 */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.subscribe);
  if (limited) return limited;

  const access = await guideLeadFromCookies();
  if (!access) {
    return NextResponse.json(
      { error: "This browser is not unlocked. Submit your details again, then finish the series." },
      { status: 401 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Signups are not available right now." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("website_leads")
    .select("full_name, phone, email")
    .eq("id", access.leadId)
    .maybeSingle();
  const lead = data as GuideLeadRow | null;
  if (error || !lead?.email) {
    return NextResponse.json({ error: "Your guide details could not be found." }, { status: 404 });
  }

  const result = await startSubscription({
    email: lead.email,
    name: lead.full_name,
    phone: lead.phone,
    source: "guide-complete",
    leadId: access.leadId,
    country: request.headers.get("cf-ipcountry"),
    userAgent: request.headers.get("user-agent"),
  });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  await supabase.from("website_leads").update({ marketing_opt_in: true }).eq("id", access.leadId);

  return NextResponse.json(
    { ok: true, email: lead.email },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
