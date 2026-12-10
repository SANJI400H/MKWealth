import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectListing } from "@/components/invest/CatalogueViews";
import { getCatalogueProject, getShelfProjects } from "@/content/invest-catalogue";
import { pageMetadata } from "@/lib/metadata";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getShelfProjects("secondary").map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getCatalogueProject("secondary", slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.name} | Secondary | Morgan Kaiser`,
    description: `Ready villas in ${project.name}. Unit and price are not published.`,
    path: `/invest/secondary/${project.slug}`,
  });
}

export default async function SecondaryProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getCatalogueProject("secondary", slug);
  if (!project) notFound();
  return <ProjectListing project={project} />;
}
