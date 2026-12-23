"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CinemaPlayScene from "@/components/motion/CinemaPlayScene";
import MaroonGlassTile from "@/components/ui/MaroonGlassTile";
import { homepageServices, type ServiceItem } from "@/content/services";
import { videoActs } from "@/content/videos";

const serviceAnchors: Record<string, string> = {
  strategy: "strategy",
  underwriting: "underwriting",
  "off-plan": "acquisition",
  portfolio: "portfolio",
  mortgage: "financing",
  visa: "coordination",
};

function ServiceCard({ service, index }: { service: ServiceItem; index: number }) {
  return (
    <MaroonGlassTile
      href={`/work-with-morgan#${serviceAnchors[service.id] ?? service.id}`}
      index={index}
      dense
      className="service-card"
    >
      <span className="flex items-start justify-between gap-3">
        <span>
          <span className="block font-display text-[14px] font-bold text-white sm:text-[15px]">
            {service.title}
          </span>
          <span className="mt-1 hidden text-[12px] leading-snug text-white/80 [@media(min-width:1024px)_and_(min-height:861px)]:block">
            {service.summary}
          </span>
        </span>
        <ArrowUpRight
          size={15}
          strokeWidth={1.25}
          className="mt-0.5 shrink-0 text-white/80 transition group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden
        />
      </span>
    </MaroonGlassTile>
  );
}

export default function Services() {
  const act = videoActs.act3;

  return (
    <section id="services" className="cinema-section relative overflow-hidden bg-paper" aria-label="Services">
      <CinemaPlayScene
        actId="services"
        src={act.src}
        phoneSrc={act.phoneSrc}
        poster={act.poster}
        alt={act.alt}
        textRevealAt={act.textRevealAt}
        layout="split"
        panelSide="left"
        mediaSize="narrow"
        objectPosition="center center"
      >
        <div className="flex min-h-0 flex-col">
          <p className="eyebrow">Work With Morgan</p>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-muted sm:mt-2">
            Morgan and a trained team support investors across several continents, from first strategy to handover.
          </p>
          <h2 className="display mt-2 max-w-md text-[1.55rem] leading-[1.08] text-ink sm:mt-4 sm:text-5xl">
            Strategy through
            <br />
            residency.
          </h2>
          <div className="relative mt-3 min-h-0 sm:mt-4">
            <div aria-hidden className="pointer-events-none absolute -inset-x-6 -inset-y-4">
              <div className="absolute left-0 top-6 h-36 w-36 rounded-full bg-maroon/40 blur-3xl" />
              <div className="absolute right-0 top-1/3 h-32 w-32 rounded-full bg-maroon/30 blur-3xl" />
            </div>
            <div className="relative grid grid-cols-2 gap-2">
              {homepageServices.map((service, index) => (
                <ServiceCard key={service.id} service={service} index={index} />
              ))}
            </div>
          </div>
          <Link href="/work-with-morgan" className="btn-ghost-dark mt-4 w-full justify-center sm:mt-6 sm:w-auto">
            Explore Services →
          </Link>
        </div>
      </CinemaPlayScene>
    </section>
  );
}
