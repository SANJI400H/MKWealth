/**
 * First-party visitor identity, durable attribution, and short journey store.
 */

import { CONSENT_COOKIE, parseConsentCookie, consentAllows } from "@/lib/consent";

export const VID_COOKIE = "mk_vid";
export const ATTR_COOKIE = "mk_attr";
export const VID_MAX_AGE_SECONDS = 60 * 60 * 24 * 400;
export const ATTR_MAX_AGE_SECONDS = 60 * 60 * 24 * 90;
const JOURNEY_KEY = "mk_journey_v1";
const ORIGIN_HINT_KEY = "mk_origin_hint";
const LEGACY_ATTR_KEY = "mk_attribution";

export type TouchPoint = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  fbclid?: string;
  msclkid?: string;
  ttclid?: string;
  li_fat_id?: string;
  referrer?: string;
  landing_page?: string;
  timestamp?: string;
};

export type AttributionBundle = {
  first: TouchPoint;
  last: TouchPoint;
};

export type JourneyState = {
  pages: { path: string; at: string }[];
  projects: Record<string, number>;
  shortlist: string[];
};

export type OriginHint = {
  from: string;
  project?: string;
};

function vidRequiresConsent(): boolean {
  return process.env.NEXT_PUBLIC_VID_REQUIRES_CONSENT === "true" || process.env.VID_REQUIRES_CONSENT === "true";
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAge: number) {
  if (typeof document === "undefined") return;
  const secure = typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `vid_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function canSetVid(): boolean {
  if (!vidRequiresConsent()) return true;
  const consent = parseConsentCookie(readCookie(CONSENT_COOKIE) ?? undefined);
  return consentAllows(consent, "analytics") || consentAllows(consent, "marketing");
}

export function getOrCreateVisitorId(): string | null {
  if (typeof window === "undefined") return null;
  const existing = readCookie(VID_COOKIE);
  if (existing) return existing;
  if (!canSetVid()) return null;
  const id = uuid();
  writeCookie(VID_COOKIE, id, VID_MAX_AGE_SECONDS);
  return id;
}

function emptyTouch(): TouchPoint {
  return {};
}

function hasCampaignSignal(t: TouchPoint): boolean {
  return Boolean(
    t.utm_source ||
      t.utm_medium ||
      t.utm_campaign ||
      t.utm_content ||
      t.utm_term ||
      t.gclid ||
      t.gbraid ||
      t.wbraid ||
      t.fbclid ||
      t.msclkid ||
      t.ttclid ||
      t.li_fat_id ||
      t.referrer,
  );
}

function touchFromLocation(): TouchPoint {
  const params = new URLSearchParams(window.location.search);
  const ref = document.referrer || "";
  let externalReferrer: string | undefined;
  try {
    if (ref) {
      const r = new URL(ref);
      if (r.host !== window.location.host) externalReferrer = ref;
    }
  } catch {
    externalReferrer = undefined;
  }

  return {
    utm_source: params.get("utm_source") ?? undefined,
    utm_medium: params.get("utm_medium") ?? undefined,
    utm_campaign: params.get("utm_campaign") ?? undefined,
    utm_content: params.get("utm_content") ?? undefined,
    utm_term: params.get("utm_term") ?? undefined,
    gclid: params.get("gclid") ?? undefined,
    gbraid: params.get("gbraid") ?? undefined,
    wbraid: params.get("wbraid") ?? undefined,
    fbclid: params.get("fbclid") ?? undefined,
    msclkid: params.get("msclkid") ?? undefined,
    ttclid: params.get("ttclid") ?? undefined,
    li_fat_id: params.get("li_fat_id") ?? undefined,
    referrer: externalReferrer,
    landing_page: window.location.pathname,
    timestamp: new Date().toISOString(),
  };
}

function readAttrCookie(): AttributionBundle | null {
  const raw = readCookie(ATTR_COOKIE);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AttributionBundle;
  } catch {
    return null;
  }
}

function migrateLegacySessionAttr(): AttributionBundle | null {
  try {
    const raw = sessionStorage.getItem(LEGACY_ATTR_KEY);
    if (!raw) return null;
    const legacy = JSON.parse(raw) as Record<string, string | undefined>;
    const touch: TouchPoint = {
      utm_source: legacy.firstSource || legacy.latestSource,
      utm_medium: legacy.firstMedium,
      utm_campaign: legacy.firstCampaign || legacy.latestCampaign,
      utm_content: legacy.firstContent,
      landing_page: legacy.landingPage,
      timestamp: legacy.timestamp,
    };
    return { first: touch, last: touch };
  } catch {
    return null;
  }
}

export function readAttribution(): AttributionBundle {
  return readAttrCookie() || migrateLegacySessionAttr() || { first: emptyTouch(), last: emptyTouch() };
}

/** Capture first/last touch from the current URL + referrer. */
export function captureTouchFromLocation(): AttributionBundle {
  if (typeof window === "undefined") return { first: emptyTouch(), last: emptyTouch() };

  const incoming = touchFromLocation();
  let bundle = readAttrCookie() || migrateLegacySessionAttr() || { first: emptyTouch(), last: emptyTouch() };

  if (!hasCampaignSignal(bundle.first) && hasCampaignSignal(incoming)) {
    bundle = { ...bundle, first: { ...incoming } };
  } else if (!bundle.first.landing_page) {
    // Direct first visit: still record where and when it started.
    bundle = { ...bundle, first: { ...incoming } };
  }

  if (hasCampaignSignal(incoming)) {
    bundle = { ...bundle, last: { ...incoming } };
  } else if (!bundle.last.landing_page) {
    bundle = {
      ...bundle,
      last: {
        ...bundle.last,
        landing_page: incoming.landing_page,
        timestamp: incoming.timestamp,
        referrer: incoming.referrer || bundle.last.referrer,
      },
    };
  }

  writeCookie(ATTR_COOKIE, JSON.stringify(bundle), ATTR_MAX_AGE_SECONDS);
  return bundle;
}

function readJourney(): JourneyState {
  if (typeof window === "undefined") return { pages: [], projects: {}, shortlist: [] };
  try {
    const raw = localStorage.getItem(JOURNEY_KEY);
    if (!raw) return { pages: [], projects: {}, shortlist: [] };
    return JSON.parse(raw) as JourneyState;
  } catch {
    return { pages: [], projects: {}, shortlist: [] };
  }
}

function writeJourney(state: JourneyState) {
  try {
    localStorage.setItem(JOURNEY_KEY, JSON.stringify(state));
  } catch {
    /* quota / private mode */
  }
}

export function recordPageView(path: string) {
  const state = readJourney();
  state.pages = [{ path, at: new Date().toISOString() }, ...state.pages].slice(0, 30);
  writeJourney(state);
}

export function recordProjectView(slug: string) {
  const state = readJourney();
  state.projects[slug] = (state.projects[slug] || 0) + 1;
  writeJourney(state);
}

export function getJourney(): JourneyState {
  return readJourney();
}

export function setOriginHint(hint: OriginHint) {
  try {
    sessionStorage.setItem(ORIGIN_HINT_KEY, JSON.stringify(hint));
  } catch {
    /* ignore */
  }
}

export function consumeOriginHint(): OriginHint | null {
  try {
    const raw = sessionStorage.getItem(ORIGIN_HINT_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(ORIGIN_HINT_KEY);
    return JSON.parse(raw) as OriginHint;
  } catch {
    return null;
  }
}

export function peekOriginHint(): OriginHint | null {
  try {
    const raw = sessionStorage.getItem(ORIGIN_HINT_KEY);
    return raw ? (JSON.parse(raw) as OriginHint) : null;
  } catch {
    return null;
  }
}
