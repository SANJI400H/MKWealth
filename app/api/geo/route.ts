import { NextResponse, type NextRequest } from "next/server";
import { RATE_LIMITS, rateLimited } from "@/lib/rate-limit";

/** Country for consent region logic. Prefers Cloudflare CF-IPCountry. */
export async function GET(request: NextRequest) {
  const limited = rateLimited(request, RATE_LIMITS.read);
  if (limited) return limited;
  const country =
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-vercel-ip-country") ||
    "XX";

  return NextResponse.json(
    { country: country.toUpperCase() },
    {
      headers: {
        "Cache-Control": "private, max-age=300",
      },
    },
  );
}
