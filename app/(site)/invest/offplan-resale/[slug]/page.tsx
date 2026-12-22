import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectListing } from "@/components/invest/CatalogueViews";
import { getCatalogueProject, getShelfProjects } from "@/content/invest-catalogue";
import { pageMetadata } from "@/lib/metadata";
import { projectSeo } from "@/lib/seo-text";

type Params = Promise<{ slug: string }>;

/** Unknown slugs go straight to the ready-made not-found page. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getShelfProjects("offplan-resale").map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getCatalogueProject("offplan-resale", slug);
  if (!project) return {};
  return pageMetadata({
    ...projectSeo(project),
    path: `/invest/offplan-resale/${project.slug}`,
  });
}

export default async function OffplanResaleProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getCatalogueProject("offplan-resale", slug);
  if (!project) notFound();
  return <ProjectListing project={project} />;
}
