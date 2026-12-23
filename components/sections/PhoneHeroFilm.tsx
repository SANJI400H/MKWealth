"use client";

import { useEffect, useRef, useState } from "react";
import { hasCinemaPlayed, markCinemaPlayed } from "@/components/motion/cinemaSession";
import { videoActs } from "@/content/videos";

const FILM_ID = "home-phone";
const PHONE_WITH_MOTION = "(max-width: 767px) and (prefers-reduced-motion: no-preference)";

/**
 * Phones only: the opening film plays once over the hero photo, then fades to it.
 * The headline and buttons below never wait for it.
 */
export default function PhoneHeroFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || hasCinemaPlayed(FILM_ID) || !window.matchMedia(PHONE_WITH_MOTION).matches) {
      setDone(true);
      return;
    }

    let active = true;
    const play = () => {
      video.muted = true;
      return video.play();
    };
    const onTap = () => void play().catch(() => active && setDone(true));

    play().catch((error: unknown) => {
      if (!active) return;
      // iPhone Low Power Mode blocks films until the visitor taps: keep the first frame and wait.
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        window.addEventListener("click", onTap, { once: true });
      } else {
        setDone(true);
      }
    });

    return () => {
      active = false;
      window.removeEventListener("click", onTap);
      if (video.currentTime > 0.5) markCinemaPlayed(FILM_ID);
    };
  }, []);

  const finish = () => {
    markCinemaPlayed(FILM_ID);
    setDone(true);
  };

  return (
    <video
      ref={videoRef}
      muted
      playsInline
      preload="none"
      poster={videoActs.act1.poster}
      aria-hidden
      onEnded={finish}
      className={`absolute inset-0 h-full w-full object-cover object-[12%_5%] transition-opacity duration-700 motion-reduce:hidden md:hidden ${
        done ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <source src={videoActs.act1.phoneSrc} type="video/mp4" media={PHONE_WITH_MOTION} onError={finish} />
    </video>
  );
}
