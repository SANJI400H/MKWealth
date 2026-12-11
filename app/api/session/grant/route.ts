import { NextResponse } from "next/server";
import { readBodyText } from "@/lib/http";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";
import { verifySessionActionToken, type SessionAction } from "@/lib/session-access";
import { escapeHtml } from "@/lib/signing";
import { absoluteUrl, siteConfig } from "@/lib/site-config";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { marketingFromAddress } from "@/lib/email";

async function sendResend(opts: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  text: string;
}): Promise<{ ok: boolean; status: number | null; detail: string }> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: opts.from,
        to: [opts.to],
        subject: opts.subject,
        text: opts.text,
      }),
    });
    if (!response.ok) {
      const detail = (await response.text().catch(() => "")).slice(0, 240);
      return { ok: false, status: response.status, detail };
    }
    return { ok: true, status: response.status, detail: "" };
  } catch {
    return { ok: false, status: null, detail: "network_error" };
  }
}

const PAGE_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};

/** Every value interpolated into `body` must already be escaped. */
function htmlPage(title: string, body: string, status = 200) {
  return new NextResponse(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="robots" content="noindex"/><title>${escapeHtml(title)}</title>
<style>
body{font-family:system-ui,sans-serif;max-width:40rem;margin:8vh auto;padding:1.5rem;line-height:1.5;color:#111}
a{color:#681A2B;word-break:break-all}
.ok{color:#0a7}.warn{color:#a60}
label{display:block;margin-top:1rem;font-size:.875rem;color:#444}
input,textarea{width:100%;margin-top:.35rem;padding:.65rem .75rem;border:1px solid #ccc;border-radius:4px;font:inherit;box-sizing:border-box}
button{margin-top:1rem;padding:.7rem 1.1rem;border:0;border-radius:4px;background:#681A2B;color:#fff;font:inherit;cursor:pointer}
button.secondary{background:#555}
form.inline{display:inline-block;margin-right:.75rem}
.steps{margin:1.25rem 0;padding-left:1.2rem}
</style></head><body>${body}</body></html>`,
    { status, headers: PAGE_HEADERS },
  );
}

function wantsHtml(request: Request) {
  const accept = request.headers.get("accept") ?? "";
  const contentType = request.headers.get("content-type") ?? "";
  return (
    accept.includes("text/html") ||
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  );
}

function invalidLink(request: Request) {
  if (wantsHtml(request)) {
    return htmlPage(
      "Link expired",
      "<h1 class=\"warn\">This approval link is invalid or has expired</h1><p>Open the most recent email for this lead, or find the lead in Supabase.</p>",
      401,
    );
  }
  return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
}

async function updateSessionLeadStatus(
  lead: SessionAction,
  status: "qualified" | "rejected" | "session_booked",
) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return false;
  let query = supabase.from("website_leads").update({ status }).eq("source", "strategy-session");
  // Update exactly the lead in the link. Older links without an id fall back to the email.
  query = lead.leadId ? query.eq("id", lead.leadId) : query.eq("email", lead.email);
  const { error } = await query;
  if (error) {
    console.error("session-grant: status update failed", error.message);
    return false;
  }
  return true;
}

function hiddenToken(token: string) {
  return `<input type="hidden" name="t" value="${escapeHtml(token)}" />`;
}

/**
 * GET /api/session/grant?t=TOKEN
 *   Shows a confirmation page only. Nothing changes on GET, so email link
 *   scanners and prefetchers cannot approve or reject a lead.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("t") ?? "";
  const lead = await verifySessionActionToken(token);
  if (!lead) return invalidLink(request);

  if (!wantsHtml(request)) {
    return NextResponse.json({
      ok: true,
      message: "POST t and action=approve|reject|send_meet to act on this lead.",
    });
  }

  const email = escapeHtml(lead.email);
  return htmlPage(
    "Strategy session request",
    `<h1>Strategy session request</h1>
<p>Lead: <strong>${email}</strong></p>
<p>Choose what to do with this request.</p>
<form class="inline" method="POST" action="/api/session/grant">
  ${hiddenToken(token)}
  <input type="hidden" name="action" value="approve" />
  <button type="submit">Approve</button>
</form>
<form class="inline" method="POST" action="/api/session/grant">
  ${hiddenToken(token)}
  <input type="hidden" name="action" value="reject" />
  <button class="secondary" type="submit">Reject</button>
</form>`,
  );
}

async function readBody(request: Request): Promise<Record<string, string>> {
  const contentType = request.headers.get("content-type") ?? "";
  const out: Record<string, string> = {};
  let text = "";
  try {
    text = await readBodyText(request, 8 * 1024);
  } catch {
    return out;
  }
  let source: Record<string, unknown> = {};
  if (contentType.includes("application/json")) {
    try {
      const parsed: unknown = JSON.parse(text || "{}");
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) source = parsed as Record<string, unknown>;
    } catch {
      /* invalid JSON: empty body */
    }
  } else {
    source = Object.fromEntries(new URLSearchParams(text));
  }
  for (const k of ["t", "action", "meetLink", "whenNote"]) {
    if (typeof source[k] === "string") out[k] = (source[k] as string).trim().slice(0, k === "t" ? 2048 : 500);
  }
  return out;
}

/** Only real meeting links: the prospect gets this URL in an email from Morgan's domain. */
const MEET_HOSTS = ["meet.google.com", "calendar.google.com", "zoom.us", "teams.microsoft.com", "teams.live.com", "calendly.com"];

function parseMeetLink(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    if (!MEET_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * POST /api/session/grant  (t, action=approve|reject|send_meet, meetLink?, whenNote?)
 */
export async function POST(request: Request) {
  const limited = rateLimited(request, RATE_LIMITS.sessionAction);
  if (limited) return limited;
  const body = await readBody(request);
  const token = body.t ?? "";
  const lead = await verifySessionActionToken(token);
  if (!lead) return invalidLink(request);

  const action = (body.action ?? "").toLowerCase();
  const html = wantsHtml(request);
  const email = lead.email;
  const apiKey = process.env.RESEND_API_KEY;
  const from = marketingFromAddress() ?? process.env.LEAD_FROM_EMAIL ?? "";
  const notify = process.env.LEAD_NOTIFY_EMAIL?.trim();
  const origin = absoluteUrl("/");

  if (action === "reject") {
    const updated = await updateSessionLeadStatus(lead, "rejected");
    let prospectEmailed = false;
    if (apiKey) {
      const sent = await sendResend({
        apiKey,
        from,
        to: email,
        subject: "Strategy session request — Morgan Kaiser",
        text: [
          "Thank you for your interest in a strategy session with Morgan Kaiser.",
          "",
          "We are unable to offer a session at this time. If your situation changes, reply to this email or request again from the site.",
          "",
          origin,
        ].join("\n"),
      });
      prospectEmailed = sent.ok;
      if (!sent.ok && notify) {
        await sendResend({
          apiKey,
          from,
          to: notify,
          subject: `Strategy session rejected: ${email}`,
          text: `Rejected ${email}. Prospect email delivery: failed (${sent.status} ${sent.detail}). Notify them manually if needed.`,
        });
      }
    }
    if (html) {
      return htmlPage(
        "Session rejected",
        `<h1>Rejected</h1><p>Strategy session for <strong>${escapeHtml(email)}</strong> ${updated ? "marked rejected" : "could not be updated in the database"}.</p><p class="${prospectEmailed ? "ok" : "warn"}">Prospect email: ${prospectEmailed ? "sent" : "not sent — notify manually if needed"}.</p>`,
      );
    }
    return NextResponse.json({ ok: true, email, status: "rejected", updated, emailed: prospectEmailed });
  }

  if (action === "approve") {
    const updated = await updateSessionLeadStatus(lead, "qualified");
    if (html) {
      return htmlPage(
        "Approve + send Meet link",
        `<h1 class="ok">Lead approved</h1>
<p><strong>${escapeHtml(email)}</strong> is approved${updated ? "" : " (the database could not be updated)"}.</p>
<ol class="steps">
  <li>Open your calendar and create an event with <strong>Google Meet</strong>, inviting <code>${escapeHtml(email)}</code>.</li>
  <li>Copy the Meet link (or the calendar invite link).</li>
  <li>Paste it below and send — the client gets the approval email with that link.</li>
</ol>
<p><a href="${escapeHtml(siteConfig.bookingUrl)}" target="_blank" rel="noopener noreferrer">Open booking schedule →</a></p>
<form method="POST" action="/api/session/grant">
  ${hiddenToken(token)}
  <input type="hidden" name="action" value="send_meet" />
  <label>Meeting / Google Meet link
    <input name="meetLink" type="url" required placeholder="https://meet.google.com/…" />
  </label>
  <label>When (optional note for the client)
    <input name="whenNote" type="text" maxlength="200" placeholder="e.g. Tue 23 Sep, 4:00 PM GST" />
  </label>
  <button type="submit">Email client approval + Meet link</button>
</form>`,
      );
    }
    return NextResponse.json({
      ok: true,
      email,
      updated,
      status: "approved_pending_meet_link",
      bookingUrl: siteConfig.bookingUrl,
      message: "POST action=send_meet with meetLink to email the client.",
    });
  }

  if (action !== "send_meet") {
    return NextResponse.json({ error: "action must be approve, reject or send_meet." }, { status: 400 });
  }

  const meetLink = parseMeetLink(body.meetLink ?? "");
  if (!meetLink) {
    return NextResponse.json({ error: "Paste a Google Meet, Zoom or Teams link (https)." }, { status: 400 });
  }
  const whenNote = (body.whenNote ?? "").slice(0, 200);

  await updateSessionLeadStatus(lead, "session_booked");

  let emailed = false;
  let notifyOk = false;
  let resendDetail = "";

  if (apiKey) {
    const prospect = await sendResend({
      apiKey,
      from,
      to: email,
      subject: "Your strategy session is booked — Morgan Kaiser",
      text: [
        "Morgan has approved and booked your 30-minute property strategy session.",
        "",
        whenNote ? `When: ${whenNote}` : null,
        "Join with this link:",
        meetLink,
        "",
        "Add it to your calendar if you have not already received a Google Calendar invite.",
        "",
        "See you then,",
        "Morgan Kaiser",
      ]
        .filter(Boolean)
        .join("\n"),
    });
    emailed = prospect.ok;
    resendDetail = prospect.detail;

    if (notify) {
      const ops = await sendResend({
        apiKey,
        from,
        to: notify,
        subject: emailed
          ? `Meet link sent to client: ${email}`
          : `Meet link ready — FORWARD to client: ${email}`,
        text: [
          `Session booked for ${email}.`,
          whenNote ? `When: ${whenNote}` : "",
          `Meet link: ${meetLink}`,
          "",
          `Prospect email: ${emailed ? "OK" : `FAILED ${resendDetail}`}`,
          "",
          origin,
        ]
          .filter(Boolean)
          .join("\n"),
      });
      notifyOk = ops.ok;
    }
  }

  if (html) {
    return htmlPage(
      "Meet link sent",
      `<h1 class="${emailed ? "ok" : "warn"}">${emailed ? "Client emailed" : "Email failed"}</h1>
<p>Lead: <strong>${escapeHtml(email)}</strong></p>
<p>Meet link: <a href="${escapeHtml(meetLink)}" rel="noopener noreferrer">${escapeHtml(meetLink)}</a></p>
${whenNote ? `<p>When: ${escapeHtml(whenNote)}</p>` : ""}
<p>Prospect email: <strong>${emailed ? "sent" : "not sent — forward the link manually"}</strong></p>
<p>Ops notify: ${notifyOk ? "sent" : notify ? "failed" : "not configured"}</p>`,
    );
  }

  return NextResponse.json({
    ok: true,
    email,
    status: "session_booked",
    meetLink,
    emailed,
    notifyOk,
  });
}
