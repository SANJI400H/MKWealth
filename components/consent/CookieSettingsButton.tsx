"use client";

import { openCookieSettings } from "@/components/consent/ConsentBanner";

export default function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => openCookieSettings()}
      className={`hover:text-ink ${className}`}
    >
      Cookie settings
    </button>
  );
}
