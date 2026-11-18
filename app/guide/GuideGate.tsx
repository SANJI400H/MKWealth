"use client";

import { useEffect, useId, useState } from "react";
import GuideExperience from "./GuideExperience";
import GuideQualifyFlow from "@/components/guide/GuideQualifyFlow";
import BrandLogo from "@/components/ui/BrandLogo";
import { siteConfig } from "@/lib/site-config";
import { useRouter } from "next/navigation";

type Props = {
  initialUnlocked: boolean;
  error?: string;
  justUnlocked?: boolean;
};

const panelClass = "flex w-full flex-col gap-6";

/** Dedicated guide stage: lead form first, then one video at a time. */
export default function GuideGate({ initialUnlocked, error }: Props) {
  const router = useRouter();
  const titleId = useId();
  const [unlocked, setUnlocked] = useState(initialUnlocked);
  const [formOpen, setFormOpen] = useState(!initialUnlocked);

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
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-silver">Private series</p>
              <h1 id={titleId} className="mt-4 max-w-xl font-display text-4xl font-bold tracking-tight text-paper sm:text-6xl">
                The investor guide
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-silver">
                Watch Morgan&apos;s private briefings, one at a time. Your details open the series on this browser.
              </p>
              <button type="button" className="btn-primary mt-8" onClick={() => setFormOpen(true)}>
                Free Guide
              </button>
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
            className="guide-rise relative flex max-h-[min(88dvh,860px)] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-paper text-ink shadow-[0_24px_80px_rgba(17,17,17,0.45)]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-silver/80 px-5 py-3 sm:px-7">
              <BrandLogo size="nav" />
              <div className="flex items-center gap-4">
                <a href={siteConfig.siteUrl} className="text-sm font-semibold text-ink-muted hover:text-maroon">
                  Back to website
                </a>
                <button
                  type="button"
                  className="text-sm font-semibold text-ink-muted hover:text-maroon"
                  onClick={() => setFormOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
            <div className="overflow-y-auto px-5 py-6 sm:px-7">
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
