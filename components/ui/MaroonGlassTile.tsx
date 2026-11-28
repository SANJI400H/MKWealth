"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

const easeOut = [0.16, 1, 0.3, 1] as const;

/**
 * Rich maroon glass — colour-first, then frost.
 * Avoid low-alpha washes on paper (they read as faded rose).
 */
const glassClass =
  "relative overflow-hidden rounded-2xl border border-white/40 " +
  "bg-[linear-gradient(155deg,rgba(130,38,58,0.94)_0%,rgba(104,26,43,0.92)_48%,rgba(72,16,30,0.96)_100%)] " +
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(0,0,0,0.18),0_12px_40px_-12px_rgba(104,26,43,0.55)] " +
  "backdrop-blur-xl backdrop-saturate-200";

type MaroonGlassTileProps = {
  children: ReactNode;
  className?: string;
  href?: string;
  index?: number;
  dense?: boolean;
};

/** Modern maroon glass surface — Services, Tools calculators, feature cards. */
export default function MaroonGlassTile({
  children,
  className = "",
  href,
  index = 0,
  dense = false,
}: MaroonGlassTileProps) {
  const reduceMotion = useReducedMotion();

  const inner = (
    <>
      {/* Specular rim — top-left light catch */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(120%_80%_at_0%_0%,rgba(255,255,255,0.32)_0%,transparent_42%)]"
      />
      {/* Depth wash — keeps bottom edge rich, not chalky */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[linear-gradient(180deg,transparent_35%,rgba(40,8,16,0.35)_100%)]"
      />
      {/* Frost film */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[1px] rounded-[15px] bg-white/[0.06] ring-1 ring-inset ring-white/20"
      />
      {!reduceMotion ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent"
          initial={{ x: "-20%", opacity: 0 }}
          animate={{ x: ["-20%", "320%"], opacity: [0, 0.55, 0] }}
          transition={{
            duration: 4.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.8 + index * 0.35,
            repeatDelay: 2.2,
          }}
        />
      ) : null}
      <div
        className={`relative z-[1] flex h-full flex-col ${dense ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}
      >
        {children}
      </div>
    </>
  );

  const motionProps = {
    initial: reduceMotion ? false : ({ opacity: 0, y: 12 } as const),
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.35 },
    whileHover: reduceMotion
      ? undefined
      : {
          y: -4,
          scale: 1.01,
          transition: { duration: 0.22, ease: easeOut },
        },
    transition: { duration: 0.45, delay: reduceMotion ? 0 : index * 0.05, ease: easeOut },
    className: `${glassClass} ${className}`,
  };

  if (href) {
    return (
      <motion.div {...motionProps}>
        <Link
          href={href}
          className="group block h-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
        >
          {inner}
        </Link>
      </motion.div>
    );
  }

  return <motion.div {...motionProps}>{inner}</motion.div>;
}
