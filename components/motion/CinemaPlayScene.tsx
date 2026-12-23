"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useCinemaCue, type CinemaId } from "@/components/motion/CinemaController";
import { hasCinemaPlayed, markCinemaPlayedIfHeld, noteCinemaStarted } from "@/components/motion/cinemaSession";
import { holdNavForVideo } from "@/components/motion/navPlayback";

type Phase = "idle" | "playing" | "done";
type PanelSide = "left" | "right";
type Layout = "bleed" | "split";
/** side = half panel slide-in; full = slow white wash across the whole scene. */
type PanelCover = "side" | "full";

interface CinemaPlaySceneProps {
  actId: CinemaId;
  src: string;
  /** Lighter copy of the same film for screens under 768px. */
  phoneSrc: string;
  /** First frame of the film, shown until it plays. */
  poster: string;
  alt: string;
  /** Fraction of duration (0 to 1) when copy reveals. */
  textRevealAt?: number;
  objectPosition?: string;
  /** bleed: full video + sliding white panel. split: paper page + contained video. */
  layout?: Layout;
  /** Side the white panel slides in from (bleed), or which side holds the video (split). */
  panelSide?: PanelSide;
  /** Contained video width in split layout, default ~half, narrow is smaller. */
  mediaSize?: "half" | "narrow";
  /** bleed only: solid white sliding panel (default) vs text-only fade over video. */
  solidPanel?: boolean;
  /** bleed + solidPanel: side panel (About) or full-section wash (Hero). */
  panelCover?: PanelCover;
  priority?: boolean;
  children?: ReactNode;
  className?: string;
}

/** Wall-clock fallback; videos play at 1.2× so real clips finish sooner. */
const PLAYBACK_RATE = 1.2;
const FALLBACK_MS = 7000;
const SLOW_FILM_MS = 1500;

/**
 * bleed, full-bleed video, white copy panel slides in at textRevealAt.
 * split, white paper + contained video (better when copy needs room).
 */
export default function CinemaPlayScene({
  actId,
  src,
  phoneSrc,
  poster,
  alt,
  textRevealAt = 0.5,
  objectPosition = "center",
  layout = "bleed",
  panelSide = "left",
  mediaSize = "half",
  solidPanel = true,
  panelCover = "side",
  children,
  className = "",
}: CinemaPlaySceneProps) {
  const cinema = useCinemaCue();
  const videoRef = useRef<HTMLVideoElement>(null);
  const fallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseRef = useRef<Phase>("idle");
  const revealArmedRef = useRef(false);
  const homeBootedRef = useRef(false);
  const cancelTapRef = useRef<(() => void) | null>(null);
  const startPlayRef = useRef<() => void>(() => undefined);

  const [phase, setPhase] = useState<Phase>("idle");
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(actId === "home");
  const [reduced, setReduced] = useState(false);
  const [copyRevealed, setCopyRevealed] = useState(false);
  const isHome = actId === "home";

  const cue = cinema?.cue;
  const cueToken = cue?.token;
  const cueId = cue?.id;
  const cueMode = cue?.mode;

  const setPhaseBoth = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const clearFallback = () => {
    if (fallbackRef.current) {
      clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
  };

  const freezeLastFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    const duration = video.duration;
    if (Number.isFinite(duration) && duration > 0) {
      try {
        video.currentTime = Math.max(duration - 0.05, 0);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const markPlayed = cinema?.markPlayed;

  const revealCopy = useCallback(() => {
    if (revealArmedRef.current) return;
    revealArmedRef.current = true;
    setCopyRevealed(true);
  }, []);

  const showFinal = useCallback(() => {
    clearFallback();
    freezeLastFrame();
    revealCopy();
    setPhaseBoth("done");
    markPlayed?.(actId);
  }, [actId, markPlayed, freezeLastFrame, revealCopy]);

  const startPlay = useCallback(
    async (opts?: { fromStart?: boolean }) => {
      if (hasCinemaPlayed(actId)) {
        showFinal();
        return;
      }
      noteCinemaStarted(actId);
      if (reduced) {
        showFinal();
        return;
      }

      const video = videoRef.current;
      if (!video) return;

      const fromStart = opts?.fromStart !== false;

      cancelTapRef.current?.();
      setPhaseBoth("playing");
      // Phones show the film above the text, so both can run together.
      if (window.matchMedia("(max-width: 767px)").matches) revealCopy();

      try {
        video.muted = true;
        video.playbackRate = PLAYBACK_RATE;
        if (fromStart) {
          video.pause();
          if (video.readyState >= 1) video.currentTime = 0;
        }
      } catch {
        /* ignore */
      }

      clearFallback();
      fallbackRef.current = setTimeout(() => {
        if (phaseRef.current === "playing") showFinal();
      }, FALLBACK_MS);

      try {
        await video.play();
      } catch (error) {
        if (!(error instanceof DOMException) || error.name !== "NotAllowedError") {
          showFinal();
          return;
        }
        // iPhone Low Power Mode blocks films until the visitor taps: keep the first frame and wait.
        clearFallback();
        revealCopy();
        setPhaseBoth("idle");
        const onTap = () => startPlayRef.current();
        window.addEventListener("click", onTap, { once: true });
        cancelTapRef.current = () => window.removeEventListener("click", onTap);
      }
    },
    [actId, reduced, revealCopy, showFinal],
  );

  useEffect(() => {
    startPlayRef.current = () => void startPlay({ fromStart: true });
  }, [startPlay]);

  useEffect(() => () => cancelTapRef.current?.(), []);

  useLayoutEffect(() => {
    if (!hasCinemaPlayed(actId)) return;
    showFinal();
  }, [actId, showFinal]);

  useEffect(() => () => markCinemaPlayedIfHeld(actId), [actId]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setReady(true);
      revealArmedRef.current = true;
      setCopyRevealed(true);
      setPhaseBoth("done");
    }
  }, []);

  // Hero: start walk-1 the moment the page can play, don't wait on scroll cues.
  useEffect(() => {
    if (!isHome || reduced) return;

    let cancelled = false;
    const video = videoRef.current;
    if (!video) return;

    const boot = async () => {
      if (cancelled || homeBootedRef.current) return;
      homeBootedRef.current = true;
      await startPlay({ fromStart: true });
    };

    const onCanPlay = () => {
      video.removeEventListener("canplay", onCanPlay);
      void boot();
    };

    if (video.readyState >= 2) {
      void boot();
    } else {
      video.addEventListener("canplay", onCanPlay);
      void video.play().catch(() => undefined);
    }

    return () => {
      cancelled = true;
      video.removeEventListener("canplay", onCanPlay);
    };
  }, [isHome, reduced, startPlay]);

  useEffect(() => {
    if (cueId !== actId || cueToken == null || !cueMode) return;

    let cancelled = false;

    if (reduced) {
      showFinal();
      return;
    }

    const run = () => {
      if (cancelled) return;
      if (cueMode === "final") {
        showFinal();
        return;
      }
      // Already introduced, stay on final frame / revealed copy.
      if (isHome && homeBootedRef.current && phaseRef.current !== "idle") {
        if (phaseRef.current !== "playing") showFinal();
        return;
      }
      void startPlay({ fromStart: true });
    };

    const video = videoRef.current;
    if (video && video.readyState >= 1) {
      run();
      return () => {
        cancelled = true;
      };
    }

    const onReady = () => {
      window.clearTimeout(slow);
      video?.removeEventListener("loadedmetadata", onReady);
      run();
    };
    // Slow connection: show the text now, and let the film start as soon as it has loaded.
    const slow = window.setTimeout(() => {
      video?.removeEventListener("loadedmetadata", onReady);
      if (cancelled) return;
      revealCopy();
      run();
    }, SLOW_FILM_MS);
    setNear(true);
    video?.addEventListener("loadedmetadata", onReady);
    const raf = window.requestAnimationFrame(() => {
      if (videoRef.current && videoRef.current.readyState >= 1) onReady();
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      window.clearTimeout(slow);
      video?.removeEventListener("loadedmetadata", onReady);
    };
  }, [cueId, cueMode, cueToken, actId, isHome, reduced, revealCopy, showFinal, startPlay]);

  useEffect(() => {
    if (phase === "done" && ready) freezeLastFrame();
  }, [phase, ready, freezeLastFrame]);

  useEffect(() => {
    if (phase !== "playing") return;
    return holdNavForVideo();
  }, [phase]);

  useEffect(() => () => clearFallback(), []);

  const onTimeUpdate = () => {
    if (revealArmedRef.current || phaseRef.current !== "playing") return;
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (video.currentTime / video.duration >= textRevealAt) {
      revealCopy();
    }
  };

  const revealed = copyRevealed || reduced;
  const panelFrom = panelSide === "right" ? "right" : "left";

  // Phones: show the text as soon as the section scrolls in, whatever the film is doing.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !window.matchMedia("(max-width: 767px)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        revealCopy();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced, revealCopy]);

  // Fetch each film only when it is at most one screen away, and never before the page itself has loaded.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || near) return;
    let observer: IntersectionObserver | null = null;
    const watch = () => {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          setNear(true);
        },
        { rootMargin: "100% 0px" },
      );
      observer.observe(video);
    };
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      observer?.disconnect();
    };
  }, [near, reduced]);

  useEffect(() => {
    const video = videoRef.current;
    if (near && video && video.readyState === 0 && video.networkState !== HTMLMediaElement.NETWORK_LOADING) {
      video.load();
    }
  }, [near]);

  const videoEl = !reduced ? (
    <video
      ref={videoRef}
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition }}
      poster={poster}
      muted
      playsInline
      autoPlay={isHome}
      preload={near ? "auto" : "none"}
      aria-label={alt}
      onLoadedMetadata={(e) => {
        setReady(true);
        if (!isHome && phaseRef.current !== "playing") e.currentTarget.pause();
      }}
      onCanPlay={() => setReady(true)}
      onPlaying={() => {
        // Time the film from when it really starts, not from when it was asked to.
        if (phaseRef.current === "playing") {
          clearFallback();
          fallbackRef.current = setTimeout(showFinal, FALLBACK_MS);
        }
        if (isHome && phaseRef.current === "idle") {
          setPhaseBoth("playing");
          homeBootedRef.current = true;
        }
      }}
      onTimeUpdate={onTimeUpdate}
      onEnded={() => showFinal()}
    >
      <source src={phoneSrc} type="video/mp4" media="(max-width: 767px)" />
      <source
        src={src}
        type="video/mp4"
        onError={() => {
          setReady(true);
          showFinal();
        }}
      />
    </video>
  ) : null;

  /* Split: phone = compact video over copy; tablet+ = side-by-side. */
  if (layout === "split") {
    const copyOnLeft = panelSide === "left";
    const frameSize =
      mediaSize === "narrow"
        ? "h-[clamp(8.5rem,26svh,13rem)] w-full sm:w-auto sm:h-[min(36vh,17rem)] sm:max-w-[16rem] md:h-[min(58vh,26rem)] md:max-w-[22rem] lg:h-[min(78vh,44.1rem)] lg:max-w-[41rem]"
        : "h-[clamp(8.5rem,26svh,13rem)] w-full sm:w-auto sm:h-[min(38vh,18rem)] sm:max-w-[18rem] md:h-[min(60vh,28rem)] md:max-w-[24rem] lg:h-[min(80vh,46.2rem)] lg:max-w-[43rem]";

    const media = (
      <div className="flex shrink-0 items-center justify-center px-5 pb-2 pt-[max(4.25rem,calc(env(safe-area-inset-top)+3.25rem))] sm:px-8 sm:pb-5 md:basis-[46%] md:justify-end md:pb-10 md:pt-24 lg:basis-[54%] lg:px-10 lg:pb-14 lg:pt-28">
        <div className={`relative overflow-hidden sm:aspect-[1074/1024] bg-[#f5f5f7] ${frameSize}`}>
          {!ready && !reduced ? <div className="media-skeleton absolute inset-0" aria-hidden /> : null}
          {videoEl}
        </div>
      </div>
    );

    const copy = children ? (
      <div className="act-overlay flex min-h-0 flex-1 flex-col justify-start overflow-y-auto overscroll-contain px-5 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-2 sm:px-8 sm:pt-3 md:justify-center md:overflow-visible md:px-10 md:pb-12 md:pt-24 lg:px-12 lg:pb-16 lg:pt-28">
        <div className="mx-auto w-full max-w-lg md:mx-0">{children}</div>
      </div>
    ) : null;

    return (
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden bg-paper md:flex-row md:items-center ${className}`}
        data-revealed={revealed ? "true" : "false"}
        data-cinema-phase={phase}
        data-cinema-layout="split"
      >
        {copyOnLeft ? (
          <>
            <div className="order-1 shrink-0 md:order-2">{media}</div>
            <div className="order-2 flex min-h-0 flex-1 flex-col md:order-1">{copy}</div>
          </>
        ) : (
          <>
            <div className="order-1 shrink-0">{media}</div>
            <div className="order-2 flex min-h-0 flex-1 flex-col">{copy}</div>
          </>
        )}
      </div>
    );
  }

  /* Bleed: full video + copy (solid sliding panel, full wash, or text-only fade). */
  const coverFull = solidPanel && panelCover === "full";

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-paper ${className}`}
      data-revealed={revealed ? "true" : "false"}
      data-cinema-phase={phase}
      data-panel-side={panelFrom}
      data-solid-panel={solidPanel ? "true" : "false"}
      data-panel-cover={coverFull ? "full" : "side"}
    >
      <div className="absolute inset-0 bg-paper" aria-hidden />
      {!ready && !reduced ? <div className="media-skeleton absolute inset-0 z-0" aria-hidden /> : null}

      <div className="cinema-film absolute inset-0 z-[1]">{videoEl}</div>

      {children ? (
        coverFull ? (
          <>
            <div className="cinema-wash absolute inset-0 z-10 bg-paper" aria-hidden />
            <div className="cinema-copy-full absolute inset-0 z-20">
              <div className="cinema-copy-inner w-full max-w-lg">{children}</div>
            </div>
          </>
        ) : solidPanel ? (
          <div
            className={`cinema-copy-panel absolute inset-y-0 z-10 flex w-full max-w-xl items-center bg-paper px-5 pb-16 pt-24 sm:max-w-2xl sm:px-8 sm:pt-28 lg:max-w-[min(36rem,48%)] lg:px-10 xl:max-w-[min(40rem,46%)] ${
              panelFrom === "right" ? "right-0" : "left-0"
            }`}
          >
            <div className="cinema-copy-inner w-full max-w-lg">{children}</div>
          </div>
        ) : (
          <div
            className={`absolute inset-0 z-10 flex items-end px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-24 sm:px-8 sm:pb-24 ${
              panelFrom === "right" ? "justify-end" : "justify-start"
            }`}
          >
            <div className="cinema-text-only w-full max-w-xl">{children}</div>
          </div>
        )
      ) : null}
    </div>
  );
}
