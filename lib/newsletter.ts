/**
 * Monthly market report: double opt-in subscribe, confirm and unsubscribe.
 * newsletter_subscribers is the list of record; Resend's audience mirrors it when configured.
 */

import { createHash, randomBytes } from "node:crypto";
import { escapeHtml } from "@/lib/signing";
import { marketingFromAddress, resendApiKey, sendEmail, syncResendContact } from "@/lib/email";
import { absoluteUrl } from "@/lib/site-config";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const NEWSLETTER_NAME = "Morgan Kaiser's monthly UAE market report";
export const NEWSLETTER_CONSENT_TEXT =
  "Email me Morgan Kaiser's monthly UAE property market report. I can unsubscribe at any time.";
export const NEWSLETTER_CONSENT_VERSION = "2026-12-12.1";

/** A confirm link works for 7 days; at most 5 confirm emails per address per day. */
const CONFIRM_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_CONFIRM_SENDS_PER_DAY = 5;

const EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&*+/=?^_`{}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return null;
  return email;
}

export function looksLikeTestEmail(email: string, name?: string | null): boolean {
  return (
    /@example\.(com|org|net)$|\.(invalid|test|localhost)$/i.test(email) ||
    /^(test|verify|live verify)\b/i.test((name ?? "").trim())
  );
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

type SubscriberRow = {
  id: string;
  email: string;
  full_name: string | null;
  status: "pending" | "subscribed" | "unsubscribed";
  confirm_sent_at: string | null;
  confirm_send_count: number;
  confirmed_at: string | null;
  unsubscribe_token: string;
};

export type SubscribeInput = {
  email: unknown;
  name?: unknown;
  phone?: unknown;
  source: string;
  leadId?: string | null;
  visitorId?: string | null;
  attribution?: unknown;
  country?: string | null;
  userAgent?: string | null;
};

export type SubscribeResult =
  | { ok: true; status: "pending" | "already_subscribed"; emailed: boolean }
  | { ok: false; error: string; status: number };

function str(value: unknown, max = 200): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim().slice(0, max);
  return v || null;
}

function asJson(value: unknown): unknown {
  if (value == null || value === "") return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return typeof value === "object" ? value : null;
}

function emailShell(bodyHtml: string, footerHtml = ""): string {
  return `<!doctype html><html><body style="margin:0;background:#f7f3ef;font-family:Helvetica,Arial,sans-serif;color:#111">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#6b1f2a;margin:0 0 16px">Morgan Kaiser</p>
${bodyHtml}
<p style="font-size:12px;color:#777;margin-top:32px;line-height:1.5">${footerHtml}</p>
</div></body></html>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:28px 0"><a href="${escapeHtml(href)}" style="background:#6b1f2a;color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-weight:600;display:inline-block">${escapeHtml(label)}</a></p>`;
}

async function sendConfirmEmail(email: string, name: string | null, token: string): Promise<boolean> {
  const link = absoluteUrl(`/newsletter/confirm?token=${encodeURIComponent(token)}`);
  // No visitor-typed name here: this email goes to whatever address was entered,
  // so anything in it must be text we wrote.
  void name;
  const greeting = "Hi,";
  return sendEmail({
    to: email,
    subject: "Confirm your subscription to Morgan's market report",
    text: [
      greeting,
      "",
      `Please confirm you'd like to receive ${NEWSLETTER_NAME}.`,
      "",
      `Confirm here: ${link}`,
      "",
      "If you didn't ask for this, ignore this email and you won't hear from us.",
    ].join("\n"),
    html: emailShell(
      `<p style="font-size:16px;line-height:1.6">${escapeHtml(greeting)}</p>
<p style="font-size:16px;line-height:1.6">Please confirm you'd like to receive ${escapeHtml(NEWSLETTER_NAME)}: prices, launches and the numbers Morgan is watching across Dubai, Abu Dhabi and Ras Al Khaimah.</p>
${button(link, "Confirm my subscription")}`,
      "If you didn't ask for this, ignore this email and you won't hear from us. The link works for 7 days.",
    ),
  });
}

async function sendWelcomeEmail(email: string, name: string | null, unsubscribeToken: string): Promise<boolean> {
  const unsubscribe = absoluteUrl(`/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`);
  const oneClick = absoluteUrl(`/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`);
  const session = absoluteUrl("/strategy-session");
  const greeting = name ? `Hi ${name.split(/\s+/)[0]},` : "Hi,";
  return sendEmail({
    to: email,
    subject: "You're subscribed to Morgan's monthly market report",
    headers: {
      "List-Unsubscribe": `<${oneClick}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
    text: [
      greeting,
      "",
      `You're confirmed for ${NEWSLETTER_NAME}. The next report arrives at the start of the month.`,
      "",
      `Want a plan for your own capital before then? Book a free 30-minute strategy session: ${session}`,
      "",
      `Unsubscribe: ${unsubscribe}`,
    ].join("\n"),
    html: emailShell(
      `<p style="font-size:16px;line-height:1.6">${escapeHtml(greeting)}</p>
<p style="font-size:16px;line-height:1.6">You're confirmed for ${escapeHtml(NEWSLETTER_NAME)}. The next report arrives at the start of the month.</p>
<p style="font-size:16px;line-height:1.6">Want a plan for your own capital before then? Morgan's strategy session is free and takes 30 minutes.</p>
${button(session, "Book a free strategy session")}`,
      `<a href="${escapeHtml(unsubscribe)}" style="color:#777">Unsubscribe</a>`,
    ),
  });
}

/** Start (or restart) a double opt-in. Callers show one message either way, so the list stays private. */
export async function startSubscription(input: SubscribeInput): Promise<SubscribeResult> {
  const email = normalizeEmail(input.email);
  if (!email) return { ok: false, error: "Enter a valid email address.", status: 400 };

  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, error: "Signups are not available right now. Try again later.", status: 503 };

  const name = str(input.name, 120);
  const { data: existing, error: readError } = await supabase
    .from("newsletter_subscribers")
    .select("id, email, full_name, status, confirm_sent_at, confirm_send_count, confirmed_at, unsubscribe_token")
    .eq("email", email)
    .maybeSingle<SubscriberRow>();
  if (readError) {
    console.error("[newsletter] read failed", readError.message);
    return { ok: false, error: "Your signup could not be saved. Try again.", status: 503 };
  }

  if (existing?.status === "subscribed") {
    return { ok: true, status: "already_subscribed", emailed: false };
  }

  const now = Date.now();
  const lastSent = existing?.confirm_sent_at ? Date.parse(existing.confirm_sent_at) : 0;
  const sameDay = now - lastSent < 24 * 60 * 60 * 1000;
  const sendCount = sameDay ? (existing?.confirm_send_count ?? 0) : 0;
  if (sendCount >= MAX_CONFIRM_SENDS_PER_DAY) {
    return { ok: true, status: "pending", emailed: false };
  }

  const token = randomBytes(32).toString("base64url");
  const record = {
    email,
    full_name: name ?? existing?.full_name ?? null,
    ...(str(input.phone, 32) ? { phone: str(input.phone, 32) } : {}),
    status: "pending" as const,
    source: input.source,
    ...(input.leadId ? { lead_id: input.leadId } : {}),
    ...(input.visitorId ? { visitor_id: str(input.visitorId, 80) } : {}),
    consent_text: NEWSLETTER_CONSENT_TEXT,
    consent_version: NEWSLETTER_CONSENT_VERSION,
    consent_country: str(input.country, 8),
    consent_user_agent: str(input.userAgent, 400),
    attribution: asJson(input.attribution),
    confirm_token_hash: hashToken(token),
    confirm_sent_at: new Date(now).toISOString(),
    confirm_send_count: sendCount + 1,
    unsubscribed_at: null,
    is_test: looksLikeTestEmail(email, name),
    updated_at: new Date(now).toISOString(),
  };

  if (!takeGlobalConfirmSlot(now)) {
    console.error("[newsletter] daily confirmation-email cap reached; not sending");
    return { ok: true, status: "pending", emailed: false };
  }

  // Compare-and-set on the previous send, so parallel requests can't each send an email.
  let writeError: { message: string; code?: string } | null = null;
  if (existing) {
    let update = supabase
      .from("newsletter_subscribers")
      .update(record)
      .eq("id", existing.id)
      .eq("confirm_send_count", existing.confirm_send_count ?? 0);
    update = existing.confirm_sent_at ? update.eq("confirm_sent_at", existing.confirm_sent_at) : update.is("confirm_sent_at", null);
    const { data: won, error } = await update.select("id");
    writeError = error;
    if (!error && (!won || won.length === 0)) return { ok: true, status: "pending", emailed: false };
  } else {
    const { error } = await supabase.from("newsletter_subscribers").insert(record);
    // Unique email: a parallel request already created (and emailed) this address.
    if (error?.code === "23505") return { ok: true, status: "pending", emailed: false };
    writeError = error;
  }
  if (writeError) {
    console.error("[newsletter] write failed", writeError.message);
    return { ok: false, error: "Your signup could not be saved. Try again.", status: 503 };
  }

  const emailed = await sendConfirmEmail(email, record.full_name, token);
  return { ok: true, status: "pending", emailed };
}

/** Site-wide ceiling on confirmation emails per day (per app process), whatever the IP spread. */
const MAX_CONFIRM_EMAILS_PER_DAY = 300;
let confirmWindow = { start: 0, count: 0 };

function takeGlobalConfirmSlot(now: number): boolean {
  if (now - confirmWindow.start > 24 * 60 * 60 * 1000) confirmWindow = { start: now, count: 0 };
  if (confirmWindow.count >= MAX_CONFIRM_EMAILS_PER_DAY) return false;
  confirmWindow.count += 1;
  return true;
}

export type ConfirmResult = "confirmed" | "already" | "invalid" | "error";

export async function confirmSubscription(token: unknown): Promise<ConfirmResult> {
  if (typeof token !== "string" || token.length < 20 || token.length > 200) return "invalid";
  const supabase = getSupabaseAdmin();
  if (!supabase) return "error";

  const { data: row } = await supabase
    .from("newsletter_subscribers")
    .select("id, email, full_name, status, confirm_sent_at, confirm_send_count, confirmed_at, unsubscribe_token")
    .eq("confirm_token_hash", hashToken(token))
    .maybeSingle<SubscriberRow>();
  if (!row) return "invalid";
  if (row.status === "subscribed") return "already";
  if (!row.confirm_sent_at || Date.now() - Date.parse(row.confirm_sent_at) > CONFIRM_TTL_MS) return "invalid";

  const confirmedAt = new Date().toISOString();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .update({
      status: "subscribed",
      confirmed_at: confirmedAt,
      confirm_token_hash: null,
      unsubscribed_at: null,
      updated_at: confirmedAt,
    })
    .eq("id", row.id);
  if (error) {
    console.error("[newsletter] confirm failed", error.message);
    return "error";
  }

  const firstName = row.full_name?.split(/\s+/)[0] ?? null;
  const contactId = await syncResendContact({ email: row.email, firstName, unsubscribed: false });
  if (contactId) {
    await supabase.from("newsletter_subscribers").update({ resend_contact_id: contactId }).eq("id", row.id);
  }
  await sendWelcomeEmail(row.email, row.full_name, row.unsubscribe_token);
  return "confirmed";
}

export async function unsubscribe(token: unknown): Promise<boolean> {
  if (typeof token !== "string" || token.length < 20 || token.length > 200) return false;
  const supabase = getSupabaseAdmin();
  if (!supabase) return false;

  const { data: row } = await supabase
    .from("newsletter_subscribers")
    .select("id, email, status")
    .eq("unsubscribe_token", token)
    .maybeSingle<{ id: string; email: string; status: string }>();
  if (!row) return false;
  if (row.status !== "unsubscribed") {
    const at = new Date().toISOString();
    const { error } = await supabase
      .from("newsletter_subscribers")
      .update({ status: "unsubscribed", unsubscribed_at: at, confirm_token_hash: null, updated_at: at })
      .eq("id", row.id);
    if (error) {
      console.error("[newsletter] unsubscribe failed", error.message);
      return false;
    }
    await syncResendContact({ email: row.email, unsubscribed: true });
  }
  return true;
}

/** True when confirm emails can actually go out. */
export function newsletterEmailReady(): boolean {
  return Boolean(resendApiKey() && marketingFromAddress());
}
