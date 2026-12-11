/**
 * HMAC-SHA256 helpers shared by every signed cookie and link.
 * Web Crypto only, so this also runs in the edge runtime.
 */

export function toBase64Url(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function sign(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return toBase64Url(signature);
}

export function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i]! ^ b[i]!;
  }
  return diff === 0;
}

export async function verifySigned(payload: string, signature: string, secret: string): Promise<boolean> {
  const expected = await sign(payload, secret);
  try {
    return timingSafeEqualBytes(fromBase64Url(signature), fromBase64Url(expected));
  } catch {
    return false;
  }
}

/**
 * Reads a required secret. There are no fallbacks to other secrets: a missing
 * secret disables the feature (fail closed). Short values are refused too.
 */
export function requiredSecret(name: string): string | null {
  const value = process.env[name]?.trim();
  if (!value || value.length < 32) {
    if (process.env.NODE_ENV === "production") {
      console.error(`${name} is missing or shorter than 32 characters; feature disabled`);
    }
    return null;
  }
  return value;
}

export function cookieShouldBeSecure(requestUrl: string) {
  try {
    const url = new URL(requestUrl);
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return false;
    // Behind Cloudflare + Caddy the app itself may see http://, but visitors are always on https.
    return url.protocol === "https:" || process.env.NODE_ENV === "production";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escape text for an HTML body or a quoted attribute. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]!);
}
