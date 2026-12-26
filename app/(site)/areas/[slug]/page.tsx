import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import FaqSection from "@/components/insights/FaqSection";
import AreaDetailTabs from "@/components/invest/AreaDetailTabs";
import HudayriyatGuide from "@/components/invest/HudayriyatGuide";
import { getAreaBySlug, getPublishedAreas } from "@/content/areas";
import { hudayriyatFaqs, hudayriyatSources } from "@/content/hudayriyat";
import { getInsightBySlug } from "@/content/insights";
import { pageMetadata } from "@/lib/metadata";
import { buildTitle, clampDescription } from "@/lib/seo-text";

const MARKET_LABEL = { dubai: "Dubai", "abu-dhabi": "Abu Dhabi", rak: "Ras Al Khaimah" } as const;


type Props = { params: Promise<{ slug: string }> };

/** Unknown slugs go straight to the ready-made not-found page. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedAreas().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const area = getAreaBySlug(slug);
  if (!area) return {};
  if (slug === "hudayriyat-island") {
    return pageMetadata({
      title: "Hudayriyat Island Property: Prices and Handovers",
      description:
        "Hudayriyat Island property compared: Wadeem Gardens, Golf Estates, Nawayef, Bashayer and Al Naseem. Prices, payment plans, handover dates and risks.",
      path: "/areas/hudayriyat-island",
    });
  }
  return pageMetadata({
    title: buildTitle(`${area.name} Property Investment`, MARKET_LABEL[area.market]),
    description: clampDescription([
      `Investing in ${area.name}${area.name.includes(MARKET_LABEL[area.market]) ? "" : `, ${MARKET_LABEL[area.market]}`}: who it suits, prices, rental demand, supply, risks and resale`,
      area.tagline,
    ]),
    path: `/areas/${area.slug}`,
  });
}

export default async function AreaPage({ params }: Props) {
  const { slug } = await params;
  const area = getAreaBySlug(slug);
  if (!area) notFound();
  const isHudayriyat = slug === "hudayriyat-island";

  // Only titles go to the browser, so unpublished drafts never do.
  const slugs = [...(area.relatedInsightSlugs ?? []), ...(area.market === "dubai" ? ["dubai-rental-yields-by-area"] : [])];
  const insightLinks = slugs.flatMap((s) => {
    const article = getInsightBySlug(s);
    return article ? [{ slug: article.slug, title: article.title }] : [];
  });

  return (
    <>
      <main className="page-shell-wide">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Areas", path: "/areas" },
            { name: area.name, path: `/areas/${area.slug}` },
          ]}
        />
        <AreaDetailTabs
          area={area}
          insightLinks={insightLinks}
          guide={isHudayriyat ? <HudayriyatGuide /> : undefined}
          closing={
            isHudayriyat ? (
              <>
                <FaqSection items={hudayriyatFaqs} />
                <section className="page-block">
                  <h2 className="font-display text-2xl font-bold text-ink">Sources</h2>
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink-muted">
                    {hudayriyatSources.map((source) => (
                      <li key={source.href}>
                        <a href={source.href} target="_blank" rel="noopener noreferrer" className="hover:text-maroon hover:underline">
                          {source.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : undefined
          }
        />
      </main>
    </>
  );
}
