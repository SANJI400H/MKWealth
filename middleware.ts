import { NextResponse, type NextRequest } from "next/server";

/**
 * Guide property can live on a dedicated host (e.g. guide.morgankaiser.com).
 * - On the guide host: only /guide* and needed APIs/assets; other paths → main site.
 * - On the main host: /guide redirects to NEXT_PUBLIC_GUIDE_URL when configured (keeps library off the main nav experience).
 */
const MAX_API_BODY_BYTES = 64 * 1024;
const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Cheap checks for state-changing API calls: refuse oversized bodies and
 * cross-site form posts (the Origin must be this site).
 */
function guardApiWrite(request: NextRequest, host: string, siteUrl: string, guideUrl?: string) {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_API_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }
  const origin = request.headers.get("origin");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      /* "null" or malformed: refused below */
    }
    const allowed = new Set([host, new URL(siteUrl).host]);
    allowed.add(new URL(siteUrl).host.replace(/^www\./, ""));
    if (guideUrl) allowed.add(new URL(guideUrl).host);
    if (!originHost || !allowed.has(originHost)) {
      return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
    }
  }
  return null;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase() ?? "";
  const { pathname } = request.nextUrl;
  const guideUrl = process.env.NEXT_PUBLIC_GUIDE_URL?.replace(/\/$/, "");
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.morgankaiser.com").replace(/\/$/, "");

  if (pathname.startsWith("/api/") && UNSAFE_METHODS.has(request.method)) {
    const refused = guardApiWrite(request, host, siteUrl, guideUrl);
    if (refused) return refused;
  }

  const isGuideHost =
    Boolean(guideUrl) &&
    (host.startsWith("guide.") ||
      host === new URL(guideUrl!).host ||
      host === `www.${new URL(guideUrl!).host}`);

  if (isGuideHost) {
    if (pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/guide";
      return NextResponse.rewrite(url);
    }

    const allowed =
      pathname.startsWith("/guide") ||
      pathname.startsWith("/api/guide") ||
      pathname.startsWith("/api/lead") ||
      pathname.startsWith("/api/events") ||
      pathname.startsWith("/api/geo") ||
      pathname.startsWith("/_next") ||
      pathname.startsWith("/images") ||
      pathname === "/favicon.ico" ||
      pathname === "/robots.txt";
    if (!allowed) {
      return NextResponse.redirect(new URL("/", siteUrl));
    }
    return NextResponse.next();
  }

  // Main site: send /guide traffic to the guide subdomain when configured
  if (guideUrl && (pathname === "/guide" || pathname.startsWith("/guide/"))) {
    const target = new URL(pathname + request.nextUrl.search, guideUrl);
    return NextResponse.redirect(target);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
