/**
 * In-memory fixed-window rate limiter for the public form endpoints.
 *
 * Production runs one app container, so per-process memory is enough. The
 * client IP comes from Cloudflare's CF-Connecting-IP header: the server's
 * firewall only accepts Cloudflare, so that header cannot be forged.
 */

type Bucket = { count: number; resetAt: number };

export type RateLimitRule = { name: string; limit: number; windowMs: number };

export const RATE_LIMITS = {
  /** Lead forms: each submission saves a row and sends email. */
  lead: { name: "lead", limit: 5, windowMs: 10 * 60_000 },
  /** Newsletter signups send a confirmation email to the address given. */
  subscribe: { name: "subscribe", limit: 5, windowMs: 10 * 60_000 },
  /** Confirm button clicks (cheap token lookups). */
  confirm: { name: "confirm", limit: 20, windowMs: 10 * 60_000 },
  /** One-click unsubscribes arrive from a few mail-provider IPs: keep this generous. */
  unsubscribe: { name: "unsubscribe", limit: 300, windowMs: 60_000 },
  /** First-party analytics beacons. */
  events: { name: "events", limit: 120, windowMs: 60_000 },
  /** Guide video playlists and segments (a 7-film series is a few hundred segments). */
  media: { name: "media", limit: 600, windowMs: 60_000 },
  /** Guide watch-progress pings. */
  watch: { name: "watch", limit: 40, windowMs: 60_000 },
  /** Morgan's approve / reject / send-Meet links. */
  sessionAction: { name: "session-action", limit: 20, windowMs: 10 * 60_000 },
  /** Small read-only JSON endpoints (geo, guide catalogue). */
  read: { name: "read", limit: 120, windowMs: 60_000 },
} satisfies Record<string, RateLimitRule>;

const MAX_KEYS = 20_000;
const buckets = new Map<string, Bucket>();

export function clientIp(headers: Headers): string {
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  // Production only ever sees Cloudflare traffic, so X-Forwarded-For (which a client can set)
  // is trusted for local development only.
  if (process.env.NODE_ENV === "production") return "no-cf";
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "unknown";
}

/**
 * Rate-limit key for an address. One IPv6 customer usually holds a whole /64, so
 * limiting single IPv6 addresses would let them rotate through billions of keys.
 */
export function limitKey(ip: string): string {
  if (!ip.includes(":")) return ip;
  const head = ip.split("::")[0] ?? "";
  const groups = head.split(":").filter(Boolean);
  const full = ip.includes("::") ? [...groups, "0", "0", "0", "0"] : ip.split(":");
  return `${full.slice(0, 4).join(":").toLowerCase()}::/64`;
}

function prune(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  // Still too many live keys: drop the oldest so memory stays bounded.
  while (buckets.size >= MAX_KEYS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

/** Counts one hit. Returns seconds to wait when the limit is exceeded, else null. */
export function hit(rule: RateLimitRule, key: string, now: number = Date.now()): number | null {
  const id = `${rule.name}:${key}`;
  let bucket = buckets.get(id);
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) prune(now);
    bucket = { count: 0, resetAt: now + rule.windowMs };
    buckets.set(id, bucket);
  }
  bucket.count += 1;
  if (bucket.count > rule.limit) return Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  return null;
}

/** For route handlers: a 429 Response when the caller is over the limit, else null. */
export function rateLimited(request: Request, rule: RateLimitRule): Response | null {
  const retryAfter = hit(rule, limitKey(clientIp(request.headers)));
  if (retryAfter === null) return null;
  return new Response(JSON.stringify({ error: "Too many requests. Please try again later." }), {
    status: 429,
    headers: { "Content-Type": "application/json", "Retry-After": String(retryAfter) },
  });
}

/** Test helper. */
export function resetRateLimits() {
  buckets.clear();
}
