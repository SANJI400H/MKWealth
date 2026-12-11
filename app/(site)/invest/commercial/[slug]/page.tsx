import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectListing } from "@/components/invest/CatalogueViews";
import { getCatalogueProject, getShelfProjects } from "@/content/invest-catalogue";
import { pageMetadata } from "@/lib/metadata";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getShelfProjects("commercial").map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getCatalogueProject("commercial", slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.name} | Commercial | Morgan Kaiser`,
    description: `${project.name}. ${project.product}.`,
    path: `/invest/commercial/${project.slug}`,
  });
}

export default async function CommercialProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getCatalogueProject("commercial", slug);
  if (!project) notFound();
  return <ProjectListing project={project} />;
}
