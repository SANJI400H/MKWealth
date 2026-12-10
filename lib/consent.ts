/**
 * First-party consent store + Google Consent Mode v2 helpers.
 * Wording version bumps whenever banner copy changes (record in consents table).
 */

export const CONSENT_COOKIE = "mk_consent";
export const CONSENT_WORDING_VERSION = "2026-11-28.1";
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 6 months

export type ConsentCategory = "necessary" | "analytics" | "marketing";

export type ConsentState = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  wordingVersion: string;
  updatedAt: string;
  /** How the choice was made */
  method: "accept_all" | "reject_all" | "custom" | "implied" | "unset";
};

const EEA_PLUS = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE", "IS", "LI", "NO", "GB", "CH",
]);

export function isStrictConsentRegion(countryCode: string | null | undefined): boolean {
  if (process.env.CONSENT_STRICT_ALL === "true") return true;
  const cc = (countryCode || "").toUpperCase();
  if (!cc || cc === "XX" || cc === "T1") {
    // Unknown / Tor / local: treat as strict to be safe
    return true;
  }
  return EEA_PLUS.has(cc);
}

export function impliedConsentAllowed(): boolean {
  return process.env.CONSENT_IMPLIED_OUTSIDE_EU === "true";
}

export function defaultConsentState(): ConsentState {
  return {
    necessary: true,
    analytics: false,
    marketing: false,
    wordingVersion: CONSENT_WORDING_VERSION,
    updatedAt: new Date().toISOString(),
    method: "unset",
  };
}

export function parseConsentCookie(raw: string | undefined | null): ConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>;
    if (typeof parsed.analytics !== "boolean" || typeof parsed.marketing !== "boolean") return null;
    return {
      necessary: true,
      analytics: parsed.analytics,
      marketing: parsed.marketing,
      wordingVersion: parsed.wordingVersion || CONSENT_WORDING_VERSION,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
      method: parsed.method || "custom",
    };
  } catch {
    return null;
  }
}

export function serializeConsentCookie(state: ConsentState): string {
  return encodeURIComponent(JSON.stringify(state));
}

/** Server side: has this request's browser opted in to marketing (Meta) tracking? */
export function marketingConsentFromCookieHeader(cookieHeader: string | null | undefined): boolean {
  const raw = cookieHeader?.match(/(?:^|;\s*)mk_consent=([^;]*)/)?.[1];
  return consentAllows(parseConsentCookie(raw), "marketing");
}

export function consentAllows(state: ConsentState | null, category: "analytics" | "marketing"): boolean {
  if (!state || state.method === "unset") return false;
  return Boolean(state[category]);
}

/** Inline snippet: defaults denied before any tags. Safe to inject in <head>. */
export function consentModeDefaultScript(): string {
  return `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500
    });
  `;
}

export function applyGtagConsent(state: ConsentState) {
  if (typeof window === "undefined") return;
  const gtag = window.gtag;
  if (!gtag) return;
  gtag("consent", "update", {
    analytics_storage: state.analytics ? "granted" : "denied",
    ad_storage: state.marketing ? "granted" : "denied",
    ad_user_data: state.marketing ? "granted" : "denied",
    ad_personalization: state.marketing ? "granted" : "denied",
  });
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}
