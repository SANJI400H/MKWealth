/**
 * Homepage cinema acts, locked mapping:
 *   walk-1 → Hero
 *   walk-2 → About
 *   walk-3 → Services
 *
 * Posters are the first frame of each film. morgan-portrait.jpg / walk-wave-poster are
 * unrelated photos and must not be used as cinema backgrounds.
 * phoneSrc is the same film at 1280px wide, for screens under 768px.
 */
export const videoActs = {
  act1: {
    src: "/videos/walk-1-1440.mp4",
    phoneSrc: "/videos/walk-1-phone-hd.mp4",
    poster: "/videos/walk-1-start-hd.jpg",
    textRevealAt: 0.5,
    heightMultiplier: 3,
    alt: "Morgan Kaiser walking into frame",
  },
  act2: {
    src: "/videos/walk-2-1440.mp4",
    phoneSrc: "/videos/walk-2-phone-hd.mp4",
    poster: "/videos/walk-2-start-hd.jpg",
    textRevealAt: 0.5,
    heightMultiplier: 3,
    alt: "Morgan Kaiser about sequence",
  },
  act3: {
    src: "/videos/walk-3-1440.mp4",
    phoneSrc: "/videos/walk-3-phone-hd.mp4",
    poster: "/videos/walk-3-start-hd.jpg",
    textRevealAt: 0.5,
    heightMultiplier: 2.8,
    alt: "Morgan Kaiser presenting services",
  },
} as const;

export type VideoActId = keyof typeof videoActs;
