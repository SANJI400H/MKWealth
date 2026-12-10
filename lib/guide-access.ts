/**
 * Access to the Investor Guide library (videos / PDFs). Separate from the calculator Tools gate.
 *
 * Qualifying on /guide unlocks the library straight away (see app/api/guide/request).
 * The cookie is bound to the saved lead, and lib/guide-session.ts re-checks that
 * lead, so marking it "rejected" or "lost" in Supabase revokes access.
 */

import { requiredSecret, sign, verifySigned } from "@/lib/signing";

export { cookieShouldBeSecure } from "@/lib/signing";

export const GUIDE_ACCESS_COOKIE = "mk_guide_access";
export const GUIDE_ACCESS_MAX_AGE_SEC = 60 * 60 * 24 * 90;

function getSecret(): string | null {
  return requiredSecret("GUIDE_ACCESS_SECRET");
}

const LEAD_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Cookie is bound to one saved lead. An unbound or expired token does not unlock. */
export async function createGuideAccessToken(leadId: string): Promise<string | null> {
  const secret = getSecret();
  if (!secret || !LEAD_ID_PATTERN.test(leadId)) return null;
  const exp = Math.floor(Date.now() / 1000) + GUIDE_ACCESS_MAX_AGE_SEC;
  const payload = `${leadId}|${exp}`;
  const signature = await sign(`guide:${payload}`, secret);
  return `${payload}.${signature}`;
}

export async function readGuideAccess(
  value: string | undefined | null,
): Promise<{ leadId: string } | null> {
  if (!value) return null;
  const secret = getSecret();
  if (!secret) return null;
  const lastDot = value.lastIndexOf(".");
  if (lastDot <= 0) return null;
  const payload = value.slice(0, lastDot);
  const signature = value.slice(lastDot + 1);
  if (!(await verifySigned(`guide:${payload}`, signature, secret))) return null;
  const sep = payload.lastIndexOf("|");
  if (sep <= 0) return null;
  const leadId = payload.slice(0, sep);
  const exp = Number(payload.slice(sep + 1));
  if (!LEAD_ID_PATTERN.test(leadId) || !Number.isFinite(exp) || exp * 1000 < Date.now()) return null;
  return { leadId };
}

export async function verifyGuideAccessCookie(value: string | undefined | null): Promise<boolean> {
  return (await readGuideAccess(value)) !== null;
}

export function guideAccessCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: GUIDE_ACCESS_MAX_AGE_SEC,
  };
}
