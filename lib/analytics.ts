/**
 * Single client egress for analytics events.
 * Destinations: GA4 (gtag), GTM dataLayer, Meta Pixel (when marketing consent), first-party /api/events.
 */

import { applyGtagConsent, consentAllows, CONSENT_COOKIE, parseConsentCookie } from "@/lib/consent";
import { newEventId } from "@/lib/analytics-ids";
import { siteConfig } from "@/lib/site-config";
import {
  captureTouchFromLocation,
  getJourney,
  getOrCreateVisitorId,
  readAttribution,
  recordPageView,
  type TouchPoint,
} from "@/lib/visitor";

export { newEventId } from "@/lib/analytics-ids";

export type AnalyticsEvent =
  | "page_view"
  | "project_view"
  | "project_section_view"
  | "gallery_open"
  | "floorplan_open"
  | "currency_change"
  | "shortlist_add"
  | "shortlist_remove"
  | "gate_view"
  | "gate_submit"
  | "enquiry_start"
  | "enquiry_submit"
  | "whatsapp_click"
  | "book_session_click"
  | "session_request"
  | "session_booked"
  | "calculator_start"
  | "calculator_complete"
  | "report_download"
  | "guide_lead"
  | "guide_download"
  | "guide_qualify_step"
  | "guide_video_start"
  | "guide_video_progress"
  | "guide_complete"
  | "analyse_start"
  | "analyse_submit"
  | "worksheet_lead"
  | "case_study_view"
  | "view_area"
  | "view_developer"
  | "view_insight"
  | "watch_video"
  | "newsletter_signup"
  | "lead_score_signal"
  | "scroll_depth"
  | "outbound_click"
  | "form_error";

export type AnalyticsProps = Record<string, string | number | boolean | undefined>;

const META_LEAD_EVENTS = new Set<AnalyticsEvent>([
  "guide_lead",
  "analyse_submit",
  "newsletter_signup",
  "session_request",
  "worksheet_lead",
  "gate_submit",
  "enquiry_submit",
]);

const META_SCHEDULE_EVENTS = new Set<AnalyticsEvent>(["session_booked"]);
const META_CONTACT_EVENTS = new Set<AnalyticsEvent>(["whatsapp_click"]);
const META_VIEW_EVENTS = new Set<AnalyticsEvent>(["project_view"]);
const META_WISHLIST_EVENTS = new Set<AnalyticsEvent>(["shortlist_add"]);

function readConsent() {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )mk_consent=([^;]*)/);
  return parseConsentCookie(match ? match[1] : null);
}

function pageType(path: string): string {
  if (path === "/") return "home";
  if (path.startsWith("/invest/")) return "project_or_invest";
  if (path.startsWith("/guide")) return "guide";
  if (path.startsWith("/strategy-session")) return "session";
  if (path.startsWith("/calculators") || path.startsWith("/tools")) return "tools";
  if (path.startsWith("/areas")) return "area";
  if (path.startsWith("/developers")) return "developer";
  return "other";
}

/** @deprecated Prefer captureTouchFromLocation from lib/visitor — kept for AttributionCapture. */
export function captureAttributionFromUrl() {
  captureTouchFromLocation();
  getOrCreateVisitorId();
}

export type Attribution = {
  firstSource?: string;
  firstMedium?: string;
  firstCampaign?: string;
  firstContent?: string;
  latestSource?: string;
  latestCampaign?: string;
  landingPage?: string;
  timestamp?: string;
  /** Referring site on the visit that started the session ("" = direct or unknown). */
  referrer?: string;
  /** Ad click IDs (gclid, fbclid, msclkid…) and UTMs for first and latest touch. */
  first?: TouchPoint;
  last?: TouchPoint;
  visitorId?: string;
  pagesViewed?: number;
};

/** Everything known about where this visitor came from, sent with each lead. */
export function getAttribution(): Attribution {
  const bundle = readAttribution();
  const journey = getJourney();
  return {
    firstSource: bundle.first.utm_source,
    firstMedium: bundle.first.utm_medium,
    firstCampaign: bundle.first.utm_campaign,
    firstContent: bundle.first.utm_content,
    latestSource: bundle.last.utm_source,
    latestCampaign: bundle.last.utm_campaign,
    landingPage: bundle.first.landing_page || bundle.last.landing_page,
    timestamp: bundle.first.timestamp || bundle.last.timestamp,
    referrer: bundle.first.referrer || bundle.last.referrer || "",
    first: bundle.first,
    last: bundle.last,
    visitorId: getOrCreateVisitorId() || undefined,
    pagesViewed: journey.pages.length,
  };
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
  }
}

function postFirstParty(body: Record<string, unknown>) {
  try {
    const blob = JSON.stringify(body);
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/events", new Blob([blob], { type: "application/json" }));
      return;
    }
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: blob,
      keepalive: true,
    });
  } catch {
    /* ignore */
  }
}

export function trackPageView(path?: string) {
  const page_path = path || (typeof window !== "undefined" ? window.location.pathname : "/");
  recordPageView(page_path);
  trackEvent("page_view", { page_path, page_type: pageType(page_path) });
}

export function trackEvent(event: AnalyticsEvent, props: AnalyticsProps = {}) {
  if (typeof window === "undefined") return;

  const consent = readConsent();
  const analyticsOk = consentAllows(consent, "analytics");
  const marketingOk = consentAllows(consent, "marketing");

  const visitor_id = getOrCreateVisitorId() || undefined;
  const attribution = readAttribution();
  const journey = getJourney();
  const event_id = typeof props.event_id === "string" ? props.event_id : newEventId();
  const page_path =
    (typeof props.page_path === "string" && props.page_path) || window.location.pathname;
  const page_type =
    (typeof props.page_type === "string" && props.page_type) || pageType(page_path);

  const payload = {
    ...props,
    event_id,
    visitor_id,
    page_path,
    page_type,
    attribution_first_source: attribution.first.utm_source,
    attribution_last_source: attribution.last.utm_source,
    pages_viewed_count: journey.pages.length,
  };

  if (process.env.NODE_ENV === "development") {
    console.info("[analytics]", event, payload);
  }

  // First-party log always (site necessary processing)
  postFirstParty({
    name: event,
    visitor_id,
    event_id,
    page_path,
    props: payload,
  });

  if (analyticsOk) {
    // GA4 inside the GTM container records page views itself (enhanced measurement,
    // including in-app navigation). Send our own page_view only when GA4 is loaded
    // directly with send_page_view: false, or every view is counted twice.
    if (event !== "page_view" || siteConfig.gaMeasurementId) {
      window.gtag?.("event", event, payload);
    }
    window.dataLayer?.push({ event, ...payload });
  }

  if (marketingOk && window.fbq) {
    if (event === "page_view") {
      window.fbq("track", "PageView", { eventID: event_id });
    } else if (META_LEAD_EVENTS.has(event)) {
      window.fbq("track", "Lead", { content_name: event, eventID: event_id, ...props });
    } else if (META_SCHEDULE_EVENTS.has(event)) {
      window.fbq("track", "Schedule", { content_name: event, eventID: event_id, ...props });
    } else if (META_CONTACT_EVENTS.has(event)) {
      window.fbq("track", "Contact", { content_name: event, eventID: event_id, ...props });
    } else if (META_VIEW_EVENTS.has(event)) {
      window.fbq("track", "ViewContent", { content_name: event, eventID: event_id, ...props });
    } else if (META_WISHLIST_EVENTS.has(event)) {
      window.fbq("track", "AddToWishlist", { content_name: event, eventID: event_id, ...props });
    }
  }

  return event_id;
}

export function syncConsentToTags() {
  const consent = readConsent();
  if (!consent || consent.method === "unset") return;
  applyGtagConsent(consent);
}

// Re-export cookie name for tests
export { CONSENT_COOKIE };
