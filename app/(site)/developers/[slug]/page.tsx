import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import DeveloperDetailTabs from "@/components/invest/DeveloperDetailTabs";
import { getDeveloperBySlug, getPublishedDevelopers } from "@/content/developers";
import { pageMetadata } from "@/lib/metadata";
import { buildTitle, clampDescription } from "@/lib/seo-text";

const MARKET_LABEL = { dubai: "Dubai", "abu-dhabi": "Abu Dhabi", rak: "Ras Al Khaimah" } as const;


type Props = { params: Promise<{ slug: string }> };

/** Unknown slugs go straight to the ready-made not-found page. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedDevelopers().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getDeveloperBySlug(slug);
  if (!d) return {};
  return pageMetadata({
    title: buildTitle(`${d.name} Developer Review`, d.markets.map((m) => MARKET_LABEL[m]).join(" & ")),
    description: clampDescription([
      `${d.name} developer review for investors: track record, delivery, payment plans and risks`,
      d.tagline,
    ]),
    path: `/developers/${d.slug}`,
  });
}

export default async function DeveloperPage({ params }: Props) {
  const { slug } = await params;
  const d = getDeveloperBySlug(slug);
  if (!d) notFound();

  return (
    <>
      <main className="page-shell-wide">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Developers", path: "/developers" },
            { name: d.name, path: `/developers/${d.slug}` },
          ]}
        />
        <DeveloperDetailTabs developer={d} />
      </main>
    </>
  );
}
