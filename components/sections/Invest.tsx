"use client";

import Link from "next/link";
import RevealOnScroll from "@/components/ui/RevealOnScroll";
import EditorialCarousel from "@/components/ui/EditorialCarousel";
import { catalogueShelves, getShelfProjects } from "@/content/invest-catalogue";

function ShelfCard({ shelf }: { shelf: (typeof catalogueShelves)[number] }) {
  const projects = getShelfProjects(shelf.id);

  return (
    <Link
      href={shelf.href}
      className="card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/40 bg-[linear-gradient(155deg,rgba(130,38,58,0.94)_0%,rgba(104,26,43,0.92)_48%,rgba(72,16,30,0.96)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(0,0,0,0.18),0_12px_40px_-12px_rgba(104,26,43,0.55)] backdrop-blur-xl backdrop-saturate-200"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(120%_80%_at_0%_0%,rgba(255,255,255,0.32)_0%,transparent_42%)]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[linear-gradient(180deg,transparent_35%,rgba(40,8,16,0.35)_100%)]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[1px] rounded-[15px] bg-white/[0.06] ring-1 ring-inset ring-white/20"
      />
      <div className="card-pad relative flex flex-1 flex-col">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">{shelf.kicker}</p>
        <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white transition group-hover:text-white sm:text-3xl">
          {shelf.name}
        </h3>
        <p className="mt-3 text-base leading-[1.75] text-white/80 sm:text-[1.0625rem]">{shelf.summary}</p>
        <ul className="mt-4 space-y-2 border-t border-white/20 pt-4 text-sm text-white/75">
          {projects.map((project) => (
            <li key={project.slug} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-white/80" aria-hidden />
              <span>{project.name}</span>
            </li>
          ))}
        </ul>
        <span className="mt-auto pt-4 text-sm font-semibold text-white transition group-hover:translate-x-1 group-hover:underline">
          Explore {shelf.name} →
        </span>
      </div>
    </Link>
  );
}

/** Purchase-type shelves. No autoplay. */
export default function Invest() {
  return (
    <section id="invest" className="section-pad bg-paper" aria-label="Invest">
      <div className="section-inner">
        <RevealOnScroll>
          <p className="eyebrow">Invest</p>
          <h2 className="section-title">
            Four ways
            <br />
            to buy.
          </h2>
          <p className="section-lead">
            Offplan, offplan resale, commercial and ready homes. Each route suits a different budget, timeline and risk.
          </p>
        </RevealOnScroll>

        <div className="section-body">
          <EditorialCarousel ariaLabel="Explore how to buy" previousLabel="Previous shelf" nextLabel="Next shelf">
            {catalogueShelves.map((shelf) => (
              <ShelfCard key={shelf.id} shelf={shelf} />
            ))}
          </EditorialCarousel>
        </div>

        <RevealOnScroll className="mt-8">
          <Link href="/invest" className="btn-ghost-dark">
            See the full list →
          </Link>
        </RevealOnScroll>
      </div>
    </section>
  );
}
