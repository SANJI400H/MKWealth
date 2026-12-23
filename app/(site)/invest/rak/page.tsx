import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import FaqSection from "@/components/insights/FaqSection";
import GuideCallout from "@/components/insights/GuideCallout";
import GuideLinks from "@/components/insights/GuideLinks";
import RakInvestTabs, { RakCompareLinks } from "@/components/invest/RakInvestTabs";
import MarketCover from "@/components/invest/MarketCover";
import PageIntro from "@/components/ui/PageIntro";
import { regulatory } from "@/content/regulatory";
import { rakReviewed, rakSources } from "@/content/rak-market";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
 title: "Ras Al Khaimah Property Investment | Morgan Kaiser",
 description:
 "Should you invest in Ras Al Khaimah property? 2026 prices, rental yields, Al Marjan Island and the Wynn resort, the new off-plan law, fees and risks.",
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
 "Tourism is growing and the Wynn resort is being built on Al Marjan Island. The property market is still much smaller than Dubai's, so homes can take longer to sell.",
 },
 {
 question: "When does the Wynn resort in Ras Al Khaimah open?",
 answer:
 "It is expected to open in autumn 2027. Opening dates can move, so do not buy on the date alone.",
 },
 {
 question: "Are property prices rising in Ras Al Khaimah?",
 answer:
 "More slowly than before. Cavendish Maxwell put apartment prices 2.7% higher and villa prices 4.3% higher than a year earlier in the third quarter of 2026. Apartment prices fell 1.3% compared with the previous quarter.",
 },
 {
 question: "How does RAK compare to Dubai for foreigners?",
 answer:
 "Dubai has more buyers, more tenants and more past sales to compare. Ras Al Khaimah is smaller and depends more on tourism, and the buyer's transfer fee is 2% instead of 4%. It suits buyers who can hold for longer.",
 },
 {
 question: "What happens if I stop paying for an off-plan home in Ras Al Khaimah?",
 answer:
 "Under Law No. 10 of 2026, the developer may keep up to 20%, 25% or 40% of the full purchase price, depending on how much of the project is built, but never more than you have paid. You first get 30 days to put it right. Ask a UAE property lawyer about your contract.",
 },
 {
 question: "Does RAK property qualify for the Golden Visa?",
 answer:
 `It can. Federal guidance sets a minimum of ${regulatory.goldenVisa.headlineThresholdAed.value} for one or more properties in the applicant's own name. Confirm the process for a Ras Al Khaimah property before you rely on it. ValuStrat's average apartment value was AED 1.18 million in the third quarter of 2025, so one apartment may not be enough.`,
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
 lead="Prices, yields, the best-known areas and the risks, for buyers from outside the UAE."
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
 <section className="mt-16">
 <h2 className="font-display text-xl font-bold text-ink">Sources</h2>
 <p className="body-copy-sm mt-2">Checked on {rakReviewed}. Averages are not a forecast for any one home.</p>
 <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
 {rakSources.map((source) => (
 <li key={source.href}>
 <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4 hover:text-maroon">
 {source.label}
 </a>
 </li>
 ))}
 </ul>
 </section>
 <GuideCallout />
 </div>
 </main>
 </>
 );
}
