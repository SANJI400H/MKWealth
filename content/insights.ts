import { searchGuides } from "./search-guides.ts";

export type InsightCategoryId =
 | "investment-mathematics"
 | "market-intelligence"
 | "deal-analysis"
 | "developer-analysis"
 | "portfolio-strategy"
 | "morgans-view";

export const insightCategories: {
 id: InsightCategoryId;
 label: string;
 description: string;
}[] = [
 {
 id: "investment-mathematics",
 label: "Investment Mathematics",
 description: "Yield, capital deployed, costs, and return definitions that survive a unit-level check.",
 },
 {
 id: "market-intelligence",
 label: "Market Intelligence",
 description: "Emirate and micro-market context, supply, demand, liquidity, infrastructure.",
 },
 {
 id: "deal-analysis",
 label: "Underwriting",
 description: "How off-plan and secondary opportunities are tested unit by unit.",
 },
 {
 id: "developer-analysis",
 label: "Developer Analysis",
 description: "Delivery, balance-sheet signals, payment structures, and project positioning.",
 },
 {
 id: "portfolio-strategy",
 label: "Portfolio Strategy",
 description: "Allocation, leverage, holding periods, and entry/exit logic.",
 },
 {
 id: "morgans-view",
 label: "Morgan's View",
 description: "Opinion-led commentary, clearly labelled as analysis, not a forecast.",
 },
];

export type InsightBlock =
 | { type: "paragraph"; text: string }
 | { type: "heading"; text: string }
 | { type: "list"; items: string[] }
 | { type: "table"; caption?: string; headers: string[]; rows: string[][] };

export interface InsightArticle {
 slug: string;
 title: string;
 excerpt: string;
 author: "Morgan Kaiser";
 publishedAt: string;
 reviewedAt: string;
 category: InsightCategoryId;
 tags: string[];
 heroImage?: string;
 heroImageAlt?: string;
 heroImageCredit?: string;
 /** When set, the video replaces the hero image at the top of the article. */
 youtubeId?: string;
 youtubeTitle?: string;
 youtubeUploadedAt?: string;
 keyTakeaway: string;
 keyNumbers?: { label: string; value: string }[];
 blocks: InsightBlock[];
 risks?: string[];
 conclusion: string;
 sources?: { label: string; url?: string; note?: string }[];
 relatedSlugs?: string[];
 relatedLinks?: { label: string; href: string }[];
 relatedCalculatorSlug?: string;
 showDisclaimer?: boolean;
 /** Only published articles appear in hub/sitemap. */
 status: "published" | "draft";
}

export const insights: InsightArticle[] = [
 ...searchGuides,
 {
 slug: "gross-vs-net-yield-dubai-property",
 title: "Gross Yield vs Net Yield in Dubai Property",
 excerpt:
 "Why advertised yield is not the return that hits your account, and which costs belong in the calculation.",
 author: "Morgan Kaiser",
 publishedAt: "2026-08-20",
 reviewedAt: "2026-08-20",
 category: "investment-mathematics",
 tags: ["yield", "underwriting", "dubai"],
 heroImage: "/images/project-1.jpg",
 heroImageAlt: "Morgan Kaiser in a Dubai apartment overlooking the city",
 keyTakeaway:
 "Gross yield starts the conversation. Net yield, after service charges, vacancy, management, and maintenance, decides whether the investment maths works for your capital.",
 keyNumbers: [
 { label: "Gross yield", value: "Annual rent ÷ purchase price" },
 { label: "Net yield", value: "Net income ÷ true capital deployed" },
 ],
 blocks: [
 {
 type: "heading",
 text: "What gross yield measures",
 },
 {
 type: "paragraph",
 text: "Gross rental yield is usually annual asking or achievable rent divided by purchase price. It is useful for first screening. It ignores acquisition costs, ongoing operating costs, vacancy, and how much cash you actually put to work.",
 },
 {
 type: "heading",
 text: "What net yield should include",
 },
 {
 type: "list",
 items: [
 "Service charges and community fees",
 "Property management (if used)",
 "Vacancy / void assumptions",
 "Maintenance and furniture refresh allowances",
 "Insurance and chiller/cooling where applicable",
 "Acquisition costs when comparing capital efficiency (or report net yield on price and show capital deployed separately)",
 ],
 },
 {
 type: "heading",
 text: "True capital deployed",
 },
 {
 type: "paragraph",
 text: "Purchase price alone understates capital at risk. Transfer fees, agency, trustee/registration, and other acquisition costs raise the denominator. Comparing two deals on price-only yield can reverse the ranking once capital deployed is honest.",
 },
 {
 type: "table",
 caption: "Illustrative framing (not a market forecast)",
 headers: ["Metric", "Question it answers"],
 rows: [
 ["Gross yield", "Is rent interesting relative to price?"],
 ["Net income", "What remains after operating reality?"],
 ["True capital deployed", "How much cash did this deal actually consume?"],
 ["Net yield on capital", "Does the net income justify that capital?"],
 ],
 },
 ],
 risks: [
 "Asking rents are not achieved rents.",
 "Service charges and community fees can move after handover.",
 "A citywide yield band does not describe a specific unit.",
 ],
 conclusion:
 "Use gross yield to filter. Use net income and true capital deployed to decide. If you want the numbers pressure-tested against a real brochure or listing, use the True Yield calculator or ask Morgan to analyse the investment.",
 sources: [
 {
 label: "Methodology. Morgan Kaiser educational framing",
 note: "Educational definitions; not a quoted market survey.",
 },
 ],
 relatedCalculatorSlug: "true-yield",
 showDisclaimer: true,
 status: "published",
 },
 {
 slug: "how-dubai-off-plan-payment-plans-work",
 title: "How Dubai Off-Plan Payment Plans Work",
 excerpt:
 "Construction-linked payments, post-handover structures, and the cash-flow questions to ask before you reserve a unit.",
 author: "Morgan Kaiser",
 publishedAt: "2026-08-20",
 reviewedAt: "2026-08-20",
 category: "deal-analysis",
 tags: ["off-plan", "payment-plans", "cash-flow"],
 heroImage: "/images/project-2.jpg",
 heroImageAlt: "Morgan Kaiser checking a phone in a Dubai apartment",
 keyTakeaway:
 "An off-plan price is incomplete without the payment schedule. The same ticket size can be a calm cash-flow fit or a liquidity problem depending on deposit, milestones, and post-handover balance.",
 blocks: [
 {
 type: "heading",
 text: "What a payment plan is doing",
 },
 {
 type: "paragraph",
 text: "Off-plan purchases typically stage payments against construction progress and handover. Marketing often highlights headline splits (for example 60/40 or 70/30 style structures). What matters for you is whether each tranche fits your liquidity and whether the remaining balance is financeable if you need a mortgage.",
 },
 {
 type: "heading",
 text: "Questions before you book",
 },
 {
 type: "list",
 items: [
 "What is due at reservation vs SPA?",
 "Which milestones are construction-linked vs calendar-linked?",
 "What happens if handover slips?",
 "What percentage remains at or after handover?",
 "Does lender appetite match this drawdown schedule?",
 ],
 },
 {
 type: "heading",
 text: "Off-plan vs secondary (cash-flow lens)",
 },
 {
 type: "paragraph",
 text: "Off-plan can reduce day-one capital relative to buying completed stock, in exchange for delivery and timing risk, and delayed rental income. Secondary can offer immediate income and clearer price discovery, in exchange with different capital and financing dynamics. Neither is automatically better; the brief decides.",
 },
 ],
 risks: [
 "Payment-plan marketing can understate total acquisition costs.",
 "Handover timing is not guaranteed by brochure language.",
 "Visa or residency assumptions must be checked against current rules separately.",
 ],
 conclusion:
 "Map the plan against your actual liquidity before you fall in love with the unit. For a specific proposal, use Analyse an Investment or book a strategy session.",
 sources: [
 {
 label: "Educational overview, confirm project SPA terms for any live deal",
 },
 ],
 showDisclaimer: true,
 status: "published",
 },
 {
 slug: "why-investors-expand-into-abu-dhabi",
 title: "Why Property Investors Expand Into Abu Dhabi",
 excerpt:
 "Most investors start in Dubai and add Abu Dhabi later. What the official 2026 figures show, and what to check before you buy there.",
 author: "Morgan Kaiser",
 publishedAt: "2026-12-22",
 reviewedAt: "2026-12-22",
 category: "market-intelligence",
 tags: ["abu-dhabi", "saadiyat-island", "portfolio"],
 heroImage: "/images/areas/saadiyat-island.jpg",
 heroImageAlt: "The dome of Louvre Abu Dhabi on Saadiyat Island",
 heroImageCredit: "Louvre Abu Dhabi. Photo by Tasos Lekkas, Wikimedia Commons, CC0.",
 youtubeId: "Dq2fUmDyO3s",
 youtubeTitle: "Why Serious Money is Moving To Abu Dhabi",
 youtubeUploadedAt: "2026-11-07",
 keyTakeaway:
 "Abu Dhabi usually works best as the second step in a UAE portfolio. Sellers tend to hold firm and plans run longer, so buy for a five to ten year hold and check the resale and letting rules before you pay a deposit.",
 keyNumbers: [
 { label: "Property transactions, January to September 2026", value: "AED 171.26 billion, up 76.1% on 2025" },
 { label: "Number of transactions, same period", value: "38,483, up 32.8%" },
 { label: "Direct investment by non-resident individuals", value: "AED 17.22 billion (AED 8.2 billion in all of 2025)" },
 { label: "Registration fee on an off-plan home", value: "2% of the sale price" },
 ],
 blocks: [
 {
 type: "paragraph",
 text: "I recently took my team around Abu Dhabi: Saadiyat Island, the newer island projects and the developers behind them. I have been working on deals there for around eighteen months, and the same pattern keeps showing up. It is rare for someone to start with only Abu Dhabi. It is where a more serious investor expands.",
 },
 { type: "heading", text: "What the official figures show" },
 {
 type: "paragraph",
 text: "The Abu Dhabi Real Estate Centre recorded AED 171.26 billion of property transactions in the first nine months of 2026, up 76.1% on the same period in 2025. Direct investment by non-resident individuals reached AED 17.22 billion, more than double the figure for the whole of 2025.",
 },
 {
 type: "paragraph",
 text: "Read those numbers carefully. The total includes AED 45.92 billion of mortgages as well as AED 119.33 billion of sales. It measures activity, not prices. A busy market does not tell you that a particular home is good value.",
 },
 { type: "heading", text: "Sellers hold firm, and that cuts both ways" },
 {
 type: "paragraph",
 text: "In my experience, you see fewer distressed sales in Abu Dhabi than in Dubai. While looking for a client on Saadiyat, I found owners who simply would not move on price. That can support values when the market is nervous.",
 },
 {
 type: "paragraph",
 text: "It also means fewer bargains going in, and you should not assume a quick sale coming out. If your plan depends on reselling within a year or two, this may be the wrong market for that money.",
 },
 { type: "heading", text: "Check the resale terms before the floor plan" },
 {
 type: "paragraph",
 text: "One island project we visited does not give consent to resell until handover. I like that rule. It keeps out buyers who were never able to complete, and it protects the owners who are. But it also locks you in, so you need to be able to fund every payment through to handover.",
 },
 { type: "heading", text: "Do not assume you can let it short term" },
 {
 type: "paragraph",
 text: "Short lets need a holiday home licence from the Department of Culture and Tourism. Since 1 January 2026, a home needs a valid licence before it can be listed on a booking platform. The department's 2026 guide says holiday homes can be in any area of the emirate, subject to approvals and zoning, and it decides which areas are eligible.",
 },
 {
 type: "paragraph",
 text: "So ask about the exact building, not the island. Get the answer in writing from the developer or community manager, and work out your return on a normal yearly lease first. If it only works as a holiday let, it is a riskier purchase than it looks.",
 },
 { type: "heading", text: "Five checks before you reserve" },
 {
 type: "table",
 headers: ["Check", "Why it matters"],
 rows: [
 ["When can I resell?", "Some developers hold back consent until handover."],
 ["Can this building be let short term?", "A licence is required, and approval is not automatic."],
 ["What have similar homes on this island sold for?", "Dubai prices are not a fair comparison."],
 ["Which roads and bridges are open today?", "An announced bridge is not an open one."],
 ["Can I hold for five to ten years?", "You may need time for the area to mature."],
 ],
 },
 { type: "heading", text: "Think in years, not launches" },
 {
 type: "paragraph",
 text: "I would rather work out what a home can do over five or ten years than chase the next launch. With off-plan, the real test comes at handover, when you find out whether the place became what you were told it would be. Buy something you understand and would be comfortable holding.",
 },
 ],
 risks: [
 "Off-plan homes can be handed over late, and nearby roads and amenities can slip too.",
 "Resale can take longer than in the busiest parts of Dubai.",
 "Rules on short lets, fees and resale can change. Confirm them for your exact unit.",
 "Comments on seller behaviour are Morgan's own experience, not official data.",
 ],
 conclusion:
 "Abu Dhabi can be a strong second step if you have the patience and the cash flow for it. Start with your plan, then the island, then the unit. If you would like a second opinion on a specific home, ask Morgan to analyse it or book a free session.",
 sources: [
 {
 label: "Abu Dhabi Media Office: Abu Dhabi Real Estate Centre, first nine months of 2026",
 url: "https://www.mediaoffice.abudhabi/en/economy/abu-dhabi-real-estate-centre-records-761-year-on-year-increase-in-transaction-value-reaching-aed1712bn-during-first-9-months-of-2026/",
 note: "7 November 2026",
 },
 {
 label: "Department of Culture and Tourism: The Guide to Holiday Homes in Abu Dhabi",
 url: "https://dct.gov.ae/DataFolder/Policy/Final-Amended-Holiday-Homes-Guideline-2026-English-Version.pdf",
 note: "version 02, 2026",
 },
 {
 label: "Department of Culture and Tourism: Circular 8/2025 on holiday home licensing",
 url: "https://dct.gov.ae/DataFolder/Circulars/Circular-8_2025_Obligations-Related-to-Holiday-Home-Licensing.pdf",
 },
 {
 label: "DARI: off-plan unit registration fees",
 url: "https://services.dari.ae/frequently-used-services/transactions/off-plan-unit-buysell-registration/",
 },
 ],
 relatedSlugs: ["how-dubai-off-plan-payment-plans-work", "gross-vs-net-yield-dubai-property"],
 relatedLinks: [
 { label: "Investing in Abu Dhabi", href: "/invest/abu-dhabi" },
 { label: "Saadiyat Island area guide", href: "/areas/saadiyat-island" },
 { label: "Ramhan Island area guide", href: "/areas/ramhan-island" },
 ],
 relatedCalculatorSlug: "true-yield",
 showDisclaimer: true,
 status: "published",
 },
];

/** Drafts show only in a local preview started with SHOW_DRAFTS=1. Never set it on the live site. */
const showDrafts = process.env.SHOW_DRAFTS === "1";

function isVisible(article: InsightArticle) {
 return article.status === "published" || showDrafts;
}

export function formatInsightDate(date: string) {
 return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
 day: "numeric",
 month: "long",
 year: "numeric",
 timeZone: "UTC",
 });
}

export function getPublishedInsights() {
 return insights
 .filter(isVisible)
 .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

export function getInsightBySlug(slug: string) {
 return insights.find((a) => a.slug === slug && isVisible(a));
}

export function getInsightsByCategory(category: InsightCategoryId) {
 return getPublishedInsights().filter((a) => a.category === category);
}

export function getRelatedInsights(article: InsightArticle) {
 const related = (article.relatedSlugs ?? [])
 .map((slug) => getInsightBySlug(slug))
 .filter(Boolean) as InsightArticle[];
 if (related.length) return related;
 return getPublishedInsights()
 .filter((a) => a.slug !== article.slug && a.category === article.category)
 .slice(0, 3);
}
