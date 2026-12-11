/**
 * Expanded CRM-ready lead model.
 * Persists to Supabase (when configured) and emails Morgan via Resend.
 */

import { appendLeadToSheet } from "@/lib/lead-sheet";
import { sendMetaCapiEvent } from "@/lib/meta-capi";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { newEventId } from "@/lib/analytics-ids";

const PHONE_PATTERN = /^\+?[1-9]\d{7,14}$/;
// Letters, digits and the usual local-part symbols only: no quotes, angle brackets or spaces,
// so an address can never carry markup into an email or an admin page.
const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&*+/=?^_`{}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
const EMAIL_MAX_LENGTH = 254;

export const LEAD_SOURCES = [
  "guide",
  "guide-gate", // legacy alias
  "tools",
  "calculator",
  "analyse",
  "strategy-session",
  "desk-request",
  "insight",
  "whatsapp",
  "newsletter",
  "service",
  "invest",
  "contact",
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export type LeadInput = {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  source?: unknown;
  intent?: unknown;
  country?: unknown;
  propertyName?: unknown;
  purchasePrice?: unknown;
  expectedRent?: unknown;
  marketType?: unknown;
  objective?: unknown;
  timeline?: unknown;
  notes?: unknown;
  budgetRange?: unknown;
  propertyType?: unknown;
  market?: unknown;
  financing?: unknown;
  existingUaeProperty?: unknown;
  contentSource?: unknown;
  calculatorSnapshot?: unknown;
  attribution?: unknown;
  leadScoreHint?: unknown;
};

export type LeadPayload = {
  name: string;
  phone: string;
  email: string;
  source: string;
  intent: string;
  country: string;
  propertyName: string;
  purchasePrice: string;
  expectedRent: string;
  marketType: string;
  objective: string;
  timeline: string;
  notes: string;
  budgetRange: string;
  propertyType: string;
  market: string;
  financing: string;
  existingUaeProperty: string;
  contentSource: string;
  calculatorSnapshot: string;
  attribution: string;
  leadScoreHint: string;
  submittedAt: string;
};

function asTrimmedString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function asJsonString(value: unknown) {
  if (value == null || value === "") return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
}

function parseJsonField(value: string): Record<string, unknown> | unknown[] | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as Record<string, unknown> | unknown[];
  } catch {
    return null;
  }
}

function deriveStatus(payload: LeadPayload): string {
  if (payload.notes.includes("guide_status=pending_manual")) return "pending_manual";
  if (payload.notes.includes("guide_status=auto_approved")) return "auto_approved";
  if (payload.notes.includes("session_status=pending_manual")) return "pending_manual";
  if (payload.source === "strategy-session") return "pending_manual";
  if (
    payload.leadScoreHint === "high" ||
    payload.leadScoreHint === "qualified" ||
    payload.leadScoreHint === "tier_1" ||
    payload.leadScoreHint === "tier_2"
  ) {
    return "qualified";
  }
  return "new";
}

/** Soft-launch tiers: 1 strategy, 2 guide, 3 calculator/tools. */
export function deriveLeadTier(payload: Pick<LeadPayload, "leadScoreHint" | "source">): 1 | 2 | 3 {
  const hint = payload.leadScoreHint;
  if (hint === "tier_1" || hint === "high") return 1;
  if (hint === "tier_2" || hint === "qualified") return 2;
  if (hint === "tier_3") return 3;
  if (payload.source === "strategy-session" || payload.source === "analyse" || payload.source === "desk-request") {
    return 1;
  }
  if (payload.source === "guide" || payload.source === "guide-gate") return 2;
  if (payload.source === "calculator" || payload.source === "tools") return 3;
  return 3;
}

function phoneOptionalForLead(source: string, leadScoreHint: string) {
  return (
    leadScoreHint === "tier_3" || source === "calculator" || source === "tools"
  );
}

export function parseLead(body: LeadInput):
  | { ok: true; payload: LeadPayload }
  | { ok: false; error: string; status: number } {
  const name = asTrimmedString(body.name);
  const phone = asTrimmedString(body.phone).replace(/[\s()-]/g, "");
  const email = asTrimmedString(body.email);
  const source = asTrimmedString(body.source) || "guide";
  const intent = asTrimmedString(body.intent);
  const leadScoreHint = asTrimmedString(body.leadScoreHint);
  const allowEmptyPhone = phoneOptionalForLead(source, leadScoreHint);

  if (!name || name.length < 2) {
    return { ok: false, error: "Enter your full name.", status: 400 };
  }
  if (!allowEmptyPhone && !PHONE_PATTERN.test(phone)) {
    return {
      ok: false,
      error: "Enter a valid phone number with country code (e.g. +971…).",
      status: 400,
    };
  }
  if (phone && !PHONE_PATTERN.test(phone)) {
    return {
      ok: false,
      error: "Enter a valid phone number with country code (e.g. +971…).",
      status: 400,
    };
  }
  if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Enter a valid email address.", status: 400 };
  }

  return {
    ok: true,
    payload: {
      name,
      phone,
      email,
      source,
      intent,
      country: asTrimmedString(body.country),
      propertyName: asTrimmedString(body.propertyName),
      purchasePrice: asTrimmedString(body.purchasePrice),
      expectedRent: asTrimmedString(body.expectedRent),
      marketType: asTrimmedString(body.marketType),
      objective: asTrimmedString(body.objective),
      timeline: asTrimmedString(body.timeline),
      notes: asTrimmedString(body.notes),
      budgetRange: asTrimmedString(body.budgetRange),
      propertyType: asTrimmedString(body.propertyType),
      market: asTrimmedString(body.market),
      financing: asTrimmedString(body.financing),
      existingUaeProperty: asTrimmedString(body.existingUaeProperty),
      contentSource: asTrimmedString(body.contentSource),
      calculatorSnapshot: asJsonString(body.calculatorSnapshot),
      attribution: asJsonString(body.attribution),
      leadScoreHint,
      submittedAt: new Date().toISOString(),
    },
  };
}

async function saveLeadToDatabase(
  payload: LeadPayload,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const error = "Supabase not configured (missing URL or SERVICE_ROLE_KEY).";
    console.error("[lead] supabase insert failed", error);
    return { ok: false, error };
  }

  const row = {
    full_name: payload.name,
    phone: payload.phone,
    email: payload.email.toLowerCase(),
    source: payload.source,
    intent: payload.intent || null,
    country: payload.country || null,
    property_name: payload.propertyName || null,
    purchase_price: payload.purchasePrice || null,
    expected_rent: payload.expectedRent || null,
    market_type: payload.marketType || null,
    objective: payload.objective || null,
    timeline: payload.timeline || null,
    notes: payload.notes || null,
    budget_range: payload.budgetRange || null,
    property_type: payload.propertyType || null,
    market: payload.market || null,
    financing: payload.financing || null,
    existing_uae_property: payload.existingUaeProperty || null,
    content_source: payload.contentSource || null,
    calculator_snapshot: parseJsonField(payload.calculatorSnapshot),
    attribution: parseJsonField(payload.attribution),
    lead_score_hint: payload.leadScoreHint || null,
    status: deriveStatus(payload),
    submitted_at: payload.submittedAt,
  };

  const { data, error } = await supabase.from("website_leads").insert(row).select("id").single();
  if (error) {
    console.error("[lead] supabase insert failed", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true, id: data.id as string };
}

async function notifyByEmail(payload: LeadPayload) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_EMAIL;
  const from = process.env.LEAD_FROM_EMAIL ?? "Morgan Kaiser <onboarding@resend.dev>";

  if (!apiKey || !to) {
    console.error("[lead] resend send failed", "RESEND_API_KEY or LEAD_NOTIFY_EMAIL is missing");
    return false;
  }

  try {
    const tier = deriveLeadTier(payload);
    const subject = `New lead · Tier ${tier} (${payload.source}${payload.intent ? ` · ${payload.intent}` : ""})`;
    const lines = [
      `Lead tier: ${tier}`,
      ...Object.entries(payload)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${v}`),
    ];

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text: lines.join("\n"),
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[lead] resend send failed", response.status, detail);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[lead] resend send failed", error);
    return false;
  }
}

export type SubmitLeadOptions = {
  /** The visitor opted in to marketing cookies. Without it, nothing is sent to Meta. */
  marketingConsent?: boolean;
};

export async function submitLead(body: LeadInput, options: SubmitLeadOptions = {}) {
  const parsed = parseLead(body);
  if (!parsed.ok) return parsed;

  const saved = await saveLeadToDatabase(parsed.payload);
  const emailed = await notifyByEmail(parsed.payload);
  const sheeted = await appendLeadToSheet(parsed.payload, saved.ok ? saved.id : "");

  // Meta CAPI Lead (non-blocking). Client should send the same event_id when available (Phase 2 forms).
  const eventId =
    typeof (body as { event_id?: unknown }).event_id === "string"
      ? ((body as { event_id: string }).event_id)
      : newEventId();
  if (options.marketingConsent) {
    void sendMetaCapiEvent({
      eventName: "Lead",
      eventId,
      eventSourceUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://www.morgankaiser.com",
      allowUserData: true,
      userData: {
        email: parsed.payload.email,
        phone: parsed.payload.phone,
      },
      customData: {
        content_name: parsed.payload.source,
        lead_id: saved.ok ? saved.id : undefined,
      },
    });
  }

  return {
    ok: true as const,
    emailed,
    saved: saved.ok,
    sheeted,
    leadId: saved.ok ? saved.id : null,
    payload: parsed.payload,
    eventId,
  };
}
