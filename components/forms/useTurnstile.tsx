"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("turnstile script failed"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/**
 * Invisible Cloudflare Turnstile check for a form. Render `widget` inside the form; it only
 * shows something if Cloudflare wants the visitor to tick a box. Call `getToken()` on submit
 * and `reset()` afterwards (each token works once).
 */
export function useTurnstile() {
  // A state-backed ref: the widget starts whenever its box mounts (e.g. on a form's last step).
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef("");
  // Set when the check errors or can't run in this browser (privacy shields, old browsers):
  // submit straight away instead of waiting, and let the server tag the lead.
  const failed = useRef(false);

  useEffect(() => {
    if (!SITE_KEY || !container) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !window.turnstile || widgetId.current) return;
        widgetId.current = window.turnstile.render(container, {
          sitekey: SITE_KEY,
          appearance: "interaction-only",
          "refresh-expired": "auto",
          callback: (value: string) => {
            token.current = value;
            failed.current = false;
          },
          "expired-callback": () => {
            token.current = "";
          },
          "error-callback": () => {
            token.current = "";
            failed.current = true;
            return true; // handled: don't let the widget retry forever
          },
          "unsupported-callback": () => {
            failed.current = true;
          },
        });
      })
      .catch(() => {
        failed.current = true;
      });
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
      token.current = "";
    };
  }, [container]);

  /** Waits briefly for the check to finish; returns "" when Turnstile is off or still pending. */
  const getToken = useCallback(async (): Promise<string> => {
    if (!SITE_KEY) return "";
    for (let waited = 0; !token.current && !failed.current && waited < 4000; waited += 200) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return token.current;
  }, []);

  const reset = useCallback(() => {
    token.current = "";
    failed.current = false;
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }, []);

  const widget = SITE_KEY ? <div ref={setContainer} className="flex justify-center empty:hidden" /> : null;

  return { widget, getToken, reset };
}
