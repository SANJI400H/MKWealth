"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { consentAllows, parseConsentCookie } from "@/lib/consent";

/** Microsoft Clarity — analytics consent only; masks form fields. */
export default function Clarity() {
  const id = process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || "";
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
    <Script id="ms-clarity" strategy="afterInteractive">
      {`
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          c[a]("set","maskFormFields",true);
        })(window, document, "clarity", "script", "${id}");
      `}
    </Script>
  );
}
