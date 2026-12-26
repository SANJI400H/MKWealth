"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTurnstile } from "@/components/forms/useTurnstile";
import { ArrowRight, Lock } from "lucide-react";
import { getAttribution, trackEvent } from "@/lib/analytics";
import MarketReportOptIn from "@/components/forms/MarketReportOptIn";
import PhoneInput from "@/components/forms/PhoneInput";

type Answers = {
  name: string;
  phone: string;
  email: string;
};

const empty: Answers = { name: "", phone: "", email: "" };

const fieldClass =
  "w-full rounded-xl border border-ink/10 bg-paper px-3.5 py-3 text-base text-ink placeholder:text-ink/35 transition focus:border-maroon focus:outline-none";

type Props = {
  onApproved: () => void;
  className?: string;
};

/** Name, email, WhatsApp → saved lead → immediate unlock (Morgan is notified by email). */
export default function GuideQualifyFlow({ onApproved, className }: Props) {
  const [answers, setAnswers] = useState<Answers>(empty);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [marketOptIn, setMarketOptIn] = useState(false);
  const turnstile = useTurnstile();

  // Lets us see how many people open the form but do not finish it.
  useEffect(() => {
    trackEvent("enquiry_start", { funnel: "guide" });
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^\+[1-9]\d{7,14}$/.test(answers.phone)) {
      setError("Check your WhatsApp number: pick your country, then type the rest of the number.");
      return;
    }
    setLoading(true);
    try {
      const turnstileToken = await turnstile.getToken();
      const response = await fetch("/api/guide/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          turnstileToken,
          name: answers.name,
          phone: answers.phone,
          email: answers.email,
          intent: "Investor Guide qualification",
          attribution: getAttribution(),
          marketingOptIn: marketOptIn,
        }),
      });
      turnstile.reset();
      const data = (await response.json().catch(() => ({}))) as { error?: string; status?: string };
      if (!response.ok) {
        setError(data.error || "Something went wrong. Try again.");
        return;
      }
      trackEvent("guide_lead", { funnel: "guide_qualify", status: data.status ?? "unknown" });
      trackEvent("lead_score_signal", { signal: "guide_qualify_complete" });
      onApproved();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={className ?? "mx-auto flex w-full max-w-lg flex-col gap-6 px-6 py-12"}>
      <div>
        <p className="eyebrow">Free Investor Guide</p>
        <h1
          id="guide-form-title"
          className="mt-3 font-display text-2xl font-bold leading-tight text-ink sm:text-[1.75rem]"
        >
          Watch all 7 films free
        </h1>
        <p className="mt-2 text-sm text-ink-muted">They unlock the moment you tap the button.</p>
      </div>

      <form onSubmit={onSubmit} className="guide-rise space-y-3.5">
        <label className="block">
          <span className="sr-only">Name</span>
          <input
            className={fieldClass}
            required
            minLength={2}
            autoComplete="name"
            placeholder="Name"
            value={answers.name}
            onChange={(e) => setAnswers((p) => ({ ...p, name: e.target.value }))}
          />
        </label>
        <label className="block">
          <span className="sr-only">Email</span>
          <input
            className={fieldClass}
            type="email"
            required
            autoComplete="email"
            placeholder="Email"
            value={answers.email}
            onChange={(e) => setAnswers((p) => ({ ...p, email: e.target.value }))}
          />
        </label>
        <div>
          <p className="mb-1.5 text-sm font-semibold text-ink" aria-hidden>
            WhatsApp number
          </p>
          <PhoneInput
            required
            aria-label="WhatsApp number"
            value={answers.phone}
            onChange={(phone) => setAnswers((p) => ({ ...p, phone }))}
          />
        </div>
        <MarketReportOptIn checked={marketOptIn} onChange={setMarketOptIn} className="pt-1" />
        {error ? (
          <p role="alert" className="text-sm text-maroon">
            {error}
          </p>
        ) : null}
        {turnstile.widget}
        <button type="submit" className="btn-primary w-full justify-center gap-2 !py-3.5 text-[15px]" disabled={loading}>
          {loading ? "Unlocking…" : "Unlock the free guide"}
          {loading ? null : <ArrowRight size={16} strokeWidth={2} aria-hidden />}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-ink-muted">
          <Lock size={12} strokeWidth={2} aria-hidden />
          Free. No spam. Morgan may reach out on WhatsApp.
        </p>
      </form>
    </div>
  );
}
