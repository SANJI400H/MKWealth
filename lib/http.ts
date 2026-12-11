/**
 * Request-body reading with a hard byte cap. `request.json()` buffers whatever
 * arrives (a chunked upload has no Content-Length for the proxy to check), so
 * every API route reads through here instead.
 */

export const MAX_JSON_BYTES = 32 * 1024;

export class BodyTooLargeError extends Error {}

export async function readBodyText(request: Request, maxBytes = MAX_JSON_BYTES): Promise<string> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) throw new BodyTooLargeError();
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

/** Parsed JSON object, or a ready-made 400/413 Response. */
export async function readJsonBody(
  request: Request,
  maxBytes = MAX_JSON_BYTES,
): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; response: Response }> {
  let text: string;
  try {
    text = await readBodyText(request, maxBytes);
  } catch (error) {
    const tooLarge = error instanceof BodyTooLargeError;
    return {
      ok: false,
      response: Response.json(
        { error: tooLarge ? "Request too large." : "Invalid request body." },
        { status: tooLarge ? 413 : 400 },
      ),
    };
  }
  try {
    const parsed: unknown = JSON.parse(text || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    return { ok: true, body: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, response: Response.json({ error: "Invalid request body." }, { status: 400 }) };
  }
}

/** Form posts (confirm/unsubscribe/grant) are tiny; cap them the same way. */
export async function readFormBody(request: Request, maxBytes = 8 * 1024): Promise<URLSearchParams | null> {
  try {
    return new URLSearchParams(await readBodyText(request, maxBytes));
  } catch {
    return null;
  }
}
