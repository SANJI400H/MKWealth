/**
 * Expanded CRM-ready lead model.
 * Persists to Supabase (when configured) and emails Morgan via Resend.
 */

import { appendLeadToSheet } from "@/lib/lead-sheet";
import { sendMetaCapiEvent } from "@/lib/meta-capi";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { newEventId } from "@/lib/analytics-ids";
import { sendEmail } from "@/lib/email";
import { looksLikeTestEmail, startSubscription } from "@/lib/newsletter";

/** International format only: a "+" and the country code, so every number can be dialled. */
const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;
const PHONE_ERROR = "Enter your phone number with the country code, e.g. +971 50 123 4567.";

/** "00971 50…" and "+971 (50) …" both become "+97150…". */
export function normalizePhone(value: unknown): string {
  const raw = typeof value === "string" ? value.trim() : "";
  const compact = raw.replace(/[\s().-]/g, "");
  return compact.startsWith("00") ? `+${compact.slice(2)}` : compact;
}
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
  /** Ticked "email me the monthly market report" on the form. */
  marketingOptIn?: unknown;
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
  marketingOptIn: boolean;
  submittedAt: string;
};

/** One-line text, capped: lead fields end up in email subjects, the sheet and the database. */
function asTrimmedString(value: unknown, max = 200) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
}

/** Multi-line free text (notes): keeps line breaks, drops other control characters. */
function asNotes(value: unknown, max = 2000) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, max);
}

const MAX_JSON_FIELD_CHARS = 6000;

function asJsonString(value: unknown) {
  if (value == null || value === "") return "";
  let text = "";
  if (typeof value === "string") text = value;
  else {
    try {
      text = JSON.stringify(value);
    } catch {
      return "";
    }
  }
  // Oversized snapshots/attribution blobs are dropped rather than stored.
  return text.length <= MAX_JSON_FIELD_CHARS ? text : "";
}

const KNOWN_SOURCES = new Set<string>(LEAD_SOURCES);

function parseJsonField(value: string): Record<string, unknown> | unknown[] | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as Record<string, unknown> | unknown[];
  } catch {
    return null;
  }
}

export function deriveStatus(payload: LeadPayload): string {
  if (payload.notes.includes("guide_status=pending_manual")) return "pending_manual";
  if (payload.notes.includes("guide_status=auto_approved")) return "auto_approved";
  if (payload.notes.includes("session_status=pending_manual")) return "pending_manual";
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
  const name = asTrimmedString(body.name, 120);
  const phone = normalizePhone(typeof body.phone === "string" ? body.phone.slice(0, 40) : "");
  const email = asTrimmedString(body.email, EMAIL_MAX_LENGTH + 1);
  const rawSource = asTrimmedString(body.source, 40);
  const source = KNOWN_SOURCES.has(rawSource) ? rawSource : rawSource ? "contact" : "guide";
  const intent = asTrimmedString(body.intent, 120);
  const leadScoreHint = asTrimmedString(body.leadScoreHint, 20);
  const allowEmptyPhone = phoneOptionalForLead(source, leadScoreHint);

  if (!name || name.length < 2) {
    return { ok: false, error: "Enter your full name.", status: 400 };
  }
  if ((!allowEmptyPhone || phone) && !PHONE_PATTERN.test(phone)) {
    return { ok: false, error: PHONE_ERROR, status: 400 };
  }
  // Session visitors give their email to Google when they book, so the form does not ask for it.
  const allowEmptyEmail = source === "strategy-session";
  if ((!allowEmptyEmail || email) && (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email))) {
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
      notes: asNotes(body.notes),
      budgetRange: asTrimmedString(body.budgetRange),
      propertyType: asTrimmedString(body.propertyType),
      market: asTrimmedString(body.market),
      financing: asTrimmedString(body.financing),
      existingUaeProperty: asTrimmedString(body.existingUaeProperty),
      contentSource: asTrimmedString(body.contentSource),
      calculatorSnapshot: asJsonString(body.calculatorSnapshot),
      attribution: asJsonString(body.attribution),
      leadScoreHint,
      marketingOptIn: Boolean(email) && (body.marketingOptIn === true || body.marketingOptIn === "true"),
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
    marketing_opt_in: payload.marketingOptIn,
    is_test: looksLikeTestEmail(payload.email, payload.name),
  };

  const { data, error } = await supabase.from("website_leads").insert(row).select("id").single();
  if (error) {
    console.error("[lead] supabase insert failed", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true, id: data.id as string };
}

async function notifyByEmail(payload: LeadPayload) {
  const to = process.env.LEAD_NOTIFY_EMAIL?.trim() ?? "";
  if (!to || /\.invalid$|@example\./i.test(to)) {
    console.error("[lead] alert not sent: LEAD_NOTIFY_EMAIL is not set to a real address");
    return false;
  }
  const tier = deriveLeadTier(payload);
  const test =
    (looksLikeTestEmail(payload.email, payload.name) ? "[TEST] " : "") +
    (payload.notes.includes("bot_check=failed") ? "[UNVERIFIED] " : "");
  // Visitor-typed text in a subject: no links, kept short.
  const intent = payload.intent.replace(/https?:\/\/\S+|www\.\S+/gi, "").slice(0, 60).trim();
  const subject = `${test}New lead · Tier ${tier} (${payload.source}${intent ? ` · ${intent}` : ""})`;
  const lines = [
    `Lead tier: ${tier}`,
    ...Object.entries(payload)
      .filter(([, v]) => v !== "" && v !== false)
      .map(([k, v]) => `${k}: ${v}`),
  ];
  return sendEmail({ to, subject, text: lines.join("\n") });
}

export type SubmitLeadOptions = {
  /** The bot check failed (or the browser blocked it). The lead is kept but tagged, and sends no marketing emails. */
  unverified?: boolean;
  /** The visitor opted in to marketing cookies. Without it, nothing is sent to Meta. */
  marketingConsent?: boolean;
};

export async function submitLead(body: LeadInput, options: SubmitLeadOptions = {}) {
  const parsed = parseLead(body);
  if (!parsed.ok) return parsed;
  if (options.unverified) {
    parsed.payload.notes = parsed.payload.notes ? `${parsed.payload.notes} | bot_check=failed` : "bot_check=failed";
    parsed.payload.marketingOptIn = false;
  }

  const saved = await saveLeadToDatabase(parsed.payload);
  const emailed = await notifyByEmail(parsed.payload);
  const sheeted = await appendLeadToSheet(parsed.payload, saved.ok ? saved.id : "");

  // Ticked the market-report box: start the double opt-in (confirm email) for that address.
  if (parsed.payload.marketingOptIn) {
    await startSubscription({
      email: parsed.payload.email,
      name: parsed.payload.name,
      phone: parsed.payload.phone,
      source: `lead:${parsed.payload.source}`,
      leadId: saved.ok ? saved.id : null,
      attribution: parsed.payload.attribution,
    }).catch((error) => console.error("[lead] newsletter opt-in failed", error));
  }

  // Meta CAPI Lead (non-blocking). Client should send the same event_id when available (Phase 2 forms).
  const clientEventId = (body as { event_id?: unknown }).event_id;
  const eventId =
    typeof clientEventId === "string" && /^[A-Za-z0-9_-]{8,80}$/.test(clientEventId) ? clientEventId : newEventId();
  if (options.marketingConsent && !options.unverified) {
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
