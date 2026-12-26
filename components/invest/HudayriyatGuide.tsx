import Link from "next/link";
import GlassProjectCarousel from "@/components/invest/GlassProjectCarousel";
import {
  hudayriyatCommunities,
  hudayriyatKeyFacts,
  hudayriyatOpen,
  hudayriyatPlanned,
  hudayriyatProjectSlugs,
  hudayriyatReviewed,
} from "@/content/hudayriyat";
import { catalogueProjects } from "@/content/invest-catalogue";

export const hudayriyatProjects = hudayriyatProjectSlugs.flatMap((slug) =>
  catalogueProjects.filter((project) => project.slug === slug),
);

export function HudayriyatFacts({ limit }: { limit?: number }) {
  return (
    <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
      {hudayriyatKeyFacts.slice(0, limit).map((fact) => (
        <div key={fact.label} className="border-t border-silver pt-4">
          <dt className="text-sm text-ink-muted">{fact.label}</dt>
          <dd className="mt-1 font-display text-xl font-bold text-ink">{fact.value}</dd>
          <dd className="mt-1 text-sm leading-relaxed text-ink-muted">{fact.note}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Short block for the Abu Dhabi and Invest pages. */
export function HudayriyatFeature({ showProjects = false }: { showProjects?: boolean }) {
  return (
    <section id="hudayriyat" className="page-block">
      <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Hudayriyat Island</h2>
      <p className="body-copy mt-4">
        A large island beside Al Bateen in Abu Dhabi, with beaches, sports venues and several new communities by Modon. Compare
        prices, payment plans and handover dates for each one before you choose.
      </p>
      <HudayriyatFacts limit={3} />
      {showProjects ? (
        <GlassProjectCarousel projects={hudayriyatProjects} label="Hudayriyat Island projects" className="mt-8" />
      ) : null}
      <Link href="/areas/hudayriyat-island" className="btn-primary mt-8 w-full justify-center sm:w-auto">
        See the Hudayriyat guide
      </Link>
    </section>
  );
}

function IslandList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function HudayriyatGuide() {
  return (
    <>
      <section
        id="overview"
        className="scroll-mt-[calc(3.5rem+env(safe-area-inset-top,0px)+3.75rem)] sm:scroll-mt-[calc(4rem+env(safe-area-inset-top,0px)+4rem)] mt-10"
      >
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Hudayriyat Island at a glance</h2>
        <HudayriyatFacts />
        <p className="body-copy-sm mt-6">Checked on {hudayriyatReviewed}. Sources are at the end of this page.</p>
      </section>

      <section id="communities" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Compare the communities</h2>
        <p className="body-copy mt-4">
          Prices are Modon&apos;s own launch or average prices, not resale prices. In the payment plan, the first number is the share
          paid before handover.
        </p>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {hudayriyatCommunities.map((item) => (
            <li key={item.name} className="flex flex-col border border-silver bg-paper p-5">
              <h3 className="font-display text-lg font-bold text-ink">{item.name}</h3>
              <p className="mt-1 text-sm text-ink-muted">{item.homes}</p>
              <dl className="mt-4 space-y-2 text-sm">
                {[
                  ["Price", item.price],
                  ["Payment plan", item.plan],
                  ["Handover", item.handover],
                  ["Availability", item.status],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-line pt-2">
                    <dt className="text-ink-muted">{label}</dt>
                    <dd className="font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
              {item.href ? (
                <Link href={item.href} className="mt-auto pt-4 text-sm font-semibold text-maroon hover:underline">
                  See {item.name}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section id="homes" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Homes on this site</h2>
        <GlassProjectCarousel projects={hudayriyatProjects} label="Hudayriyat Island projects" className="mt-6" />
      </section>

      <section id="island" className="page-block">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">What is open and what is planned</h2>
        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          <IslandList title="Open now" items={hudayriyatOpen} />
          <IslandList title="Planned" items={hudayriyatPlanned} />
        </div>
      </section>
    </>
  );
}
