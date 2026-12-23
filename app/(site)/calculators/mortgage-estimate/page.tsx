import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import MortgageEstimateCalculator from "@/components/calculators/MortgageEstimateCalculator";
import { regulatory } from "@/content/regulatory";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = pageMetadata({
  title: "Dubai & UAE Mortgage Calculator | Morgan Kaiser",
  description:
    "Estimate the monthly payment on a Dubai or UAE mortgage from the price, deposit, interest rate and term. For residents and non-residents.",
  path: "/calculators/mortgage-estimate",
});

export default async function MortgageEstimatePage() {
  return (
    <>
      <main className="page-shell-wide">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Mortgage Estimate", path: "/calculators/mortgage-estimate" },
          ]}
        />
        <h1 className="mt-6 font-display text-4xl font-bold text-ink sm:text-5xl">
          Dubai and UAE mortgage calculator
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-muted">
          Explore an indicative monthly payment. Financing coordination runs through {siteConfig.company} when a
          real application is the next step.
        </p>
        <div className="mt-10">
          <MortgageEstimateCalculator />
        </div>
        <p className="mt-10 max-w-3xl text-xs text-ink-muted">{regulatory.disclaimerShort}</p>
      </main>
    </>
  );
}
