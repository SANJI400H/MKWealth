"use client";

import {
 createContext,
 useCallback,
 useContext,
 useEffect,
 useMemo,
 useRef,
 useState,
 type ReactNode,
} from "react";
import { hasCinemaPlayed, markCinemaPlayed } from "@/components/motion/cinemaSession";

/** Video cinema acts, cue play/final on arrive */
export const CINEMA_IDS = ["home", "about", "services"] as const;
export type CinemaId = (typeof CINEMA_IDS)[number];

/**
 * Full opening snap sequence: cinema film, then Philosophy.
 * One wheel/swipe = one section. After Philosophy, free document scroll resumes.
 */
export const OPENING_SNAP_IDS = ["home", "about", "services", "philosophy"] as const;
export type OpeningSnapId = (typeof OPENING_SNAP_IDS)[number];

export type CinemaArriveMode = "play" | "final";

type CinemaCue = {
 id: CinemaId;
 mode: CinemaArriveMode;
 token: number;
};

type CinemaContextValue = {
 cue: CinemaCue;
 markPlayed: (id: CinemaId) => void;
};

const CinemaContext = createContext<CinemaContextValue | null>(null);

export function useCinemaCue() {
 return useContext(CinemaContext);
}

const SNAP_DURATION_DESKTOP_MS = 1100;
const SNAP_DURATION_TABLET_MS = 980;
const SNAP_DURATION_PHONE_MS = 820;

function snapDurationMs() {
 if (typeof window === "undefined") return SNAP_DURATION_DESKTOP_MS;
 if (window.matchMedia("(max-width: 767px)").matches) return SNAP_DURATION_PHONE_MS;
 if (window.matchMedia("(max-width: 1023px)").matches) return SNAP_DURATION_TABLET_MS;
 return SNAP_DURATION_DESKTOP_MS;
}

function touchSnapThreshold() {
 if (typeof window === "undefined") return 48;
 return window.matchMedia("(max-width: 767px)").matches ? 52 : 40;
}

function isCinemaId(id: string): id is CinemaId {
 return (CINEMA_IDS as readonly string[]).includes(id);
}

function isOpeningSnapId(id: string): id is OpeningSnapId {
 return (OPENING_SNAP_IDS as readonly string[]).includes(id);
}

function prefersReducedMotion() {
 return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function easeInOutCubic(t: number) {
 return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function scrollTopForId(id: string) {
 const el = document.getElementById(id);
 if (!el) return null;
 return el.getBoundingClientRect().top + window.scrollY;
}

function snapZoneBottom() {
 const el = document.getElementById("philosophy");
 if (!el) {
 const services = document.getElementById("services");
 return (services?.offsetTop ?? 0) + (services?.offsetHeight ?? window.innerHeight);
 }
 return el.offsetTop + el.offsetHeight;
}

function animateScrollTo(
 top: number,
 onDone?: () => void,
 durationMs = snapDurationMs(),
): () => void {
 const from = window.scrollY;
 const distance = top - from;

 if (Math.abs(distance) < 2 || prefersReducedMotion()) {
 window.scrollTo({ top, behavior: "auto" });
 onDone?.();
 return () => undefined;
 }

 let raf = 0;
 let cancelled = false;
 const start = performance.now();

 const tick = (now: number) => {
 if (cancelled) return;
 const t = Math.min(1, (now - start) / durationMs);
 window.scrollTo({ top: from + distance * easeInOutCubic(t), behavior: "auto" });
 if (t < 1) {
 raf = window.requestAnimationFrame(tick);
 } else {
 onDone?.();
 }
 };

 raf = window.requestAnimationFrame(tick);
 return () => {
 cancelled = true;
 window.cancelAnimationFrame(raf);
 };
}

function scrollToId(id: string, onDone?: () => void) {
 const top = scrollTopForId(id);
 if (top == null) {
 onDone?.();
 return () => undefined;
 }
 return animateScrollTo(top, onDone);
}

/**
 * One wheel / swipe = one opening section.
 * Video cues only for home / about / services.
 * Philosophy snaps as a full editorial act, then normal document scrolling.
 * A section taller than the screen can be read before the next snap.
 */
export default function CinemaController({ children }: { children: ReactNode }) {
 const indexRef = useRef(0);
 const cooldownRef = useRef(false);
 const playedRef = useRef(new Set<string>());
 const touchYRef = useRef<number | null>(null);
 const touchIndexRef = useRef(0);
 const tokenRef = useRef(0);
 const lastCueRef = useRef<CinemaId | null>(null);
 const cancelScrollRef = useRef<(() => void) | null>(null);

 const [cue, setCue] = useState<CinemaCue>({
 id: "home",
 mode: "play",
 token: 0,
 });

 const markPlayed = useCallback((id: CinemaId) => {
 playedRef.current.add(id);
 markCinemaPlayed(id);
 }, []);

 const emitCue = useCallback((id: CinemaId, mode: CinemaArriveMode) => {
 tokenRef.current += 1;
 lastCueRef.current = id;
 setCue({ id, mode, token: tokenRef.current });
 }, []);

 useEffect(() => {
 for (const id of CINEMA_IDS) {
 if (hasCinemaPlayed(id)) playedRef.current.add(id);
 }
 indexRef.current = 0;
 window.scrollTo({ top: 0, behavior: "auto" });
 emitCue("home", hasCinemaPlayed("home") ? "final" : "play");

 const goSnap = (index: number, prefer: CinemaArriveMode) => {
 if (index < 0 || index >= OPENING_SNAP_IDS.length) return;
 const id = OPENING_SNAP_IDS[index];
 indexRef.current = index;

 cancelScrollRef.current?.();
 cancelScrollRef.current = scrollToId(id, () => {
 if (isCinemaId(id)) {
 const mode: CinemaArriveMode =
 prefer === "final" || playedRef.current.has(id) ? "final" : "play";
 emitCue(id, mode);
 }
 cancelScrollRef.current = null;
 });
 };

 const releaseToBrowse = () => {
 cancelScrollRef.current?.();
 cancelScrollRef.current = scrollToId("invest", () => {
 cancelScrollRef.current = null;
 });
 };

 const canLeaveSection = (dir: 1 | -1) => {
 const el = document.getElementById(OPENING_SNAP_IDS[indexRef.current]);
 if (!el || el.scrollHeight <= window.innerHeight + 8) return true;
 const rect = el.getBoundingClientRect();
 if (dir > 0) return rect.bottom <= window.innerHeight + 12;
 return rect.top >= -12;
 };

 const snap = (dir: 1 | -1) => {
 if (cooldownRef.current) return;
 cooldownRef.current = true;
 window.setTimeout(() => {
 cooldownRef.current = false;
 }, snapDurationMs() + 100);

 const zoneBottom = snapZoneBottom();
 const inSnap = window.scrollY < zoneBottom - 24;

 if (!inSnap) {
 if (dir < 0) goSnap(OPENING_SNAP_IDS.length - 1, "final");
 return;
 }

 const next = indexRef.current + dir;

 if (dir > 0 && indexRef.current >= OPENING_SNAP_IDS.length - 1) {
 releaseToBrowse();
 return;
 }
 if (next < 0) return;

 goSnap(next, dir > 0 ? "play" : "final");
 };

 const onWheel = (e: WheelEvent) => {
 const zoneBottom = snapZoneBottom();
 const inSnap = window.scrollY < zoneBottom - 24;
 const pullingBack = !inSnap && e.deltaY < 0 && window.scrollY <= zoneBottom + 120;

 if (!inSnap && !pullingBack) return;
 if (inSnap && !canLeaveSection(e.deltaY > 0 ? 1 : -1)) return;

 e.preventDefault();
 if (Math.abs(e.deltaY) < 6) return;
 snap(e.deltaY > 0 ? 1 : -1);
 };

 const onKey = (e: KeyboardEvent) => {
 const zoneBottom = snapZoneBottom();
 if (window.scrollY >= zoneBottom - 24) return;

 if (["ArrowDown", "PageDown", " "].includes(e.key)) {
 if (!canLeaveSection(1)) return;
 e.preventDefault();
 snap(1);
 } else if (["ArrowUp", "PageUp"].includes(e.key)) {
 if (!canLeaveSection(-1)) return;
 e.preventDefault();
 snap(-1);
 }
 };

 const onTouchStart = (e: TouchEvent) => {
 touchYRef.current = e.touches[0]?.clientY ?? null;
 touchIndexRef.current = indexRef.current;
 };

 const onTouchEnd = (e: TouchEvent) => {
 const start = touchYRef.current;
 touchYRef.current = null;
 if (start == null) return;

 const zoneBottom = snapZoneBottom();
 const inSnap = window.scrollY < zoneBottom - 24;
 if (!inSnap) return;

 const end = e.changedTouches[0]?.clientY ?? start;
 const dy = start - end;
 if (Math.abs(dy) < touchSnapThreshold()) return;
 const dir = dy > 0 ? 1 : -1;
 // A long swipe has already scrolled closer to the next section. Count from where the
 // finger went down, or that section and its film would be skipped.
 indexRef.current = touchIndexRef.current;
 if (!canLeaveSection(dir)) return;
 snap(dir);
 };

 const onGoto = (e: Event) => {
 const id = (e as CustomEvent<{ id: string }>).detail?.id;
 if (!id) return;

 if (isOpeningSnapId(id)) {
 const idx = OPENING_SNAP_IDS.indexOf(id);
 goSnap(idx, "final");
 return;
 }

 cancelScrollRef.current?.();
 cancelScrollRef.current = scrollToId(id);
 };

 // Arrived without a snap (fast second swipe, scrollbar, browser jump): cue the section
 // anyway, otherwise its text would stay hidden.
 let idleTimer = 0;
 const onScrollIdle = () => {
 if (cancelScrollRef.current) return;
 const id = OPENING_SNAP_IDS[indexRef.current];
 if (!isCinemaId(id) || id === lastCueRef.current) return;
 const top = document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
 if (Math.abs(top) > window.innerHeight * 0.5) return;
 emitCue(id, playedRef.current.has(id) ? "final" : "play");
 };

 const onScroll = () => {
 if (cancelScrollRef.current) return;

 let best = indexRef.current;
 let bestDist = Infinity;
 OPENING_SNAP_IDS.forEach((snapId, i) => {
 const el = document.getElementById(snapId);
 if (!el) return;
 const dist = Math.abs(el.getBoundingClientRect().top);
 if (dist < bestDist) {
 bestDist = dist;
 best = i;
 }
 });
 indexRef.current = best;

 window.clearTimeout(idleTimer);
 idleTimer = window.setTimeout(onScrollIdle, 180);
 };

 window.addEventListener("wheel", onWheel, { passive: false, capture: true });
 window.addEventListener("keydown", onKey);
 window.addEventListener("touchstart", onTouchStart, { passive: true });
 window.addEventListener("touchend", onTouchEnd, { passive: true });
 window.addEventListener("cinema:goto", onGoto);
 window.addEventListener("scroll", onScroll, { passive: true });

 return () => {
 window.clearTimeout(idleTimer);
 cancelScrollRef.current?.();
 cancelScrollRef.current = null;
 window.removeEventListener("wheel", onWheel, true);
 window.removeEventListener("keydown", onKey);
 window.removeEventListener("touchstart", onTouchStart);
 window.removeEventListener("touchend", onTouchEnd);
 window.removeEventListener("cinema:goto", onGoto);
 window.removeEventListener("scroll", onScroll);
 };
 }, [emitCue]);

 const value = useMemo(() => ({ cue, markPlayed }), [cue, markPlayed]);

 return (
 <CinemaContext.Provider value={value}>
 <div id="cinema-root" className="relative">
 {children}
 </div>
 </CinemaContext.Provider>
 );
}
