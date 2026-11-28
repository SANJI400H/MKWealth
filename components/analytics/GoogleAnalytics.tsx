"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { consentAllows, parseConsentCookie } from "@/lib/consent";
import { siteConfig } from "@/lib/site-config";

/** Loads gtag.js when GA4 ID is set and analytics consent is granted. */
export default function GoogleAnalytics() {
  const id = siteConfig.gaMeasurementId;
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const read = () => {
      const raw = document.cookie.match(/(?:^|; )mk_consent=([^;]*)/)?.[1] ?? null;
      setAllowed(consentAllows(parseConsentCookie(raw), "analytics"));
    };
    read();
    window.addEventListener("mk:consent", read);
    return () => window.removeEventListener("mk:consent", read);
  }, []);

  if (!id || !allowed) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${id}', { anonymize_ip: true, send_page_view: false });
        `}
      </Script>
    </>
  );
}
