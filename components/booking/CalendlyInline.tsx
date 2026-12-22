"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { calendlyEmbedUrl, calendlyEvent } from "@/lib/booking";

const SCRIPT_SRC = "https://assets.calendly.com/assets/external/widget.js";

type CalendlyApi = {
  initInlineWidget: (options: {
    url: string;
    parentElement: HTMLElement;
    prefill?: { name?: string; email?: string };
  }) => void;
};

declare global {
  interface Window {
    Calendly?: CalendlyApi;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.Calendly) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        script.remove();
        reject(new Error("calendly script failed"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

type Props = { url: string; name: string; email: string; onBooked: () => void };

/** Calendly's calendar with the visitor's name and email already filled in. */
export default function CalendlyInline({ url, name, email, onBooked }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled) return;
        if (!window.Calendly) throw new Error("calendly unavailable");
        box.replaceChildren();
        window.Calendly.initInlineWidget({
          url: calendlyEmbedUrl(url),
          parentElement: box,
          prefill: { name, email },
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      box.replaceChildren();
    };
  }, [url, name, email]);

  useEffect(() => {
    let counted = false;
    const onMessage = (event: MessageEvent) => {
      const frame = boxRef.current?.querySelector("iframe")?.contentWindow;
      const eventName = calendlyEvent(event.origin, event.data);
      if (!eventName || !frame) return;
      // Calendly's script sends the visitor's details once, as the frame loads. On a slow connection
      // the calendar is not listening yet and they are lost, so send them again when it reports ready.
      if (eventName === "calendly.event_type_viewed" || eventName === "calendly.date_and_time_selected") {
        frame.postMessage({ event: "calendly.prefill", payload: { name, email } }, event.origin);
      }
      if (eventName === "calendly.event_scheduled" && !counted) {
        counted = true;
        trackEvent("session_booked", { content_name: "strategy-session" });
        onBooked();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [name, email, onBooked]);

  if (failed) {
    return (
      <div className="px-4 py-8 text-center">
        <p className="text-sm text-ink-muted">The calendar could not load here.</p>
        <a href={url} target="_blank" rel="noreferrer" className="btn-primary mt-4 inline-flex">
          Open the calendar
        </a>
      </div>
    );
  }

  return <div ref={boxRef} className="relative h-[700px] w-full bg-paper" />;
}
