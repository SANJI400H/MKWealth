"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_SECONDS,
  CONSENT_WORDING_VERSION,
  applyGtagConsent,
  defaultConsentState,
  impliedConsentAllowed,
  isStrictConsentRegion,
  parseConsentCookie,
  serializeConsentCookie,
  type ConsentState,
} from "@/lib/consent";
import { getOrCreateVisitorId } from "@/lib/visitor";

type Props = {
  /** Open settings panel from footer without waiting for first-visit banner */
  forceOpen?: boolean;
};

function writeConsent(state: ConsentState) {
  const secure = typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${serializeConsentCookie(state)}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  applyGtagConsent(state);
  getOrCreateVisitorId();
  window.dispatchEvent(new CustomEvent("mk:consent", { detail: state }));
}

export default function ConsentBanner({ forceOpen = false }: Props) {
  const [visible, setVisible] = useState(false);
  const [country, setCountry] = useState<string>("XX");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/geo");
        const data = (await res.json()) as { country?: string };
        if (!cancelled) setCountry((data.country || "XX").toUpperCase());
      } catch {
        if (!cancelled) setCountry("XX");
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const existing = parseConsentCookie(
      document.cookie.match(/(?:^|; )mk_consent=([^;]*)/)?.[1] ?? null,
    );
    if (forceOpen) {
      setVisible(true);
      return;
    }
    if (existing && existing.method !== "unset") {
      applyGtagConsent(existing);
      setVisible(false);
      return;
    }
    const strict = isStrictConsentRegion(country);
    if (!strict && impliedConsentAllowed()) {
      // Notice still shown; load only after accept or continued use is owner-config — show banner.
      setVisible(true);
      return;
    }
    setVisible(true);
  }, [ready, country, forceOpen]);

  useEffect(() => {
    const open = () => setVisible(true);
    window.addEventListener("mk:open-cookie-settings", open);
    return () => window.removeEventListener("mk:open-cookie-settings", open);
  }, []);

  const acceptAll = useCallback(() => {
    const state: ConsentState = {
      ...defaultConsentState(),
      analytics: true,
      marketing: true,
      method: "accept_all",
      wordingVersion: CONSENT_WORDING_VERSION,
      updatedAt: new Date().toISOString(),
    };
    writeConsent(state);
    setVisible(false);
  }, []);

  const rejectAll = useCallback(() => {
    const state: ConsentState = {
      ...defaultConsentState(),
      analytics: false,
      marketing: false,
      method: "reject_all",
      wordingVersion: CONSENT_WORDING_VERSION,
      updatedAt: new Date().toISOString(),
    };
    writeConsent(state);
    setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-[80] border-t border-line bg-paper/95 p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md sm:p-5"
    >
      <div className="mx-auto flex max-w-content flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          <p className="font-semibold text-ink">Cookies and measurement</p>
          <p className="mt-1">
            We use strictly necessary cookies to run the site and handle enquiries. Analytics and
            marketing cookies help us understand visits and measure campaigns — only with your
            permission in the UK/EU/Switzerland. See our{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={rejectAll}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-ink hover:border-ink"
          >
            Reject all
          </button>
          <button
            type="button"
            onClick={acceptAll}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-maroon px-5 text-sm font-semibold text-white hover:bg-maroon/90"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}

export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("mk:open-cookie-settings"));
  }
}
