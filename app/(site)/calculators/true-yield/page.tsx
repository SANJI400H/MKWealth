import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import TrueYieldCalculator from "@/components/calculators/TrueYieldCalculator";
import { regulatory } from "@/content/regulatory";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
 title: "Dubai Rental Yield Calculator | Morgan Kaiser",
 description:
 "Work out the gross and net rental yield on a Dubai or UAE property, including service charges, empty months, management and purchase costs.",
 path: "/calculators/true-yield",
});

export default async function TrueYieldPage() {
 return (
 <>
 <main className="page-shell-wide">
 <Breadcrumbs
 items={[
 { name: "Home", path: "/" },
 { name: "Tools", path: "/tools" },
 { name: "True Yield", path: "/calculators/true-yield" },
 ]}
 />
 <h1 className="mt-6 font-display text-4xl font-bold text-ink sm:text-5xl">Dubai Rental Yield Calculator</h1>
 <p className="mt-4 max-w-2xl text-lg text-ink-muted">
 Advertised yield is a starting point. This tool shows what happens when acquisition costs and annual
 operating reality enter the maths.
 </p>
 <div className="mt-10">
 <TrueYieldCalculator />
 </div>
 <p className="mt-10 max-w-3xl text-xs text-ink-muted">{regulatory.disclaimerShort}</p>
 </main>
 </>
 );
}
