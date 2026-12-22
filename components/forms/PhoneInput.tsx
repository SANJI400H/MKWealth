"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  COUNTRIES,
  PRIORITY_COUNTRIES,
  countryByIso,
  countryFromDigits,
  flagOf,
  type Country,
} from "@/content/countries";

type Props = {
  /** Full number in international form, e.g. "+971501234567" (empty while nothing is typed). */
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  defaultCountry?: string;
  /** "light" = paper background (default), "dark" = on ink. */
  tone?: "light" | "dark";
  className?: string;
  id?: string;
  "aria-label"?: string;
};

const priority = PRIORITY_COUNTRIES.map((iso) => countryByIso(iso)).filter(Boolean) as Country[];
const rest = COUNTRIES.filter((c) => !PRIORITY_COUNTRIES.includes(c.iso));

function compose(country: Country, national: string): string {
  const digits = national.replace(/\D/g, "").replace(/^0+/, "");
  return digits ? `+${country.dial}${digits}` : "";
}

/** Country picker (native select, so it works well on phones) plus the local number. */
export default function PhoneInput({
  value,
  onChange,
  required,
  defaultCountry = "AE",
  tone = "light",
  className,
  id,
  "aria-label": ariaLabel,
}: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [iso, setIso] = useState(() => {
    const fromValue = value.startsWith("+") ? countryFromDigits(value.slice(1)) : undefined;
    return fromValue?.iso ?? defaultCountry;
  });
  const country = countryByIso(iso) ?? COUNTRIES[0]!;
  const [national, setNational] = useState(() =>
    value.startsWith(`+${country.dial}`) ? value.slice(country.dial.length + 1) : "",
  );

  // The form cleared the field (e.g. after a successful submit): clear the visible number too.
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    if (value === "" && lastValue !== "") setNational("");
  }

  const onNumber = (raw: string) => {
    const trimmed = raw.trim();
    // Pasted or typed a full international number: pick the country from it.
    if (/^(\+|00)/.test(trimmed)) {
      const digits = trimmed.replace(/^00/, "").replace(/\D/g, "");
      const match = countryFromDigits(digits);
      if (match) {
        const local = digits.slice(match.dial.length);
        setIso(match.iso);
        setNational(local);
        onChange(compose(match, local));
        return;
      }
    }
    const cleaned = raw.replace(/[^\d\s()-]/g, "");
    setNational(cleaned);
    onChange(compose(country, cleaned));
  };

  const onCountry = (nextIso: string) => {
    const next = countryByIso(nextIso);
    if (!next) return;
    setIso(next.iso);
    onChange(compose(next, national));
  };

  const dark = tone === "dark";
  const shell = dark
    ? "border-paper/20 bg-paper/5 focus-within:border-paper/60"
    : "border-ink/10 bg-paper focus-within:border-maroon";

  return (
    <div className={`flex w-full items-stretch overflow-hidden rounded-xl border transition ${shell} ${className ?? ""}`}>
      <div className={`relative flex shrink-0 items-center gap-1.5 border-r pl-3 pr-2.5 ${dark ? "border-paper/15" : "border-ink/10"}`}>
        <span className="text-lg leading-none" aria-hidden>
          {flagOf(country.iso)}
        </span>
        <span className={`text-base tabular-nums ${dark ? "text-paper" : "text-ink"}`} aria-hidden>
          +{country.dial}
        </span>
        <ChevronDown size={14} strokeWidth={1.75} className={dark ? "text-paper/60" : "text-ink-muted"} aria-hidden />
        <select
          aria-label="Country code"
          value={country.iso}
          onChange={(e) => onCountry(e.target.value)}
          className="absolute inset-0 cursor-pointer text-base opacity-0"
        >
          <optgroup label="Popular">
            {priority.map((c) => (
              <option key={`p-${c.iso}`} value={c.iso}>
                {flagOf(c.iso)} {c.name} (+{c.dial})
              </option>
            ))}
          </optgroup>
          <optgroup label="All countries">
            {rest.map((c) => (
              <option key={c.iso} value={c.iso}>
                {flagOf(c.iso)} {c.name} (+{c.dial})
              </option>
            ))}
          </optgroup>
        </select>
      </div>
      <input
        id={inputId}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        required={required}
        aria-label={ariaLabel}
        placeholder={country.iso === "AE" ? "50 123 4567" : "Phone number"}
        value={national}
        onChange={(e) => onNumber(e.target.value)}
        className={`min-w-0 flex-1 bg-transparent px-3 py-3 text-base focus:outline-none ${
          dark ? "text-paper placeholder:text-paper/40" : "text-ink placeholder:text-ink/35"
        }`}
      />
    </div>
  );
}
