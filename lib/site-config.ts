import { morganProfile } from "@/content/morgan-profile";

// Contact + social links. Prefer `.env.local` overrides (see `.env.example`).

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.morgankaiser.com").replace(/\/$/, "");

/**
 * Public booking calendar. Env wins. Empty string means the calendar is not configured.
 * A calendly.com link opens with the visitor's name and email filled in; any other link is framed as is.
 * TODO: set to Morgan's Calendly link (Google Meet as the location). Until then: the Google schedule.
 */
export const BOOKING_URL = (
  process.env.NEXT_PUBLIC_BOOKING_URL ??
  process.env.NEXT_PUBLIC_CALENDLY_URL ??
  "https://calendar.google.com/appointments/schedules/AcZssZ0vtVHhOcyykoym8P1KW-rviUeV_rLkzpQqcYkVSSE_VyYK3Pa1B1i6SeN_dzaFQ4Q8qw0YDInL"
).trim();

export const siteConfig = {
  name: morganProfile.name,
  role: morganProfile.title,
  expertiseLine: morganProfile.expertiseLine,
  philosophy: morganProfile.philosophy,
  company: morganProfile.company,
  companyRole: morganProfile.companyRole,
  location: morganProfile.location,
  siteUrl,
  locale: "en-AE",
  /** Digits only, country code first, used by wa.me links. */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "971585300329",
  /**
   * Strategy session booking URL.
   * TODO: set NEXT_PUBLIC_BOOKING_URL (or the legacy NEXT_PUBLIC_CALENDLY_URL) to Morgan's Calendly link.
   * The fallback is the schedule already configured for this site, not a placeholder.
   */
  bookingUrl: BOOKING_URL,
  /** @deprecated Use bookingUrl */
  get calendlyUrl() {
    return this.bookingUrl;
  },
  /**
   * Public Meta Pixel. Env only — no hardcoded fallback (D7 / rebuild brief).
   * Empty string disables the pixel.
   */
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "",
  /** Google Tag Manager container. Env overrides; fallback ships the live container. */
  gtmId: process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-KRVK73NN",
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "",
  clarityId: process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || "",
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://www.instagram.com/_morgankaiser_/",
    linkedin:
      process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "https://www.linkedin.com/in/morgan-kaiser-0701902b7",
    tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "https://www.tiktok.com/@_morgankaiser_",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL ?? "https://www.youtube.com/@itsmorgankaiser",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "https://www.facebook.com/share/18TWwVSoLe/",
  },
  defaultOgImage: "/images/og-default.jpg",
  /**
   * Hosted Client Portal / Private Desk.
   * Env overrides this when NEXT_PUBLIC_CLIENT_PORTAL_URL is set.
   */
  clientPortalUrl: (
    process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL || "https://client.morgankaiser.com"
  ).replace(/\/$/, ""),
  /** Dedicated Investor Guide property (subdomain). Empty = guide stays on main host path /guide. */
  guideUrl: (process.env.NEXT_PUBLIC_GUIDE_URL ?? "").replace(/\/$/, ""),
  cta: {
    strategySession: "Book Your Free Session",
    analyse: "Analyse My Investment",
    analyseSubmit: "Ask Morgan to Analyse This Investment",
    insights: "Explore Intelligence",
    guide: "Investor Resources",
    portal: "Client Portal",
    desk: "Private Desk",
  },
} as const;

export function whatsappLink(message: string): string {
  const digits = siteConfig.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function absoluteUrl(path: string): string {
  return `${siteConfig.siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
