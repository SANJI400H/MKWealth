/**
 * Strategy session manual approval (Morgan books Meet after approve).
 *
 * The emailed link carries a signed token for ONE lead, never the secret
 * itself. Tokens expire after SESSION_ACTION_TTL_SEC and only work for the
 * lead they were minted for.
 */

import { fromBase64Url, requiredSecret, sign, toBase64Url, verifySigned } from "@/lib/signing";

export const SESSION_ACTION_TTL_SEC = 60 * 60 * 24 * 14;

const LEAD_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SessionAction = { leadId: string | null; email: string };

function secret(): string | null {
  return requiredSecret("SESSION_GRANT_SECRET");
}

export async function createSessionActionToken(
  input: SessionAction,
  nowMs: number = Date.now(),
): Promise<string | null> {
  const key = secret();
  const email = input.email.trim().toLowerCase();
  if (!key || !email.includes("@") || email.includes("|")) return null;
  if (input.leadId && !LEAD_ID_PATTERN.test(input.leadId)) return null;
  const exp = Math.floor(nowMs / 1000) + SESSION_ACTION_TTL_SEC;
  const payload = `${input.leadId ?? "-"}|${email}|${exp}`;
  const encoded = toBase64Url(new TextEncoder().encode(payload));
  return `${encoded}.${await sign(`session-action:${encoded}`, key)}`;
}

export async function verifySessionActionToken(
  token: string | null | undefined,
  nowMs: number = Date.now(),
): Promise<SessionAction | null> {
  const key = secret();
  if (!key || !token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0 || dot !== token.lastIndexOf(".")) return null;
  const encoded = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!(await verifySigned(`session-action:${encoded}`, signature, key))) return null;

  let payload: string;
  try {
    payload = new TextDecoder().decode(fromBase64Url(encoded));
  } catch {
    return null;
  }
  const [leadId, email, expRaw] = payload.split("|");
  const exp = Number(expRaw);
  if (!email || !email.includes("@") || !Number.isFinite(exp) || exp * 1000 < nowMs) return null;
  if (leadId !== "-" && !LEAD_ID_PATTERN.test(leadId ?? "")) return null;
  return { leadId: leadId === "-" ? null : leadId!, email };
}
