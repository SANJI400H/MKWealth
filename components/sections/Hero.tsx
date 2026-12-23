"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import PhoneHeroFilm from "@/components/sections/PhoneHeroFilm";
import BookMeetingLink from "@/components/ui/BookMeetingLink";
import { siteConfig } from "@/lib/site-config";
import {
  hasCinemaPlayed,
  markCinemaPlayed,
  markCinemaPlayedIfHeld,
  noteCinemaStarted,
} from "@/components/motion/cinemaSession";
import { holdNavForVideo } from "@/components/motion/navPlayback";
import { videoActs } from "@/content/videos";

const proof = [
  { label: "RERA", value: "92787" },
  { label: "Huspy", value: "No.1 Broker" },
  { label: "Client assets", value: "USD 1B+" },
];

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [settled, setSettled] = useState(false);

  useLayoutEffect(() => {
    if (hasCinemaPlayed("home")) {
      videoRef.current?.pause();
      setSettled(true);
      return;
    }

    noteCinemaStarted("home");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Phones: headline and buttons show at once. The film plays above them (PhoneHeroFilm).
    const phone = window.matchMedia("(max-width: 767px)").matches;
    if (reduce || phone) {
      markCinemaPlayed("home");
      setSettled(true);
      return;
    }

    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    void video.play().catch(() => {
      markCinemaPlayed("home");
      setSettled(true);
    });

    return () => markCinemaPlayedIfHeld("home");
  }, []);

  useEffect(() => {
    if (hasCinemaPlayed("home")) return;
    // Larger screens: a short intro at most, and any scroll, tap or key skips it.
    const timer = window.setTimeout(() => setSettled(true), 3500);
    const skip = () => setSettled(true);
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((name) => window.addEventListener(name, skip, { once: true, passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, skip));
    };
  }, []);

  useEffect(() => {
    if (settled) return;
    return holdNavForVideo();
  }, [settled]);

  useEffect(() => {
    if (!settled) return;
    markCinemaPlayed("home");
    videoRef.current?.pause();
  }, [settled]);

  return (
    <section
      id="home"
      className="cinema-section relative overflow-hidden bg-paper"
      aria-label="Introduction"
      data-revealed="true"
    >
      <video
        ref={videoRef}
        muted
        playsInline
        preload="auto"
        onEnded={() => setSettled(true)}
        onError={() => setSettled(true)}
        aria-hidden={settled}
        className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
          settled ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {/* Phones use the lighter copy in PhoneHeroFilm. Reduced-motion visitors download neither. */}
        <source
          src={videoActs.act1.src}
          type="video/mp4"
          media="(min-width: 768px) and (prefers-reduced-motion: no-preference)"
        />
      </video>

      <div
        className={`relative z-10 flex h-full flex-col transition-opacity duration-700 ease-out ${
          settled ? "opacity-100" : "opacity-100 md:pointer-events-none md:opacity-0"
        }`}
      >
        <div className="mx-auto flex min-h-0 w-full max-w-content flex-1 flex-col-reverse gap-4 px-5 pb-4 pt-[calc(3.5rem+env(safe-area-inset-top,0px)+1rem)] sm:px-8 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(6.75rem,0.85fr)] md:items-center md:gap-8 md:pb-0 md:pt-24">
          <div className="w-full shrink-0 text-left">
            <p className="font-display text-xl font-bold tracking-tight text-maroon sm:text-3xl md:text-4xl">
              {siteConfig.name}
            </p>
            <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted sm:text-xs">
              {siteConfig.role}
            </p>
            <h1 className="display mt-3 max-w-xl text-[1.75rem] leading-[1.1] text-ink sm:mt-4 sm:text-5xl md:text-[3.15rem]">
              Vision First.
              <br />
              Strategy Second.
              <br />
              Property Third.
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted sm:mt-4 sm:text-lg">
              Numbers-led property portfolio strategies that begin with your objectives before any unit.
            </p>
            <div className="cta-row mt-5 w-full md:justify-start">
              <BookMeetingLink href="/strategy-session" className="btn-primary w-full justify-center sm:w-auto" />
              <Link href="/guide" className="btn-ghost-dark w-full justify-center sm:w-auto">
                Free Guide
              </Link>
            </div>
          </div>

          <div className="relative min-h-[8rem] w-full flex-1 overflow-hidden bg-[#a3b1b4] md:h-full md:flex-none md:self-center md:min-h-[70vh]">
            <Image
              src="/images/morgan-hero-white.jpg"
              alt="Morgan Kaiser in a white shirt, holding Huspy awards"
              fill
              priority
              sizes="(min-width: 768px) 42vw, 100vw"
              className={`object-cover object-[50%_25%] transition md:object-contain md:object-center duration-700 ease-out ${
                settled ? "translate-x-0 opacity-100" : "opacity-100 md:translate-x-8 md:opacity-0"
              }`}
            />
            <PhoneHeroFilm />
          </div>
        </div>

        <ul className="border-t border-line bg-paper/95">
          <li className="mx-auto grid max-w-content grid-cols-3">
            {proof.map((item) => (
              <div key={item.label} className="border-line px-5 py-3 sm:px-4 sm:border-l sm:first:border-l-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{item.label}</p>
                <p className="mt-1 font-display text-sm font-bold text-ink sm:text-base">{item.value}</p>
              </div>
            ))}
          </li>
        </ul>
      </div>
    </section>
  );
}
