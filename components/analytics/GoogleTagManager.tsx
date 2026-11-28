"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { consentAllows, parseConsentCookie } from "@/lib/consent";
import { siteConfig } from "@/lib/site-config";

/**
 * GTM container. Loads after analytics consent so tags inside the container
 * still respect Consent Mode defaults set in the root layout.
 */
export default function GoogleTagManager() {
  const id = siteConfig.gtmId;
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const read = () => {
      const raw = document.cookie.match(/(?:^|; )mk_consent=([^;]*)/)?.[1] ?? null;
      const consent = parseConsentCookie(raw);
      setAllowed(consentAllows(consent, "analytics") || consentAllows(consent, "marketing"));
    };
    read();
    window.addEventListener("mk:consent", read);
    return () => window.removeEventListener("mk:consent", read);
  }, []);

  if (!id || !allowed) return null;

  return (
    <Script id="gtm-init" strategy="afterInteractive">
      {`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${id}');
      `}
    </Script>
  );
}

/** GTM noscript fallback — place immediately after `<body>` opens. */
export function GoogleTagManagerNoscript() {
  const id = siteConfig.gtmId;
  if (!id) return null;

  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${id}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}
