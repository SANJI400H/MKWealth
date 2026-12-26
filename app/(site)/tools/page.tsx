import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import CalculatorToolsCarousel from "@/components/calculators/CalculatorToolsCarousel";
import BookMeetingLink from "@/components/ui/BookMeetingLink";
import MaroonGlassTile from "@/components/ui/MaroonGlassTile";
import StickySectionNav from "@/components/ui/StickySectionNav";
import { calculators } from "@/content/calculators";
import { toolsSectionNav } from "@/content/navigation";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "UAE Property Investment Tools | Morgan Kaiser",
  description:
    "Free tools for buying property in Dubai and the UAE: yield, mortgage, buying cost and payment plan calculators, plus the investor guide.",
  path: "/tools",
});

const sectionAnchor = {
  scrollMarginTop: "calc(4rem + env(safe-area-inset-top, 0px) + 5.75rem)",
};

export default function ToolsPage() {
  const liveCalculators = calculators.filter((tool) => tool.status === "live");

  return (
    <main className="page-shell">
      <Breadcrumbs
        visible={false}
        items={[
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
        ]}
      />

      <StickySectionNav
        items={toolsSectionNav}
        layoutId="tools-section-pill"
        ariaLabel="Tools sections"
        className="mt-8"
      />

      <section id="overview" className="pt-10" style={sectionAnchor}>
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">Property Investment Tools</h1>
        <p className="mt-3 text-lg text-ink-muted">
          Calculators, the investor guide, and the True Cost worksheet.
        </p>
        <p className="body-copy mt-8">
          Work the numbers first, then download your report as a PDF. Unlock the free investor films when you are ready,
          and run the buying-cost checklist before you trust a brochure figure.
        </p>
        <dl className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="border border-silver bg-surface px-4 py-4">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Calculators</dt>
            <dd className="mt-2 font-display text-lg font-bold text-ink">{liveCalculators.length} open</dd>
          </div>
          <div className="border border-silver bg-surface px-4 py-4">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Investor Guide</dt>
            <dd className="mt-2 font-display text-lg font-bold text-ink">Private series</dd>
          </div>
          <div className="border border-silver bg-surface px-4 py-4">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">True Cost</dt>
            <dd className="mt-2 font-display text-lg font-bold text-ink">Worksheet</dd>
          </div>
        </dl>
      </section>

      <section id="calculators" className="page-block space-y-4" style={sectionAnchor}>
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Calculators</h2>
        <p className="body-copy">True yield, purchase costs, payment plans, and a mortgage estimate.</p>
        <CalculatorToolsCarousel />
      </section>

      <section id="investor-guide" className="page-block space-y-4" style={sectionAnchor}>
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Investor Guide</h2>
        <p className="body-copy">Seven short films on buying in the UAE. Unlock once; access stays on this device.</p>
        <MaroonGlassTile href="/guide" index={0} className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">Private series</p>
          <h3 className="mt-3 font-display text-2xl font-bold text-white">The investor guide</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
            Leave your name, email and WhatsApp number and the films open straight away. Free.
          </p>
          <span className="mt-6 inline-flex text-sm font-semibold text-white transition group-hover:translate-x-1 group-hover:underline">
            Free Guide →
          </span>
        </MaroonGlassTile>
      </section>

      <section id="true-cost" className="page-block space-y-4" style={sectionAnchor}>
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">True Cost Worksheet</h2>
        <p className="body-copy">A one-page checklist for international investors, before you trust a brochure number.</p>
        <MaroonGlassTile href="/true-cost" index={1} className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">Buying costs</p>
          <h3 className="mt-3 font-display text-2xl font-bold text-white">True Cost of Buying in Dubai</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
            Unlock the worksheet with your details, then work through fees, timing, and capital before you reserve.
          </p>
          <span className="mt-6 inline-flex text-sm font-semibold text-white transition group-hover:translate-x-1 group-hover:underline">
            Open worksheet →
          </span>
        </MaroonGlassTile>
      </section>

      <div className="mt-14 flex flex-col gap-3 border-t border-line pt-10 sm:flex-row">
        <BookMeetingLink href="/strategy-session" className="btn-primary w-full sm:w-auto" />
        <Link href="/guide" className="btn-ghost-dark w-full justify-center sm:w-auto">
          Free Guide
        </Link>
      </div>
    </main>
  );
}
