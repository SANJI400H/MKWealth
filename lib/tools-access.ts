/** HttpOnly cookie unlocking Tools calculators for ~90 days. */

import { requiredSecret, sign, verifySigned } from "@/lib/signing";

export { cookieShouldBeSecure } from "@/lib/signing";

export const TOOLS_ACCESS_COOKIE = "mk_tools_access";
export const TOOLS_ACCESS_MAX_AGE_SEC = 60 * 60 * 24 * 90;

const SOURCES_THAT_UNLOCK = new Set(["tools", "guide-gate", "calculator"]);

function getSecret(): string | null {
  return requiredSecret("TOOLS_ACCESS_SECRET");
}

/** Create signed cookie value `exp.signature`. */
export async function createToolsAccessToken(): Promise<string | null> {
  const secret = getSecret();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + TOOLS_ACCESS_MAX_AGE_SEC;
  const payload = String(exp);
  const signature = await sign(payload, secret);
  return `${payload}.${signature}`;
}

export async function verifyToolsAccessCookie(value: string | undefined | null): Promise<boolean> {
  if (!value) return false;
  const secret = getSecret();
  if (!secret) return false;

  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  if (!(await verifySigned(payload, signature, secret))) return false;

  const exp = Number(payload);
  if (!Number.isFinite(exp) || exp * 1000 < Date.now()) return false;
  return true;
}

export function shouldUnlockToolsForLeadSource(source: string): boolean {
  return SOURCES_THAT_UNLOCK.has(source);
}

export function toolsAccessCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: TOOLS_ACCESS_MAX_AGE_SEC,
  };
}
