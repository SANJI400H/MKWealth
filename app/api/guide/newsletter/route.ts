import { NextResponse } from "next/server";
import { guideLeadFromCookies } from "@/lib/guide-session";
import { marketingConsentFromCookieHeader } from "@/lib/consent";
import { submitLead } from "@/lib/leads";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type GuideLeadRow = {
  full_name: string;
  phone: string;
  email: string;
  country: string | null;
  notes: string | null;
};

/**
 * Records newsletter consent for the person who already unlocked the guide.
 * Uses the saved guide lead, so they are not asked for their details again.
 */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.lead);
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
    return NextResponse.json({ error: "Leads are not configured." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("website_leads")
    .select("full_name, phone, email, country, notes")
    .eq("id", access.leadId)
    .maybeSingle();

  const lead = data as GuideLeadRow | null;
  if (error || !lead?.email) {
    return NextResponse.json({ error: "Your guide details could not be found." }, { status: 404 });
  }

  const marker = `guide_lead=${access.leadId}`;
  const { data: existing } = await supabase
    .from("website_leads")
    .select("id")
    .eq("source", "newsletter")
    .eq("email", lead.email.toLowerCase())
    .ilike("notes", `%${marker}%`)
    .limit(1);

  if (!existing?.length) {
    const result = await submitLead({
      name: lead.full_name,
      phone: lead.phone,
      email: lead.email,
      country: lead.country ?? "",
      source: "newsletter",
      intent: "Investor notes after the private guide",
      notes: `newsletter_consent=yes | ${marker}`,
    }, { marketingConsent: marketingConsentFromCookieHeader(request.headers.get("cookie")) });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    if (!result.saved) {
      return NextResponse.json(
        { error: "The signup could not be saved. Try again, or go back to the website." },
        { status: 503 },
      );
    }
  }

  const notes = lead.notes ?? "";
  if (!notes.includes("newsletter_consent=yes")) {
    await supabase
      .from("website_leads")
      .update({ notes: notes ? `${notes} | newsletter_consent=yes` : "newsletter_consent=yes" })
      .eq("id", access.leadId);
  }

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
