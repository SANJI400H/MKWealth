/**
 * Server check for Cloudflare Turnstile (the invisible "are you human" check on public forms).
 * Off until TURNSTILE_SECRET_KEY is set, so local development works without it.
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const TURNSTILE_ERROR = "Please tick \"Verify you are human\" above the button, then submit again.";

export function turnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

export type TurnstileVerdict = "passed" | "failed" | "off";

/**
 * "passed", "failed" (no token or Cloudflare said no), or "off" (no secret configured,
 * or Cloudflare unreachable, in which case the request is not held against the visitor).
 */
export async function verifyTurnstile(token: unknown, ip: string | null): Promise<TurnstileVerdict> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return "off";
  if (typeof token !== "string" || !token || token.length > 2048) {
    console.warn("[turnstile] no token");
    return "failed";
  }
  try {
    const form = new URLSearchParams({ secret, response: token });
    if (ip) form.set("remoteip", ip);
    const res = await fetch(VERIFY_URL, { method: "POST", body: form, signal: AbortSignal.timeout(5000) });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (data.success) return "passed";
    console.warn("[turnstile] rejected", data["error-codes"]?.join(",") ?? "");
    return "failed";
  } catch (error) {
    console.error("[turnstile] verify failed, allowing", error instanceof Error ? error.message : error);
    return "off";
  }
}

/**
 * Hard check, for the newsletter-only form (its job is to email whatever address is typed).
 * Lead forms use verifyTurnstile instead and never turn a real enquiry away.
 */
export async function checkTurnstile(token: unknown, ip: string | null): Promise<Response | null> {
  const verdict = await verifyTurnstile(token, ip);
  return verdict === "failed" ? Response.json({ error: TURNSTILE_ERROR }, { status: 400 }) : null;
}
