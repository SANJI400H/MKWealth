import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import FaqSection from "@/components/insights/FaqSection";
import GuideCallout from "@/components/insights/GuideCallout";
import GuideLinks from "@/components/insights/GuideLinks";
import AbuDhabiInvestTabs, { AbuDhabiCompareLinks } from "@/components/invest/AbuDhabiInvestTabs";
import MarketCover from "@/components/invest/MarketCover";
import PageIntro from "@/components/ui/PageIntro";
import { regulatory } from "@/content/regulatory";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
 title: "Abu Dhabi Property Investment | Morgan Kaiser",
 description:
 "Abu Dhabi property investment for foreigners: Saadiyat, Yas, Reem and Hudayriyat islands, the 2% transfer fee, and how it compares with Dubai.",
 path: "/invest/abu-dhabi",
});

const faqItems = [
 {
 question: "Can foreigners buy real estate in Abu Dhabi?",
 answer:
 "Yes. Foreign nationals can own freehold property in Abu Dhabi's designated investment zones, including Saadiyat Island, Yas Island, Al Reem Island, Al Maryah Island and Hudayriyat Island. Confirm the zone and the ownership wording for your unit.",
 },
 {
 question: "Is Abu Dhabi real estate a better investment than Dubai?",
 answer:
 "They suit different investors. Abu Dhabi tends toward steadier, lower-volatility pricing. Dubai has deeper off-plan inventory and more resale liquidity. Stability vs deal flow is the real trade-off.",
 },
 {
 question: "What is the transfer fee in Abu Dhabi?",
 answer: `${regulatory.abuDhabiAcquisition.transferFee.value}. ${regulatory.abuDhabiAcquisition.transferFee.note}`,
 },
 // Yield FAQ stays off the page until a sourced range and month are supplied. Do not invent the band.
 {
 question: "Does Abu Dhabi property qualify for the UAE Golden Visa?",
 answer:
 "Federal guidance sets a minimum of AED 2,000,000 for one or more properties in the applicant's own name, including off-plan units from an approved developer. A loan from an approved local bank is allowed. Confirm the Abu Dhabi process and documents before you rely on it.",
 },
];

export default function AbuDhabiInvestPage() {
 return (
 <>
 <main>
 <MarketCover id="abu-dhabi" />
 <div className="page-shell-wide !pt-8 sm:!pt-10">
 <Breadcrumbs
 items={[
 { name: "Home", path: "/" },
 { name: "Invest", path: "/invest" },
 { name: "Abu Dhabi", path: "/invest/abu-dhabi" },
 ]}
 />

 <PageIntro
 title="Abu Dhabi Property Investment"
 lead="An emirate in its own right: island communities, a thinner resale market than Dubai, and a longer hold."
 />

 <AbuDhabiInvestTabs />
 <AbuDhabiCompareLinks />

 <FaqSection items={faqItems} />
 <GuideLinks
 slugs={[
 "why-investors-expand-into-abu-dhabi",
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
