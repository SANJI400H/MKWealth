import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import FaqSection from "@/components/insights/FaqSection";
import GuideCallout from "@/components/insights/GuideCallout";
import GuideLinks from "@/components/insights/GuideLinks";
import DubaiInvestTabs from "@/components/invest/DubaiInvestTabs";
import MarketCover from "@/components/invest/MarketCover";
import PageIntro from "@/components/ui/PageIntro";
import { getPublishedInsights } from "@/content/insights";
import { regulatory } from "@/content/regulatory";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
 title: "Dubai Property Investment for Foreigners | Morgan Kaiser",
 description:
 "How foreigners invest in Dubai property: off-plan or ready, the 4% transfer fee, average rental yields, best-known areas, developers and the main risks.",
 path: "/invest/dubai",
});

const faqItems = [
 {
 question: "How does buying property in Dubai work for foreigners?",
 answer:
 "Foreign nationals can buy freehold property in Dubai's designated areas. Off-plan purchases typically follow reservation → SPA → construction-linked payments → handover registration. Secondary purchases follow a different transfer process with clearer price discovery and, often, immediate rental potential. Exact steps depend on the asset and whether financing is used.",
 },
 {
 question: "What fees do I pay when buying in Dubai?",
 answer: `The Dubai Land Department transfer fee is ${regulatory.dubaiAcquisition.dldTransferFeeTypical.value}. ${regulatory.dubaiAcquisition.dldTransferFeeTypical.note} With a mortgage, DLD also charges 0.25% of the loan to register it, plus a fixed fee. The purchase-cost calculator adds these up for a specific price.`,
 },
 {
 question: "What yield should I expect in Dubai?",
 answer: `${regulatory.yields.dubaiGrossIllustrative.value} ${regulatory.yields.dubaiGrossIllustrative.note}`,
 },
 {
 question: "Can I get a Golden Visa by buying property in Dubai?",
 answer: `Property of ${regulatory.goldenVisa.headlineThresholdAed.value} or more can support an application for the 10-year Golden Visa. ${regulatory.goldenVisa.headlineThresholdAed.note}`,
 },
 {
 question: "Is Dubai property tax-free for me?",
 answer: regulatory.tax.uaeIndividualPropertyNote,
 },
 {
 question: "How much deposit do I need for off-plan?",
 answer:
 "Many developers require a booking deposit with the remainder staged to construction milestones, often described in marketing as structures such as 60/40 or 70/30. Exact terms vary by project and must be read in the SPA, compare the schedule to your liquidity, not only the headline price.",
 },
];

export default function DubaiInvestPage() {
 const latest = getPublishedInsights()
 .filter((article) => article.tags.includes("dubai") && !article.tags.includes("abu-dhabi"))
 .slice(0, 3)
 .map((article) => ({
 slug: article.slug,
 title: article.title,
 excerpt: article.excerpt,
 }));

 return (
 <>
 <main>
 <MarketCover id="dubai" />
 <div className="page-shell-wide !pt-8 sm:!pt-10">
 <Breadcrumbs
 items={[
 { name: "Home", path: "/" },
 { name: "Invest", path: "/invest" },
 { name: "Dubai", path: "/invest/dubai" },
 ]}
 />

 <PageIntro
 title="Dubai Property Investment"
 lead="Dubai is Morgan's primary market. Off-plan and secondary are both analysed, neither is assumed better until the brief, capital, and risk profile say so."
 />
 <DubaiInvestTabs latest={latest} />

 <p className="body-copy mt-12">
 Compare with{" "}
 <Link href="/invest/abu-dhabi" className="font-semibold text-maroon hover:underline">
 Abu Dhabi
 </Link>{" "}
 and{" "}
 <Link href="/invest/rak" className="font-semibold text-maroon hover:underline">
 Ras Al Khaimah
 </Link>
 .
 </p>

 <FaqSection items={faqItems} />
 <GuideLinks
 slugs={[
 "how-to-buy-property-in-dubai-from-the-uk",
 "dubai-rental-yields-by-area",
 "is-dubai-property-a-good-investment",
 "dubai-mortgage-for-non-residents",
 "dubai-golden-visa-property-requirements",
 ]}
 />
 <GuideCallout />
 <p className="body-copy-sm mt-10">{regulatory.disclaimerShort}</p>
 </div>
 </main>
 </>
 );
}
