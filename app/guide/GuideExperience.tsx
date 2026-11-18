"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";

type GuideItem = { id: string; title: string; index: number };

/**
 * One private video at a time. The element points at the same-origin media
 * route, which checks the guide cookie. Storage paths never reach the browser.
 * The series ends on a newsletter consent screen, then returns to the main site.
 */
export default function GuideExperience() {
  const [guides, setGuides] = useState<GuideItem[] | null>(null);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [consent, setConsent] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const started = useRef(new Set<string>());
  const armed = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastProgress = useRef(0);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const response = await fetch("/api/guide/catalog", { credentials: "same-origin", cache: "no-store" });
      if (cancelled) return;
      if (!response.ok) {
        setError("This browser is not unlocked. Submit your details again.");
        setGuides([]);
        return;
      }
      const data = (await response.json()) as { guides?: GuideItem[] };
      setGuides(data.guides ?? []);
    })().catch(() => {
      if (!cancelled) setError("The guides could not be loaded.");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const current = guides?.[index] ?? null;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !current || finished) return;
    const src = `/api/guide/media/${current.id}`;
    let destroyed = false;
    let hls: { destroy: () => void } | null = null;

    const playIfArmed = () => {
      if (armed.current) void video.play().catch(() => undefined);
    };

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      playIfArmed();
    } else {
      void import("hls.js").then(({ default: Hls }) => {
        if (destroyed || !Hls.isSupported()) return;
        const instance = new Hls({
          xhrSetup: (xhr) => {
            xhr.withCredentials = true;
          },
        });
        if (destroyed) {
          instance.destroy();
          return;
        }
        instance.loadSource(src);
        instance.attachMedia(video);
        instance.on(Hls.Events.MANIFEST_PARSED, playIfArmed);
        hls = instance;
      });
    }

    return () => {
      destroyed = true;
      hls?.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [current, finished]);

  const showNext = () => {
    if (!guides) return;
    if (index >= guides.length - 1) {
      setFinished(true);
      return;
    }
    lastProgress.current = 0;
    setIndex(index + 1);
  };

  const showPrevious = () => {
    setJoinError("");
    if (finished) {
      lastProgress.current = 0;
      setFinished(false);
      return;
    }
    if (index === 0) return;
    lastProgress.current = 0;
    setIndex(index - 1);
  };

  const leaveForSite = () => {
    window.location.assign(siteConfig.siteUrl);
  };

  const joinList = async () => {
    if (!consent || joining) return;
    setJoinError("");
    setJoining(true);
    try {
      const response = await fetch("/api/guide/newsletter", {
        method: "POST",
        credentials: "same-origin",
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setJoinError(data.error || "The signup could not be saved. Try again.");
        return;
      }
      trackEvent("newsletter_signup", { funnel: "guide_complete" });
      leaveForSite();
    } catch {
      setJoinError("Network error. Try again, or go back to the website.");
    } finally {
      setJoining(false);
    }
  };

  const report = useCallback((videoId: string, event: "start" | "progress" | "complete", video: HTMLVideoElement | null) => {
    const positionSec = video && Number.isFinite(video.currentTime) ? video.currentTime : null;
    const durationSec = video && Number.isFinite(video.duration) ? video.duration : null;
    void fetch("/api/guide/watch", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId, event, positionSec, durationSec }),
    }).catch(() => undefined);
  }, []);

  if (error) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-6 py-20 text-center">
        <p className="text-silver">{error}</p>
        <a href={siteConfig.siteUrl} className={outlineButton}>
          Back to website
        </a>
      </div>
    );
  }

  if (!guides) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4 px-6 py-16">
        <div className="aspect-video w-full animate-pulse rounded-2xl bg-white/10" />
        <p className="text-center text-sm text-silver">Loading the series…</p>
      </div>
    );
  }

  if (guides.length === 0 || !current) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-20 text-center text-silver">
        No guides are available yet.
      </div>
    );
  }

  if (finished) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-8 px-6 py-16">
        <div>
          <p className="text-sm text-silver">Series complete</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-paper sm:text-5xl">
            Stay on Morgan&apos;s list
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-silver">
            The private series is finished. Morgan can email you when a market note is worth your time.
            Joining is separate from the details you already gave.
          </p>
        </div>
        <label className="flex items-start gap-3 text-left text-sm leading-relaxed text-paper">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-maroon"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>Yes, email me those notes.</span>
        </label>
        {joinError ? <p className="text-sm text-maroon">{joinError}</p> : null}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button type="button" className="btn-primary w-full justify-center disabled:opacity-50 sm:w-auto" disabled={!consent || joining} onClick={() => void joinList()}>
            {joining ? "Saving…" : "Join the list"}
          </button>
          <button type="button" className={outlineButton} onClick={leaveForSite}>
            Back to website
          </button>
          <button type="button" className={outlineButton} onClick={showPrevious}>
            <ChevronLeft size={16} strokeWidth={1.5} aria-hidden />
            Previous
          </button>
        </div>
      </div>
    );
  }

  const onLast = index >= guides.length - 1;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-10">
      <div className="flex gap-1.5" aria-hidden>
        {guides.map((guide, guideIndex) => (
          <span
            key={guide.id}
            className={`h-0.5 flex-1 rounded-full ${guideIndex <= index ? "bg-maroon" : "bg-white/15"}`}
          />
        ))}
      </div>
      <div>
        <p className="text-sm text-silver">
          {index + 1} of {guides.length}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-paper sm:text-4xl">{current.title}</h1>
      </div>

      <video
        key={current.id}
        ref={videoRef}
        className="aspect-video w-full rounded-2xl bg-ink ring-1 ring-white/15"
        controls
        playsInline
        preload="metadata"
        onPlay={(event) => {
          armed.current = true;
          if (started.current.has(current.id)) return;
          started.current.add(current.id);
          report(current.id, "start", event.currentTarget);
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          if (!Number.isFinite(video.currentTime) || video.currentTime - lastProgress.current < 30) return;
          lastProgress.current = video.currentTime;
          report(current.id, "progress", video);
        }}
        onEnded={(event) => {
          report(current.id, "complete", event.currentTarget);
          showNext();
        }}
      />

      <div className={`flex flex-col gap-3 sm:flex-row sm:items-center ${index > 0 ? "sm:justify-between" : "sm:justify-end"}`}>
        {index > 0 ? (
          <button type="button" className={outlineButton} onClick={showPrevious}>
            <ChevronLeft size={16} strokeWidth={1.5} aria-hidden />
            Previous
          </button>
        ) : null}
        <button type="button" className="btn-primary w-full justify-center gap-1.5 sm:w-auto" onClick={showNext}>
          {onLast ? "Finish" : "Next"}
          {onLast ? null : <ChevronRight size={16} strokeWidth={1.5} aria-hidden />}
        </button>
      </div>
    </div>
  );
}

const outlineButton =
  "inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-white/25 px-6 text-[13px] font-semibold text-paper transition hover:border-white/70 sm:w-auto";
