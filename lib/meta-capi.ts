import { createHash } from "crypto";

type CapiUserData = {
  email?: string;
  phone?: string;
  clientIp?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
  externalId?: string;
};

type CapiInput = {
  eventName: "Lead" | "Schedule" | "Contact" | "ViewContent" | "PageView" | "AddToWishlist";
  eventId: string;
  eventSourceUrl: string;
  userData?: CapiUserData;
  /** When false, send without PII (or skip). */
  allowUserData: boolean;
  customData?: Record<string, unknown>;
};

function sha256(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

/**
 * Meta Conversions API. No-ops without META_CAPI_TOKEN + pixel id.
 * Pair browser Pixel events with the same eventId for deduplication.
 */
export async function sendMetaCapiEvent(input: CapiInput): Promise<{ ok: boolean; skipped?: string }> {
  const token = process.env.META_CAPI_TOKEN?.trim();
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  if (!token || !pixelId) {
    if (process.env.NODE_ENV === "development" && !token) {
      console.warn("[meta-capi] META_CAPI_TOKEN missing — skipped");
    }
    return { ok: false, skipped: "not_configured" };
  }

  const user_data: Record<string, string> = {};
  if (input.allowUserData && input.userData) {
    if (input.userData.email) user_data.em = sha256(input.userData.email);
    if (input.userData.phone) user_data.ph = sha256(normalizePhone(input.userData.phone));
    if (input.userData.clientIp) user_data.client_ip_address = input.userData.clientIp;
    if (input.userData.userAgent) user_data.client_user_agent = input.userData.userAgent;
    if (input.userData.fbp) user_data.fbp = input.userData.fbp;
    if (input.userData.fbc) user_data.fbc = input.userData.fbc;
    if (input.userData.externalId) user_data.external_id = sha256(input.userData.externalId);
  }

  if (!input.allowUserData && Object.keys(user_data).length === 0) {
    // Still allowed to send anonymous event without user_data
  }

  const payload = {
    data: [
      {
        event_name: input.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        event_source_url: input.eventSourceUrl,
        action_source: "website",
        user_data,
        custom_data: input.customData || {},
      },
    ],
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    if (!res.ok) {
      const text = await res.text();
      console.error("[meta-capi] failed", res.status, text.slice(0, 300));
      return { ok: false, skipped: "http_error" };
    }
    return { ok: true };
  } catch (err) {
    console.error("[meta-capi] error", err);
    return { ok: false, skipped: "network" };
  }
}
