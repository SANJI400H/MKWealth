"use client";

import { useRef, useState, type FormEvent } from "react";
import { useTurnstile } from "@/components/forms/useTurnstile";
import { ArrowRight, Check, ChevronLeft, Lock } from "lucide-react";
import { getAttribution, trackEvent } from "@/lib/analytics";
import { guideQualifySteps } from "@/content/guide-qualify";
import MarketReportOptIn from "@/components/forms/MarketReportOptIn";
import PhoneInput from "@/components/forms/PhoneInput";

type Answers = {
  budgetRange: string;
  timeline: string;
  name: string;
  phone: string;
  email: string;
};

const empty: Answers = { budgetRange: "", timeline: "", name: "", phone: "", email: "" };

const fieldClass =
  "w-full rounded-xl border border-ink/10 bg-paper px-3.5 py-3 text-base text-ink placeholder:text-ink/35 transition focus:border-maroon focus:outline-none";

type Props = {
  onApproved: () => void;
  className?: string;
};

/** Two taps + name, email, phone → saved lead → immediate unlock (Morgan is notified by email). */
export default function GuideQualifyFlow({ onApproved, className }: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>(empty);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [marketOptIn, setMarketOptIn] = useState(false);
  const turnstile = useTurnstile();

  const total = guideQualifySteps.length;
  const step = guideQualifySteps[stepIndex]!;
  const isContact = step.field === "contact";

  // A double-tap must not skip the next question.
  const advancing = useRef(false);
  const selectOption = (optionId: string) => {
    if (isContact || advancing.current) return;
    advancing.current = true;
    const key = step.field as "budgetRange" | "timeline";
    const from = stepIndex;
    setAnswers((prev) => ({ ...prev, [key]: optionId }));
    trackEvent("guide_qualify_step", { step: step.id, value: optionId });
    // One tap per question: move on as soon as an answer is picked.
    window.setTimeout(() => {
      setStepIndex(Math.min(from + 1, total - 1));
      advancing.current = false;
    }, 160);
  };

  const goBack = () => {
    setError("");
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const unanswered = guideQualifySteps.findIndex(
      (s) => s.field !== "contact" && !answers[s.field as "budgetRange" | "timeline"],
    );
    if (unanswered >= 0) {
      setStepIndex(unanswered);
      return;
    }
    if (!/^\+[1-9]\d{7,14}$/.test(answers.phone)) {
      setError("Check your phone number: pick your country, then type the rest of the number.");
      return;
    }
    setLoading(true);
    try {
      const notes = [`budget=${answers.budgetRange}`, `timeline=${answers.timeline}`].join(" | ");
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
          budgetRange: answers.budgetRange,
          timeline: answers.timeline,
          notes,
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
        <div className="flex items-center justify-between gap-3">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={goBack}
              className="-ml-1 inline-flex items-center gap-1 rounded-full px-1 py-1 text-sm font-semibold text-ink-muted hover:text-maroon"
            >
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
              Back
            </button>
          ) : (
            <p className="eyebrow">Free Investor Guide</p>
          )}
          <p className="text-xs font-semibold tabular-nums text-ink-muted">
            {stepIndex + 1} / {total}
          </p>
        </div>
        <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }} aria-hidden>
          {guideQualifySteps.map((s, i) => (
            <span
              key={s.id}
              className={`h-1 rounded-full transition-colors duration-300 ${i <= stepIndex ? "bg-maroon" : "bg-ink/10"}`}
            />
          ))}
        </div>
        <h1
          id="guide-form-title"
          className="mt-6 font-display text-2xl font-bold leading-tight text-ink sm:text-[1.75rem]"
        >
          {step.title}
        </h1>
        {isContact ? (
          <p className="mt-2 text-sm text-ink-muted">All 7 films unlock the moment you tap the button.</p>
        ) : null}
      </div>

      {!isContact && step.options ? (
        <div key={step.id} className="guide-rise grid gap-2.5 sm:grid-cols-2">
          {step.options.map((option, i) => {
            const selected = answers[step.field as "budgetRange" | "timeline"] === option.id;
            const lastOdd = step.options!.length % 2 === 1 && i === step.options!.length - 1;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => selectOption(option.id)}
                aria-pressed={selected}
                className={`group flex min-h-14 items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-[15px] font-semibold transition ${
                  lastOdd ? "sm:col-span-2" : ""
                } ${
                  selected
                    ? "border-maroon bg-maroon text-paper"
                    : "border-ink/10 bg-paper text-ink hover:border-maroon/50 hover:bg-maroon/[0.03]"
                }`}
              >
                {option.label}
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                    selected ? "border-paper bg-paper text-maroon" : "border-ink/20 group-hover:border-maroon/50"
                  }`}
                  aria-hidden
                >
                  {selected ? <Check size={12} strokeWidth={3} /> : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {isContact ? (
        <form onSubmit={onSubmit} className="guide-rise space-y-3.5">
          <label className="block">
            <span className="sr-only">Full name</span>
            <input
              className={fieldClass}
              required
              minLength={2}
              autoComplete="name"
              placeholder="Full name"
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
          <PhoneInput
            required
            aria-label="Phone / WhatsApp number"
            value={answers.phone}
            onChange={(phone) => setAnswers((p) => ({ ...p, phone }))}
          />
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
      ) : null}
    </div>
  );
}
