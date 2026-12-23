import Link from "next/link";
import { getInsightBySlug } from "@/content/insights";

/** Links to published guides only. Shows nothing while every listed guide is still a draft. */
export default function GuideLinks({ slugs, title = "Useful guides" }: { slugs: string[]; title?: string }) {
  const guides = slugs.map((slug) => getInsightBySlug(slug)).filter((g) => g !== undefined);
  if (!guides.length) return null;
  return (
    <section className="mt-16">
      <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
      <ul className="mt-6 space-y-5">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/insights/${g.slug}`} className="group block">
              <h3 className="font-display text-xl font-bold text-ink group-hover:text-maroon">{g.title}</h3>
              <p className="body-copy-sm mt-1">{g.excerpt}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
