import Image from "next/image";
import Link from "next/link";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import BookMeetingLink from "@/components/ui/BookMeetingLink";
import StickySectionNav from "@/components/ui/StickySectionNav";
import FaqSection from "@/components/insights/FaqSection";
import GuideLinks from "@/components/insights/GuideLinks";
import { shelfGuides } from "@/content/shelf-guides";
import { regulatory } from "@/content/regulatory";
import { HudayriyatFeature } from "@/components/invest/HudayriyatGuide";
import GlassProjectCarousel from "@/components/invest/GlassProjectCarousel";
import {
  catalogueShelves,
  getShelf,
  getShelfProjects,
  projectMedia,
  projectPath,
  type CatalogueFact,
  type CatalogueProject,
  type ShelfId,
} from "@/content/invest-catalogue";

const metricLabels = new Set([
  "Developer",
  "Emirate",
  "Location",
  "Status",
  "Stage",
  "Scale",
  "Units for sale",
  "Homes on the list",
  "Price",
  "Price from",
  "Handover",
]);

function isMetric(fact: CatalogueFact) {
  return metricLabels.has(fact.label) && fact.value.length <= 80;
}

function FactValue({ fact, className }: { fact: CatalogueFact; className?: string }) {
  if (!fact.href) return <span className={className}>{fact.value}</span>;
  return (
    <Link href={fact.href} className={`font-semibold text-maroon hover:underline ${className ?? ""}`}>
      {fact.value}
    </Link>
  );
}

function ProjectIndex({ projects }: { projects: CatalogueProject[] }) {
  return (
    <ul className="mt-6 divide-y divide-silver border-y border-silver">
      {projects.map((project) => (
        <li key={project.slug}>
          <Link href={projectPath(project)} className="group flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-6">
            {projectMedia[project.slug] ? (
              <span className="relative block h-20 w-full shrink-0 overflow-hidden bg-surface sm:h-16 sm:w-28">
                <Image src={projectMedia[project.slug].image} alt="" fill className="object-cover" sizes="112px" />
              </span>
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
              <span className="font-display text-xl font-bold text-ink group-hover:text-maroon">{project.name}</span>
              <span className="text-sm text-ink-muted">{project.product}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function sectionId(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const sectionAnchor = {
  scrollMarginTop: "calc(4rem + env(safe-area-inset-top, 0px) + 5.75rem)",
};

const investSections = [
  { id: "overview", label: "Overview" },
  { id: "hudayriyat", label: "Hudayriyat" },
  ...catalogueShelves.map((shelf) => ({ id: shelf.id, label: shelf.name })),
];
const investCover = projectMedia["infinity-ramhan-island"];

function CatalogueCover({ image, label, credit }: { image: string; label: string; credit?: string }) {
  return (
    <section
      className="relative mt-[calc(3.5rem+env(safe-area-inset-top,0px))] w-full bg-[#100e0c] sm:mt-[calc(4rem+env(safe-area-inset-top,0px))]"
      aria-label={label}
    >
      <div className="relative aspect-[3136/1344] w-full">
        <Image src={image} alt="" fill priority className="object-cover" sizes="100vw" />
      </div>
      {credit ? (
        <p className="absolute bottom-3 left-[5%] z-10 text-[11px] text-white/80 sm:left-[7%]">{credit}</p>
      ) : null}
    </section>
  );
}

export function InvestCatalogueHub() {
  return (
    <>
      {investCover ? <CatalogueCover image={investCover.image} label="Invest" credit={investCover.credit} /> : null}

      <div className="page-shell !pt-8 sm:!pt-10">
        <Breadcrumbs visible={false} items={[{ name: "Home", path: "/" }, { name: "Invest", path: "/invest" }]} />
        <StickySectionNav
          items={investSections}
          layoutId="invest-section-pill"
          ariaLabel="Invest sections"
          className="mt-8"
        />

        <section id="overview" className="pt-10" style={sectionAnchor}>
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">UAE Property Investment</h1>
          <p className="mt-3 text-lg text-ink-muted">Off-plan, off-plan resale, commercial, and ready homes in Dubai and Abu Dhabi.</p>
          <p className="body-copy mt-8">
            Listed by how you buy. Each shelf below is one way into the catalogue, and each card opens that project.
          </p>
          <dl className="mt-8 grid gap-3 sm:grid-cols-2">
            {catalogueShelves.map((shelf) => (
              <div key={shelf.id} className="border border-silver bg-surface px-4 py-4">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{shelf.kicker}</dt>
                <dd className="mt-2 font-display text-lg font-bold text-ink">
                  <Link href={`#${shelf.id}`} className="hover:text-maroon">
                    {shelf.name}
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <HudayriyatFeature />

        {catalogueShelves.map((shelf) => {
          const projects = getShelfProjects(shelf.id);
          return (
            <section key={shelf.id} id={shelf.id} className="page-block space-y-4" style={sectionAnchor}>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                <Link href={shelf.href} className="hover:text-maroon">
                  {shelf.name}
                </Link>
              </h2>
              <p className="body-copy">{shelf.summary}</p>
              <GlassProjectCarousel projects={projects} label={`${shelf.name} projects`} className="mt-6" />
            </section>
          );
        })}

        <section className="page-block space-y-4">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Ownership</h2>
          <p className="body-copy">
            Foreign nationals have been permitted freehold ownership in designated areas of Dubai since 2002, and in
            designated zones of Abu Dhabi and Ras Al Khaimah as well. Residency is not required to buy. What is required
            is clarity on funding, fees and, if relevant, financing.
          </p>
          <h2 className="pt-4 font-display text-2xl font-bold text-ink sm:text-3xl">Golden Visa</h2>
          <p className="body-copy">
            Property of {regulatory.goldenVisa.headlineThresholdAed.value} or more can support an application for the 10-year Golden
            Visa. {regulatory.goldenVisa.headlineThresholdAed.note}
          </p>
        </section>

        <GuideLinks
          slugs={[
            "how-to-buy-property-in-dubai-from-the-uk",
            "is-dubai-property-a-good-investment",
            "dubai-vs-abu-dhabi-vs-ras-al-khaimah-property",
          ]}
        />

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-10 sm:flex-row">
          <BookMeetingLink href="/strategy-session" className="btn-primary w-full sm:w-auto" />
          <Link href="/guide" className="btn-ghost-dark w-full justify-center sm:w-auto">
            Free Guide
          </Link>
          <Link href="/tools" className="btn-ghost-dark w-full justify-center sm:w-auto">
            Tools
          </Link>
        </div>
      </div>
    </>
  );
}

export function ShelfListing({ shelfId }: { shelfId: ShelfId }) {
  const shelf = getShelf(shelfId);
  const projects = getShelfProjects(shelfId);
  const guide = shelfGuides[shelfId];
  const cover = projectMedia[projects[0]?.slug ?? ""];

  return (
    <main>
      {cover ? <CatalogueCover image={cover.image} label={shelf.name} credit={cover.credit} /> : null}
      <div className={cover ? "page-shell !pt-8 sm:!pt-10" : "page-shell"}>
        <Breadcrumbs
          visible={false}
          items={[
            { name: "Home", path: "/" },
            { name: "Invest", path: "/invest" },
            { name: shelf.name, path: shelf.href },
          ]}
        />
        <section className="pt-10">
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">{guide.heading}</h1>
          <p className="mt-3 text-lg text-ink-muted">{shelf.kicker}</p>
          {guide.intro.map((text) => (
            <p key={text} className="body-copy mt-6">
              {text}
            </p>
          ))}
          <p className="body-copy mt-6">{shelf.summary}</p>
        </section>
        <GlassProjectCarousel projects={projects} label={`${shelf.name} projects`} className="mt-8" />
        <FaqSection items={guide.faqs} />
        <GuideLinks slugs={guide.guides} />
        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-10 sm:flex-row">
          <BookMeetingLink href="/strategy-session" className="btn-primary w-full sm:w-auto" />
          <Link href="/guide" className="btn-ghost-dark w-full justify-center sm:w-auto">
            Free Guide
          </Link>
          <Link href="/invest" className="btn-ghost-dark w-full justify-center sm:w-auto">
            Invest
          </Link>
        </div>
      </div>
    </main>
  );
}

export function ProjectListing({ project }: { project: CatalogueProject }) {
  const shelf = getShelf(project.shelf);
  const media = projectMedia[project.slug];
  const metrics = project.facts.filter((fact) => isMetric(fact) && fact.label !== "Product");
  const notes = project.facts.filter((fact) => !isMetric(fact) && fact.label !== "Product");
  const related = getShelfProjects(project.shelf).filter((item) => item.slug !== project.slug);
  const sections = [
    { id: "overview", label: "Overview" },
    ...notes.map((fact) => ({ id: sectionId(fact.label), label: fact.label })),
    ...(media && media.gallery.length > 0 ? [{ id: "images", label: "Images" }] : []),
    ...(related.length > 0 ? [{ id: "more", label: "More" }] : []),
  ];

  return (
    <main>
      {media ? <CatalogueCover image={media.image} label={project.name} credit={media.credit} /> : null}

      <div className={media ? "page-shell !pt-8 sm:!pt-10" : "page-shell"}>
        <Breadcrumbs
          visible={false}
          items={[
            { name: "Home", path: "/" },
            { name: "Invest", path: "/invest" },
            { name: shelf.name, path: shelf.href },
            { name: project.name, path: projectPath(project) },
          ]}
        />
        <StickySectionNav
          items={sections}
          layoutId={`project-section-${project.slug}`}
          ariaLabel={`${project.name} sections`}
          className="mt-8"
        />

        <section id="overview" className="pt-10" style={sectionAnchor}>
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">{project.name}</h1>
          <p className="mt-3 text-lg text-ink-muted">{project.product}</p>
          <p className="body-copy-sm mt-1">{shelf.name}</p>
          {metrics.length > 0 ? (
            <dl className="mt-8 grid gap-3 sm:grid-cols-2">
              {metrics.map((fact) => (
                <div key={fact.label} className="border border-silver bg-surface px-4 py-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{fact.label}</dt>
                  <dd className="mt-2 font-display text-lg font-bold leading-snug text-ink">
                    <FactValue fact={fact} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </section>

        {notes.map((fact) => (
          <section
            key={fact.label}
            id={sectionId(fact.label)}
            className="page-block"
            style={sectionAnchor}
          >
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{fact.label}</h2>
            <p className="body-copy mt-4">
              <FactValue fact={fact} />
            </p>
          </section>
        ))}

        {media && media.gallery.length > 0 ? (
          <section id="images" className="page-block" style={sectionAnchor}>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Images</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {media.gallery.map((src) => (
                <div key={src} className="relative aspect-[4/3] overflow-hidden bg-surface">
                  <Image src={src} alt={`${project.name} render`} fill className="object-cover" sizes="(min-width: 640px) 34rem, 100vw" />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section id="more" className="page-block" style={sectionAnchor}>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Also in {shelf.name}</h2>
            <ProjectIndex projects={related} />
          </section>
        ) : null}

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-10 sm:flex-row">
          <BookMeetingLink href="/strategy-session" className="btn-primary w-full sm:w-auto" />
          <Link href="/guide" className="btn-ghost-dark w-full justify-center sm:w-auto">
            Free Guide
          </Link>
          <Link href={shelf.href} className="btn-ghost-dark w-full justify-center sm:w-auto">
            All {shelf.name}
          </Link>
        </div>
      </div>
    </main>
  );
}
