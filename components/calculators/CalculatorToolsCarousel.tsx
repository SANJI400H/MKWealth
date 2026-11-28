"use client";

import EditorialCarousel from "@/components/ui/EditorialCarousel";
import MaroonGlassTile from "@/components/ui/MaroonGlassTile";
import { calculators, type CalculatorMeta } from "@/content/calculators";

function CalculatorCard({ tool, index }: { tool: CalculatorMeta; index: number }) {
  return (
    <MaroonGlassTile href={tool.href} index={index} className="flex h-full min-h-[14rem] flex-col sm:min-h-[15.5rem]">
      <h3 className="font-display text-xl font-bold text-white sm:text-2xl">{tool.title}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-white/80 sm:text-base">{tool.summary}</p>
      <span className="mt-6 inline-flex text-sm font-semibold text-white transition group-hover:translate-x-1 group-hover:underline">
        Open calculator →
      </span>
    </MaroonGlassTile>
  );
}

/** Horizontal peek carousel of live investment calculators — maroon glass tiles. */
export default function CalculatorToolsCarousel() {
  const live = calculators.filter((tool) => tool.status === "live");

  return (
    <EditorialCarousel ariaLabel="Investment calculators">
      {live.map((tool, index) => (
        <CalculatorCard key={tool.slug} tool={tool} index={index} />
      ))}
    </EditorialCarousel>
  );
}
