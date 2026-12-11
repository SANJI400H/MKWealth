"use client";

type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  tone?: "light" | "dark";
  className?: string;
};

/** Unticked by default: the visitor chooses to get the monthly report (confirmed by email). */
export default function MarketReportOptIn({ checked, onChange, tone = "light", className }: Props) {
  return (
    <label
      className={`flex items-start gap-3 text-left text-sm leading-relaxed ${
        tone === "dark" ? "text-paper" : "text-ink-muted"
      } ${className ?? ""}`}
    >
      <input
        type="checkbox"
        className="mt-1 h-4 w-4 shrink-0 accent-maroon"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>Also email me Morgan&apos;s free monthly UAE market report. Unsubscribe any time.</span>
    </label>
  );
}
