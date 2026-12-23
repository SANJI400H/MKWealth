import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import FaqSection from "@/components/insights/FaqSection";
import GuideCallout from "@/components/insights/GuideCallout";
import GuideLinks from "@/components/insights/GuideLinks";
import RakInvestTabs, { RakCompareLinks } from "@/components/invest/RakInvestTabs";
import MarketCover from "@/components/invest/MarketCover";
import PageIntro from "@/components/ui/PageIntro";
import { regulatory } from "@/content/regulatory";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
 title: "Ras Al Khaimah Property Investment | Morgan Kaiser",
 description:
 "Ras Al Khaimah property investment for foreigners: Al Marjan Island, the Wynn resort, transfer fees, and the resale risks compared with Dubai.",
 path: "/invest/rak",
});

const faqItems = [
 {
 question: "Can foreigners buy property in Ras Al Khaimah?",
 answer:
 "Yes. RAK permits full foreign freehold ownership in designated zones, most notably Al Marjan Island, Mina Al Arab, and Al Hamra Village.",
 },
 {
 question: "Why is Ras Al Khaimah getting more attention?",
 answer:
 "Tourism growth and major resort development on Al Marjan Island have drawn investor attention. That has not yet translated into Dubai-level market depth or liquidity.",
 },
 {
 question: "When does the Wynn resort in Ras Al Khaimah open?",
 answer:
 "Wynn Resorts expects Wynn Al Marjan Island to open in September 2027. Opening dates can move, so do not buy on the date alone.",
 },
 {
 question: "Are property prices rising in Ras Al Khaimah?",
 answer:
 "CBRE figures reported by Khaleej Times show apartment prices up 18% across the emirate and 23.1% on Al Marjan Island in the first half of 2026, compared with a year earlier. CBRE also said growth and sales have slowed since February.",
 },
 {
 question: "How does RAK compare to Dubai for foreigners?",
 answer:
 "Entry prices are meaningfully lower. In exchange, the resale market is thinner and rental demand is less proven outside a handful of communities. Better for investors comfortable holding through handover.",
 },
 {
 question: "Does RAK property qualify for the Golden Visa?",
 answer:
 `It can. Federal guidance sets a minimum of ${regulatory.goldenVisa.headlineThresholdAed.value} for one or more properties in the applicant's own name. Confirm the process for a Ras Al Khaimah property before you rely on it.`,
 },
];

export default function RakInvestPage() {
 return (
 <>
 <main>
 <MarketCover id="rak" />
 <div className="page-shell-wide !pt-8 sm:!pt-10">
 <Breadcrumbs
 items={[
 { name: "Home", path: "/" },
 { name: "Invest", path: "/invest" },
 { name: "Ras Al Khaimah", path: "/invest/rak" },
 ]}
 />

 <PageIntro
 title="Ras Al Khaimah Property Investment"
 lead="Lower entry prices, with yield as the main case. The resale market is thinner than Dubai."
 />

 <RakInvestTabs />
 <RakCompareLinks />

 <FaqSection items={faqItems} />
 <GuideLinks
 slugs={[
 "dubai-vs-abu-dhabi-vs-ras-al-khaimah-property",
 "dubai-golden-visa-property-requirements",
 ]}
 />
 <GuideCallout />
 </div>
 </main>
 </>
 );
}
