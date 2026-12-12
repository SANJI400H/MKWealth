"use client";

import { useState, type FormEvent } from "react";
import { useTurnstile } from "@/components/forms/useTurnstile";
import { trackEvent } from "@/lib/analytics";
import { readAttribution, getOrCreateVisitorId } from "@/lib/visitor";

type Props = {
  /** Where the form sits, stored with the signup. */
  source: "footer" | "market-report" | "insight" | "resources";
  /** "light" on paper backgrounds, "dark" on ink backgrounds. */
  tone?: "light" | "dark";
  showName?: boolean;
  className?: string;
};

/** Monthly market report signup. Double opt-in: the visitor confirms from their inbox. */
export default function NewsletterSignup({ source, tone = "light", showName = false, className }: Props) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const turnstile = useTurnstile();

  const dark = tone === "dark";
  const field = dark
    ? "w-full rounded-full border border-white/25 bg-white/5 px-5 py-3 text-paper placeholder:text-silver/70 focus:border-white/70 focus:outline-none"
    : "w-full rounded-full border border-ink/15 bg-paper px-5 py-3 text-ink placeholder:text-ink-muted/60 focus:border-maroon focus:outline-none";
  const muted = dark ? "text-silver" : "text-ink-muted";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    setError("");
    try {
      const turnstileToken = await turnstile.getToken();
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turnstileToken,
          email,
          name: showName ? name : undefined,
          company,
          source,
          visitorId: getOrCreateVisitorId(),
          attribution: readAttribution(),
        }),
      });
      turnstile.reset();
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Something went wrong. Try again.");
        setState("error");
        return;
      }
      trackEvent("newsletter_signup", { funnel: source, double_opt_in: "pending" });
      setState("sent");
    } catch {
      setError("Network error. Try again.");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className={className} role="status">
        <p className={`font-display text-lg font-bold ${dark ? "text-paper" : "text-ink"}`}>Check your inbox.</p>
        <p className={`mt-1 text-sm ${muted}`}>
          We&apos;ve sent a confirmation link to {email}. Click it and you&apos;re on the list.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={className} noValidate={false}>
      <div className="flex flex-col gap-3 sm:flex-row">
        {showName ? (
          <label className="sr-only" htmlFor={`nl-name-${source}`}>
            First name
          </label>
        ) : null}
        {showName ? (
          <input
            id={`nl-name-${source}`}
            className={field}
            autoComplete="given-name"
            placeholder="First name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        ) : null}
        <label className="sr-only" htmlFor={`nl-email-${source}`}>
          Email
        </label>
        <input
          id={`nl-email-${source}`}
          className={field}
          type="email"
          required
          autoComplete="email"
          placeholder="Your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {/* Honeypot: hidden from people, filled by bots. */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
        <button type="submit" className="btn-primary shrink-0 justify-center" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Get the report"}
        </button>
      </div>
      {turnstile.widget ? <div className="mt-3">{turnstile.widget}</div> : null}
      {error ? <p className="mt-2 text-sm text-maroon">{error}</p> : null}
      <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
        Monthly. Free. Unsubscribe any time. See our{" "}
        <a href="/privacy" className="underline underline-offset-2">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
