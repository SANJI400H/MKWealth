"use client";

import MarketReportOptIn from "@/components/forms/MarketReportOptIn";
import { useTurnstile } from "@/components/forms/useTurnstile";
import PhoneInput from "@/components/forms/PhoneInput";
import { useState, type FormEvent } from "react";
import { getAttribution, trackEvent } from "@/lib/analytics";
import type { LeadSource } from "@/lib/leads";

interface LeadFormProps {
  source?: LeadSource;
  /** Extra context for the notification (service id, market, etc.). */
  intent?: string;
  submitLabel?: string;
  submittingLabel?: string;
  intro?: string;
  phoneLabel?: string;
  /** When false, omit phone (tier-3 calculator gate). Default true. */
  requirePhone?: boolean;
  /** Explicit soft-launch tier hint: tier_1 | tier_2 | tier_3 */
  leadScoreHint?: string;
  /** Extra fields merged into the lead POST (e.g. calculatorSnapshot). */
  extraPayload?: Record<string, unknown>;
  onSuccess?: () => void;
  className?: string;
}

interface FormState {
  name: string;
  phone: string;
  email: string;
}

const empty: FormState = { name: "", phone: "", email: "" };

const fieldClass =
  "rounded-md border border-ink/10 bg-paper px-4 py-3 text-base text-ink placeholder:text-ink-muted/60 focus:border-maroon focus:outline-none";

export default function LeadForm({
  source = "guide",
  intent,
  submitLabel = "Submit",
  submittingLabel = "Sending…",
  intro = "Enter your details below",
  phoneLabel = "Phone number",
  requirePhone = true,
  leadScoreHint,
  extraPayload,
  onSuccess,
  className = "",
}: LeadFormProps) {
  const [form, setForm] = useState<FormState>(empty);
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [marketOptIn, setMarketOptIn] = useState(false);
  const turnstile = useTurnstile();

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function defaultTierHint() {
    if (leadScoreHint) return leadScoreHint;
    if (source === "analyse" || source === "strategy-session") return "tier_1";
    if (source === "guide" || source === "guide-gate") return "tier_2";
    if (source === "calculator" || source === "tools") return "tier_3";
    return "tier_3";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    try {
      const turnstileToken = await turnstile.getToken();
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          turnstileToken,
          name: form.name,
          email: form.email,
          phone: requirePhone ? form.phone : "",
          source,
          intent,
          attribution: getAttribution(),
          marketingOptIn: marketOptIn,
          leadScoreHint: defaultTierHint(),
          ...extraPayload,
        }),
      });
      turnstile.reset();

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(typeof data.error === "string" ? data.error : "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }

      trackEvent("guide_lead", { content_name: source, content_category: intent ?? source });
      setForm(empty);
      setStatus("idle");
      onSuccess?.();
    } catch {
      setError("Network error. Please try again.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`flex w-full max-w-sm flex-col gap-4 text-left ${className}`}>
      {intro ? <p className="text-sm text-ink-muted">{intro}</p> : null}

      <label className="flex flex-col gap-1.5 text-sm text-ink-muted">
        Full name
        <input
          name="name"
          type="text"
          required
          autoComplete="name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className={fieldClass}
        />
      </label>

      {requirePhone ? (
        <div className="flex flex-col gap-1.5 text-sm text-ink-muted">
          <span>{phoneLabel}</span>
          <PhoneInput
            required
            aria-label={typeof phoneLabel === "string" ? phoneLabel : "Phone number"}
            value={form.phone}
            onChange={(phone) => update("phone", phone)}
          />
        </div>
      ) : null}

      <label className="flex flex-col gap-1.5 text-sm text-ink-muted">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className={fieldClass}
        />
      </label>

      <MarketReportOptIn checked={marketOptIn} onChange={setMarketOptIn} />
      {error ? <p className="text-sm text-red-500">{error}</p> : null}

      {turnstile.widget}
      <button type="submit" disabled={status === "submitting"} className="btn-primary disabled:opacity-60">
        {status === "submitting" ? submittingLabel : submitLabel}
      </button>
    </form>
  );
}
