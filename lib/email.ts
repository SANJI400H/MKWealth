/**
 * Resend sender shared by lead alerts and the newsletter.
 * A key that is not a real Resend key ("re_…") counts as missing, so a placeholder
 * in Parameter Store never looks like a working setup.
 */

const RESEND_API = "https://api.resend.com";

export function resendApiKey(): string | null {
  const key = process.env.RESEND_API_KEY?.trim() ?? "";
  return key.startsWith("re_") ? key : null;
}

function realAddress(value: string | undefined): string | null {
  const v = value?.trim() ?? "";
  if (!v || /example\.(invalid|com)|\.invalid\b/i.test(v)) return null;
  return v;
}

/** Sender for mail to subscribers and clients. */
export function marketingFromAddress(): string | null {
  return realAddress(process.env.NEWSLETTER_FROM_EMAIL) ?? realAddress(process.env.LEAD_FROM_EMAIL);
}

export type OutgoingEmail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  from?: string;
  headers?: Record<string, string>;
};

export async function sendEmail(mail: OutgoingEmail): Promise<boolean> {
  const apiKey = resendApiKey();
  const from = mail.from ?? marketingFromAddress();
  if (!apiKey || !from) {
    console.error("[email] not sent: RESEND_API_KEY or sender address is not configured");
    return false;
  }
  try {
    const response = await fetch(`${RESEND_API}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
        ...(mail.html ? { html: mail.html } : {}),
        ...(mail.headers ? { headers: mail.headers } : {}),
      }),
    });
    if (!response.ok) {
      console.error("[email] resend send failed", response.status, await response.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] resend send failed", error);
    return false;
  }
}

/**
 * Keep the Resend audience in step with our list, so the monthly report can be sent
 * as a Resend broadcast. Optional: without RESEND_AUDIENCE_ID our table is the list.
 */
export async function syncResendContact(input: {
  email: string;
  firstName?: string | null;
  unsubscribed: boolean;
}): Promise<string | null> {
  const apiKey = resendApiKey();
  const audienceId = process.env.RESEND_AUDIENCE_ID?.trim();
  if (!apiKey || !audienceId) return null;

  const base = `${RESEND_API}/audiences/${encodeURIComponent(audienceId)}/contacts`;
  const headers = { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" };
  try {
    if (input.unsubscribed) {
      const response = await fetch(`${base}/${encodeURIComponent(input.email)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ unsubscribed: true }),
      });
      if (!response.ok) console.error("[email] resend contact update failed", response.status);
      return null;
    }
    const response = await fetch(base, {
      method: "POST",
      headers,
      body: JSON.stringify({
        email: input.email,
        ...(input.firstName ? { first_name: input.firstName } : {}),
        unsubscribed: false,
      }),
    });
    if (!response.ok) {
      console.error("[email] resend contact create failed", response.status, await response.text().catch(() => ""));
      return null;
    }
    const data = (await response.json().catch(() => ({}))) as { id?: string };
    return data.id ?? null;
  } catch (error) {
    console.error("[email] resend contact sync failed", error);
    return null;
  }
}
