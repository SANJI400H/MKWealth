/**
 * Server check for Cloudflare Turnstile (the invisible "are you human" check on public forms).
 * Off until TURNSTILE_SECRET_KEY is set, so local development works without it.
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const TURNSTILE_ERROR = "Please tick \"Verify you are human\" above the button, then submit again.";

export function turnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

/** null when the request may go ahead, else a ready-made 400 Response. */
export async function checkTurnstile(token: unknown, ip: string | null): Promise<Response | null> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return null;
  if (typeof token !== "string" || !token || token.length > 2048) {
    return Response.json({ error: TURNSTILE_ERROR }, { status: 400 });
  }
  try {
    const form = new URLSearchParams({ secret, response: token });
    if (ip) form.set("remoteip", ip);
    const res = await fetch(VERIFY_URL, { method: "POST", body: form, signal: AbortSignal.timeout(5000) });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (data.success) return null;
    console.warn("[turnstile] rejected", data["error-codes"]?.join(",") ?? "");
    return Response.json({ error: TURNSTILE_ERROR }, { status: 400 });
  } catch (error) {
    // Cloudflare unreachable: let the lead through rather than lose it. Rate limits still apply.
    console.error("[turnstile] verify failed, allowing", error instanceof Error ? error.message : error);
    return null;
  }
}
