"use client";

import Link from "next/link";
import StickySectionNav from "@/components/ui/StickySectionNav";
import { rakSectionNav } from "@/content/navigation";
import { rakCommunities, rakKeyFacts } from "@/content/rak-market";

export default function RakInvestTabs() {
  return (
    <>
      <StickySectionNav
        items={rakSectionNav}
        layoutId="rak-section-pill"
        ariaLabel="Ras Al Khaimah topics"
        className="mt-8"
      />

      <section id="overview" className="scroll-mt-[calc(3.5rem+env(safe-area-inset-top,0px)+3.75rem)] sm:scroll-mt-[calc(4rem+env(safe-area-inset-top,0px)+4rem)] mt-10">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Is Ras Al Khaimah a good investment?</h2>
        <p className="body-copy mt-4">
          It can be, for a buyer who can hold for years. Prices rose fast before 2026 and are now growing slowly, and
          apartment prices slipped in the latest quarter. Much of the case rests on tourism and the Wynn resort. It is a
          smaller market than Dubai, so a resale can take longer.
        </p>
        <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {rakKeyFacts.map((fact) => (
            <div key={fact.label} className="border-t border-silver pt-4">
              <dt className="text-sm text-ink-muted">{fact.label}</dt>
              <dd className="mt-1 font-display text-xl font-bold text-ink">{fact.value}</dd>
              <dd className="mt-1 text-sm leading-relaxed text-ink-muted">{fact.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="prices" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Property prices and rents</h2>
        <p className="body-copy mt-4">
          In the third quarter of 2026, villas did better than apartments. Apartment rents were 2.8% higher than a year
          earlier but fell 1.8% in the quarter. Villa rents rose 6.4% over the year.
        </p>
        <p className="body-copy mt-4">
          Supply is the figure to watch. Around 5,000 homes are forecast for 2027 and another 8,000 for 2028. Only about 600
          were delivered in the first nine months of 2026. If the new homes arrive together, they could hold down both
          prices and rents.
        </p>
        <p className="body-copy mt-4">
          You may see bigger growth figures elsewhere. Firms measure different homes and different months, so check the date
          and what was counted.
        </p>
      </section>

      <section id="fit" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Who it suits</h2>
        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className="font-display text-xl font-bold text-ink">It may suit you if</h3>
            <ul className="body-copy mt-3 list-disc space-y-2 pl-5">
              <li>You can hold for several years, past the resort opening and the new supply.</li>
              <li>You already own in Dubai and want a smaller share somewhere different.</li>
              <li>You can meet every payment without relying on a quick resale.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-ink">Look elsewhere if</h3>
            <ul className="body-copy mt-3 list-disc space-y-2 pl-5">
              <li>You may need your money back at short notice.</li>
              <li>You are buying only because of the resort opening date.</li>
              <li>Rental income is your main goal. The average yields we found are lower than Dubai&apos;s.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="compare" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Off-plan and ready</h2>
        <p className="body-copy mt-4">
          Off-plan made up 84% of home sales in the first nine months of 2025. You pay in stages and wait for handover. A
          ready home needs more cash at the start, but you can inspect it, check real rents and let it sooner.
        </p>
        <h3 className="mt-8 font-display text-xl font-bold text-ink">The new off-plan law is stricter on missed payments</h3>
        <p className="body-copy mt-3">
          Law No. 10 of 2026 changed what a buyer can lose. If you stop paying and the contract is ended, the developer may
          keep up to these shares of the full purchase price, but never more than you have paid:
        </p>
        <ul className="body-copy mt-3 list-disc space-y-2 pl-5">
          <li>40% once the project is at least 60% built</li>
          <li>25% if building has started but is below 60%</li>
          <li>20% if building has not started, for reasons that are not the developer&apos;s fault</li>
        </ul>
        <p className="body-copy mt-3">
          The authority must first confirm the missed payment, and you get 30 days to put it right. It also covers contracts signed before the
          law, unless the project is already complete. On an AED 1 million home that is under construction but less than 60%
          built, up to AED 250,000 is at risk.
        </p>
        <p className="body-copy mt-3">
          The law also helps buyers. You may hold back a stage payment if the building has not reached that stage, as long as
          you tell the developer in writing before it is due. This is a summary, not legal advice. Ask a UAE property
          lawyer to check your contract.
        </p>
      </section>

      <section id="costs-yield" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Costs and yield</h2>
        <p className="body-copy mt-4">
          The buyer pays a 2% transfer fee and the seller pays another 2%. Ask for the agency fee, the service charge and any
          developer fees in writing.
        </p>
        <p className="body-copy mt-4">
          ValuStrat put the average gross yield at 5.4% for apartments and 5.2% for villas in the third quarter of 2025. That
          is before service charges, empty months and management. Put the exact unit into the{" "}
          <Link href="/calculators/true-yield" className="font-semibold text-maroon hover:underline">
            rental yield calculator
          </Link>{" "}
          to see what is left.
        </p>
      </section>

      <section id="communities" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Best-known areas for foreign buyers</h2>
        <p className="body-copy mt-4">
          Foreign buyers can own freehold in designated areas only. Prices below are ValuStrat averages for the third quarter
          of 2025, so use them to compare the areas, not to value a home today.
        </p>
        <div className="mt-6 grid gap-8 sm:grid-cols-3">
          {rakCommunities.map((area) => (
            <div key={area.name} className="border-t border-silver pt-4">
              <h3 className="font-display text-xl font-bold text-ink">{area.name}</h3>
              <p className="mt-1 text-sm font-semibold text-ink">{area.price}</p>
              <p className="body-copy-sm mt-2">{area.text}</p>
              {area.href ? (
                <Link href={area.href} className="mt-3 inline-block font-semibold text-maroon hover:underline">
                  Read about {area.name}
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section id="checks" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Before you reserve</h2>
        <ol className="body-copy mt-4 list-decimal space-y-2 pl-5">
          <li>Confirm the exact plot is in an area where foreigners can own freehold.</li>
          <li>Check that the project is registered and your payments go into its escrow account.</li>
          <li>Ask whether the land is mortgaged, and how your unit would be released.</li>
          <li>Tie payments to building stages, not only to calendar dates.</li>
          <li>List the other homes due in the same area in the year you get your keys.</li>
          <li>Ask what similar finished homes sold and rented for in the last six months.</li>
        </ol>
      </section>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/strategy-session" className="btn-primary w-full justify-center sm:w-auto">
          Book Your Free Session
        </Link>
        <Link href="/tools" className="btn-ghost-dark w-full justify-center sm:w-auto">
          Tools
        </Link>
      </div>
    </>
  );
}

export function RakCompareLinks() {
  return (
    <p className="body-copy mt-12">
      Compare with{" "}
      <Link href="/invest/dubai" className="font-semibold text-maroon hover:underline">
        Dubai
      </Link>{" "}
      and{" "}
      <Link href="/invest/abu-dhabi" className="font-semibold text-maroon hover:underline">
        Abu Dhabi
      </Link>
      .
    </p>
  );
}
