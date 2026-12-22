import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import AreaDetailTabs from "@/components/invest/AreaDetailTabs";
import { getAreaBySlug, getPublishedAreas } from "@/content/areas";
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
  return pageMetadata({
    title: buildTitle(`${area.name} Property Investment`, MARKET_LABEL[area.market]),
    description: clampDescription([area.tagline, area.investorProfile, area.morganView]),
    path: `/areas/${area.slug}`,
  });
}

export default async function AreaPage({ params }: Props) {
  const { slug } = await params;
  const area = getAreaBySlug(slug);
  if (!area) notFound();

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
        <AreaDetailTabs area={area} />
      </main>
    </>
  );
}
