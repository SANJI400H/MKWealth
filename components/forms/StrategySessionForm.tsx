"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTurnstile } from "@/components/forms/useTurnstile";
import BookingSchedule from "@/components/booking/BookingSchedule";
import { getAttribution, trackEvent } from "@/lib/analytics";
import PhoneInput from "@/components/forms/PhoneInput";
import { BOOKING_URL } from "@/lib/site-config";

const fieldClass =
  "w-full rounded-lg border border-ink/10 bg-paper/70 px-4 py-3.5 text-base text-ink shadow-sm backdrop-blur-sm placeholder:text-ink-muted/50 focus:border-maroon focus:outline-none focus:ring-1 focus:ring-maroon/30";

const CAPITAL_OPTIONS = [
  "Under AED 1M",
  "AED 1M to 2M",
  "AED 2M to 5M",
  "AED 5M to 10M",
  "AED 10M+",
  "Prefer to discuss",
] as const;

/**
 * Tap a budget → name and phone → pick a time on Morgan's Google calendar, which confirms at once
 * and sends the Google Meet link. Google asks for the email itself (it can't be filled in from here),
 * so this form doesn't. The lead is saved before the calendar opens.
 */
export default function StrategySessionForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [capital, setCapital] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const turnstile = useTurnstile();
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"budget" | "details">("budget");
  const nameRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // The visitor just tapped a budget: put the cursor in the first box, ready for autofill.
  useEffect(() => {
    if (step === "details") nameRef.current?.focus({ preventScroll: true });
  }, [step]);

  // The calendar replaces a shorter form, so bring its heading into view.
  useEffect(() => {
    if (status !== "success") return;
    const box = doneRef.current;
    if (!box) return;
    box.focus({ preventScroll: true });
    // Not scrollIntoView: that also scrolls inside the rounded page section and cuts off its heading.
    window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY - 96 });
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    try {
      const turnstileToken = await turnstile.getToken();
      const response = await fetch("/api/session/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turnstileToken,
          name,
          phone,
          source: "strategy-session",
          budgetRange: capital,
          intent: "30-minute-strategy-session",
          attribution: getAttribution(),
          leadScoreHint: "high",
        }),
      });
      turnstile.reset();

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }

      trackEvent("session_request", { content_name: "strategy-session" });
      setStatus("success");
      // Open Google's calendar full page: framed inside this page, its times sit out of sight.
      // The panel below is what shows while it opens, with a button in case it doesn't.
      if (BOOKING_URL) window.location.assign(BOOKING_URL);
    } catch {
      setError("Network error. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-lg rounded-2xl border border-maroon/20 bg-maroon/[0.06] px-4 py-6 text-center backdrop-blur-md focus:outline-none sm:px-6 sm:py-8"
      >
        <p className="font-display text-xl font-bold text-ink">Last step: pick a time</p>
        <p className="mx-auto mt-2 max-w-md px-3 leading-relaxed text-ink-muted">
          Morgan&apos;s calendar is opening. Enter your email there to get your Google Meet link.
        </p>
        <div className="mt-6">
          <BookingSchedule />
        </div>
      </div>
    );
  }

  const cardClass =
    "mx-auto flex w-full max-w-lg flex-col items-stretch gap-5 rounded-2xl border border-ink/10 bg-paper/55 p-5 text-center shadow-[0_20px_50px_-28px_rgba(20,16,16,0.45)] backdrop-blur-xl sm:p-8";

  if (step === "budget") {
    return (
      <div className={cardClass}>
        <fieldset>
          <legend className="mx-auto font-display text-lg font-bold text-ink">
            How much are you looking to invest?
          </legend>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {CAPITAL_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={capital === option}
                onClick={() => {
                  setCapital(option);
                  setStep("details");
                }}
                className={`min-h-14 rounded-lg border px-2 py-3 text-sm font-semibold shadow-sm transition hover:border-maroon hover:text-maroon ${
                  capital === option ? "border-maroon bg-maroon/[0.06] text-maroon" : "border-ink/10 bg-paper/70 text-ink"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="text-xs leading-relaxed text-ink-muted">Tap one, add your name and number, then pick a time.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cardClass}>
      <p className="text-sm text-ink-muted">
        Budget: <span className="font-semibold text-ink">{capital}</span>
        <button
          type="button"
          onClick={() => setStep("budget")}
          className="ml-1 min-h-11 px-2 font-semibold text-maroon hover:underline"
        >
          Change
        </button>
      </p>
      <label className="flex flex-col items-center gap-2 text-sm text-ink-muted">
        Name
        <input
          ref={nameRef}
          required
          minLength={2}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`${fieldClass} text-center`}
        />
      </label>
      <div className="flex flex-col items-center gap-2 text-sm text-ink-muted">
        <span>Phone / WhatsApp</span>
        <PhoneInput required aria-label="Phone / WhatsApp number" value={phone} onChange={setPhone} />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-maroon">
          {error}
        </p>
      ) : null}

      {turnstile.widget}
      <button type="submit" disabled={status === "submitting"} className="btn-primary w-full justify-center">
        {status === "submitting" ? "One moment…" : "Choose a time"}
      </button>
      <p className="mx-auto max-w-sm text-xs leading-relaxed text-ink-muted">
        Next, Morgan&apos;s Google calendar opens. Pick a time and enter your email there to get your Google Meet link.
      </p>
    </form>
  );
}
