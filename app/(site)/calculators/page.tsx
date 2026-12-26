import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import CalculatorToolsCarousel from "@/components/calculators/CalculatorToolsCarousel";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Dubai Property Investment Calculators | Morgan Kaiser",
  description: "Free Dubai and UAE property calculators: rental yield, buying costs, mortgage payments and off-plan payment plans, with every assumption shown.",
  path: "/calculators",
});

export default function CalculatorsIndexPage() {
  return (
    <>
      <main className="page-shell">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Calculators", path: "/calculators" },
          ]}
        />
        <h1 className="mt-6 font-display text-4xl font-bold text-ink sm:text-5xl">Property investment calculators</h1>
        <p className="mt-4 text-lg text-ink-muted">
          Explore each calculator freely. Results show as you edit, and you can download them as a PDF report.
        </p>
        <div className="mt-10">
          <CalculatorToolsCarousel />
        </div>
      </main>
    </>
  );
}
