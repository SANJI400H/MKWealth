"use client";

import { useEffect, useId, useState } from "react";
import GuideExperience from "./GuideExperience";
import GuideQualifyFlow from "@/components/guide/GuideQualifyFlow";
import BrandLogo from "@/components/ui/BrandLogo";
import { X } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { useRouter } from "next/navigation";

type Props = {
  initialUnlocked: boolean;
  error?: string;
  justUnlocked?: boolean;
};

const panelClass = "flex w-full flex-col gap-6";

/** Titles only (the films stay server-side). Order matches the series. */
const FILMS = [
  "Introduction to the UAE market",
  "Investing in Dubai",
  "Investing in Abu Dhabi",
  "Investing in Ras Al Khaimah",
  "Gross vs net yield",
  "How and why to use leverage",
  "Series wrap-up",
];

/** Dedicated guide stage: lead form first, then one video at a time. */
export default function GuideGate({ initialUnlocked, error }: Props) {
  const router = useRouter();
  const titleId = useId();
  const [unlocked, setUnlocked] = useState(initialUnlocked);
  // Value first: the visitor sees what's inside before any questions.
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    if (initialUnlocked) setUnlocked(true);
  }, [initialUnlocked]);

  useEffect(() => {
    if (!formOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFormOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [formOpen]);

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-ink text-paper">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-24 top-[-18%] h-[36rem] w-[36rem] rounded-full bg-maroon/35 blur-3xl" />
        <div className="absolute bottom-[-22%] right-[-12%] h-[28rem] w-[28rem] rounded-full bg-silver/15 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.15),#111111_82%)]" />
      </div>

      <header className="relative z-10 flex h-16 items-center justify-between gap-4 px-6 sm:px-10">
        <a href={siteConfig.siteUrl} className="inline-flex" aria-label="Back to Morgan Kaiser">
          <BrandLogo size="nav" />
        </a>
        <a
          href={siteConfig.siteUrl}
          className="inline-flex min-h-9 items-center rounded-full border border-white/25 px-4 text-[12px] font-semibold text-paper hover:border-white/70"
        >
          Back to website
        </a>
      </header>

      {unlocked ? (
        <div className="relative z-10 flex flex-1 flex-col">
          <GuideExperience />
        </div>
      ) : (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
          {formOpen ? null : (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-silver">Free investor guide</p>
              <h1 id={titleId} className="mt-4 max-w-2xl font-display text-4xl font-bold tracking-tight text-paper sm:text-6xl">
                Understand the UAE market before you spend a dirham.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-silver">
                Seven short films from Morgan Kaiser on where to invest, how to read a yield properly and when
                leverage works for you. Answer five quick questions and the whole series opens.
              </p>
              <ol className="mt-8 grid w-full max-w-2xl gap-2 text-left sm:grid-cols-2">
                {FILMS.map((film, i) => (
                  <li key={film} className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-paper">
                    <span className="font-display text-xs font-bold text-silver">{String(i + 1).padStart(2, "0")}</span>
                    {film}
                  </li>
                ))}
              </ol>
              <button type="button" className="btn-primary mt-8" onClick={() => setFormOpen(true)}>
                Get free access
              </button>
              <p className="mt-3 text-xs text-silver">Free · About a minute · Watch on any device</p>
            </>
          )}
        </div>
      )}

      {!unlocked && formOpen ? (
        <div className="fixed inset-0 z-20 flex items-end justify-center p-3 sm:items-center sm:p-6">
          <button
            type="button"
            className="absolute inset-0 bg-ink/70"
            aria-label="Close the form"
            onClick={() => setFormOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-form-title"
            className="guide-rise relative flex max-h-[min(92dvh,760px)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-paper text-ink shadow-[0_24px_80px_rgba(17,17,17,0.45)]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-silver/60 px-5 py-2.5 sm:px-7">
              <BrandLogo size="nav" />
              <div className="flex items-center gap-4">
                <a href={siteConfig.siteUrl} className="hidden text-sm font-semibold text-ink-muted hover:text-maroon sm:inline">
                  Back to website
                </a>
                <button
                  type="button"
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-maroon"
                  onClick={() => setFormOpen(false)}
                >
                  <X size={18} strokeWidth={1.75} aria-hidden />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto px-5 pb-7 pt-5 sm:px-7 sm:pb-8 sm:pt-6">
              {error === "invalid" ? (
                <p className="mb-4 text-sm text-maroon">
                  That unlock link is invalid or expired. Submit a new application below.
                </p>
              ) : null}
              {error === "config" ? (
                <p className="mb-4 text-sm text-maroon">Guide access is not configured. Contact Morgan directly.</p>
              ) : null}
              <GuideQualifyFlow
                className={panelClass}
                onApproved={() => {
                  setUnlocked(true);
                  setFormOpen(false);
                  router.refresh();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
