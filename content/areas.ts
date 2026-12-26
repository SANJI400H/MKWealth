export type AreaMarket = "dubai" | "abu-dhabi" | "rak";
export type PublishStatus = "published" | "draft";

export type AreaSource = { label: string; url?: string; note?: string };

export interface Area {
 slug: string;
 name: string;
 market: AreaMarket;
 status: PublishStatus;
 tagline: string;
 /** Framework analysis, not a forecast. Pending Morgan discovery where marked. */
 morganView: string;
 investorProfile: string;
 priceContext: string;
 rentalContext: string;
 supply: string;
 infrastructure: string;
 risks: string[];
 exitConsiderations: string;
 relatedInsightSlugs?: string[];
 relatedMarketHref: string;
 sources?: AreaSource[];
 workingNote?: string;
 /** Editorial photo under /public/images */
 image?: string;
 imageAlt?: string;
 imageCredit?: string;
 /** Leave null when the figure is not verified. The page hides the tile. */
 pricePerSqft?: string | null;
 yieldRange?: string | null;
 priceBand?: string | null;
 supplyPipeline?: string | null;
 handoverWindow?: string | null;
 suits?: string[];
 strengths?: string[];
 bestPropertyTypes?: string[];
 paymentPlanNotes?: string;
 readyMarketNotes?: string;
 catalysts?: string;
}

const WORKING =
 "A framework for the community. Not a ranking, a forecast, or a list of homes for sale.";

const PRIORITY =
 "Listed by Morgan among the communities he is most confident advising international investors on. The specific home is still checked. This is not a buy recommendation.";

export const areas: Area[] = [
 {
 slug: "dubai-marina",
 name: "Dubai Marina",
 market: "dubai",
 status: "published",
 tagline: "Established waterfront densification, liquidity often deeper than newer fringe communities.",
 workingNote: WORKING,
 morganView:
 "Dubai Marina is a dense, established waterfront. Resale and rent can be deeper than newer districts when the price, the service charge and the building itself make sense. The marina name alone does not justify a premium.",
 investorProfile:
 "Buyers who want recognisable stock, possible immediate income (secondary), and clearer comps, and who can absorb service-charge and vacancy variability typical of dense waterfront product.",
 priceContext:
 "Secondary stock here usually has nearby sales to compare. A new launch next door still has a payment plan and a delivery date. Use the unit's price per sq ft and the full capital, not a city average.",
 rentalContext:
 "Rental demand is often lifestyle- and tourism-adjacent, but achievable rent, furnishing, and vacancy must be stress-tested. Gross brochure yields are not net.",
 supply:
 "Dense existing stock plus ongoing nearby supply can pressure rents and exits in soft cycles. Map competing handovers and inventory in the same micro-pocket.",
 infrastructure:
 "Metro, marina walk, and hospitality density support accessibility, still verify building access, parking, and community fees for the asset you buy.",
 risks: [
 "Service-charge drag on net yield",
 "Competition from newer waterfront and island product",
 "Tourism-cycle sensitivity for short-stay strategies",
 "Building-quality and association governance variance",
 ],
 exitConsiderations:
 "Liquidity can be better than fringe communities, but exit still depends on price, condition, and cycle, not brand alone.",
 relatedInsightSlugs: ["gross-vs-net-yield-dubai-property"],
 relatedMarketHref: "/invest/dubai",
 sources: [{ label: "Framework page, pending Morgan-verified comps and period data" }],
 image: "/images/areas/dubai-marina.jpg",
 imageAlt: "Dubai Marina skyline and marina at night",
 imageCredit: "Dubai Marina skyline. Wikimedia Commons, CC BY-SA 4.0.",
 },
 {
 slug: "business-bay",
 name: "Business Bay",
 market: "dubai",
 status: "published",
 tagline: "Central corridor of offices and homes along the canal. Building and canal frontage change the price.",
 workingNote: WORKING,
 morganView:
 "Treat Business Bay as a mid-city play where building selection, views, and parking matter more than community marketing. Suitable when the brief needs centrality without assuming Downtown pricing, only if maths and exit logic hold.",
 investorProfile:
 "Investors balancing location premium vs entry price, often comparing canal-facing vs inland towers, and off-plan vs completed stock.",
 priceContext:
 "Wide dispersion between towers. Secondary comps and service charges can swing net returns more than headline AED/sq ft.",
 rentalContext:
 "Corporate and mid-term demand can appear in some buildings; short-stay rules and HOA policies must be confirmed before modelling.",
 supply:
 "Ongoing tower delivery means supply timing is a first-order risk. Overlay handover calendars against your hold period.",
 infrastructure:
 "Proximity to Downtown / DIFC corridors helps accessibility; traffic and parking still affect livability and tenant appeal.",
 risks: [
 "Tower-by-tower quality variance",
 "Construction and handover clustering",
 "Service-charge escalation",
 "View/amenity premiums that may not hold on exit",
 ],
 exitConsiderations:
 "Resale depth varies sharply by building. Prefer assets with clearer comparable sets.",
 relatedInsightSlugs: ["how-dubai-off-plan-payment-plans-work"],
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/business-bay.jpg",
 imageAlt: "Business Bay and the canal crossing at night, with D1 Tower",
 imageCredit: "Business Bay and the canal crossing. Photo by Thesixthscallywag, Wikimedia Commons, CC BY-SA 4.0.",
 },
 {
 slug: "downtown-dubai",
 name: "Downtown Dubai",
 market: "dubai",
 status: "published",
 tagline: "Iconic core, premiums must be justified by liquidity, rent, and hold-period maths.",
 workingNote: WORKING,
 morganView:
 "Downtown is a brand-led, high-visibility market. Pay for the location only when the rent, the hold or the exit can carry the premium, not because of a skyline photo.",
 investorProfile:
 "Capital-stronger buyers seeking landmark stock, tourism adjacency, or long-hold prestige, who still insist on unit-level numbers.",
 priceContext:
 "Premiums vs surrounding districts are common; confirm whether you are buying view, floor, or brand. Off-plan in the wider core needs separate delivery risk treatment.",
 rentalContext:
 "Short-stay and tourism demand can support some strategies where permitted; licensing and building rules are deal-breakers to verify early.",
 supply:
 "Finite iconic stock vs expanding surrounding inventory, relative scarcity is not automatic pricing power.",
 infrastructure:
 "Metro, mall, and hospitality density support footfall; fees and association rules still hit net yield.",
 risks: [
 "Overpaying for brand",
 "High service charges",
 "Regulatory limits on short-stay use",
 "Cycle sensitivity on luxury segments",
 ],
 exitConsiderations:
 "Liquidity can be strong for correctly priced units; thin for over-speculative entries.",
 relatedInsightSlugs: ["gross-vs-net-yield-dubai-property"],
 relatedMarketHref: "/invest/dubai",
 },
 {
 slug: "jvc",
 name: "Jumeirah Village Circle (JVC)",
 market: "dubai",
 status: "draft",
 tagline: "Higher-volume community product, entry and yield stories need hard vacancy and fee checks.",
 workingNote: WORKING,
 morganView:
 "JVC often appears in yield-led conversations. Treat advertised yields as a hypothesis: price, achievable rent, vacancy, and service charges decide whether the thesis survives.",
 investorProfile:
 "Investors seeking a lower entry than the waterfront, often for income, who will compare the competing buildings in the same community.",
 priceContext:
 "Competitive pricing and frequent off-plan promotions. Compare total capital deployed, not only ticket size.",
 rentalContext:
 "Tenant pools can be deep in absolute terms, but competing inventory can compress rents. Model vacancy explicitly.",
 supply:
 "Elevated delivery volume is a core risk. Map nearby handovers overlapping your lease-up window.",
 infrastructure:
 "Road access and amenities vary by cluster; verify school, retail, and transit relevance for your tenant profile.",
 risks: [
 "Supply-led rent pressure",
 "Developer / building quality variance",
 "Over-optimistic brochure yields",
 "Exit competition in soft markets",
 ],
 exitConsiderations:
 "Exit is possible but often price-sensitive, avoid relying on perpetual appreciation narratives.",
 relatedInsightSlugs: ["how-dubai-off-plan-payment-plans-work", "gross-vs-net-yield-dubai-property"],
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/jvc.jpg",
 imageAlt: "Townhouses in Jumeirah Village Circle",
 imageCredit: "Townhouses in Jumeirah Village Circle.",
 },
 {
 slug: "saadiyat-island",
 name: "Saadiyat Island",
 market: "abu-dhabi",
 status: "published",
 tagline: "Cultural and leisure island. A slower cycle than Dubai, with a different resale market.",
 workingNote: PRIORITY,
 morganView:
 "Frame Saadiyat as an Abu Dhabi thesis: cultural infrastructure and lifestyle positioning matter, but Dubai-style liquidity assumptions do not transfer automatically. Prefer patience and quality over flip narratives.",
 investorProfile:
 "Buyers allocating to Abu Dhabi for diversification or lifestyle-led hold, with capital that can tolerate lower turnover.",
 priceContext:
 "Premium island product vs mainland AD. Compare within Abu Dhabi comps, not Dubai Marina equivalents.",
 rentalContext:
 "Rental depth differs from Dubai’s denser tourism nodes. Confirm realistic lease assumptions before modelling yield.",
 supply:
 "Phased island development, track competing projects and infrastructure milestones.",
 infrastructure:
 "Cultural institutions and hospitality are part of the long-term story; verify current access and amenity delivery for the phase you buy.",
 risks: [
 "Lower resale velocity than core Dubai pockets",
 "Phase delivery risk",
 "Premium that may not capitalise into rent",
 "Cross-emirate comparison mistakes",
 ],
 exitConsiderations:
 "Plan longer holds or clearer owner-occupier exit paths; do not assume Dubai-like bid depth.",
 relatedMarketHref: "/invest/abu-dhabi",
 image: "/images/areas/saadiyat-island.jpg",
 imageAlt: "The dome of Louvre Abu Dhabi on Saadiyat Island",
 imageCredit: "Louvre Abu Dhabi on Saadiyat Island. Photo by Tasos Lekkas, Wikimedia Commons, CC0.",
 },
 {
 slug: "al-marjan-island",
 name: "Al Marjan Island",
 market: "rak",
 status: "published",
 tagline: "RAK waterfront / entertainment-led growth narrative, entry math and developer delivery dominate.",
 workingNote: PRIORITY,
 morganView:
 "Al Marjan is a Ras Al Khaimah island tied to hotels and entertainment plans. Price it as RAK: the payment plan, the handover and how long a resale takes there, not as a cheaper Dubai Marina.",
 investorProfile:
 "Investors seeking lower entry than Dubai waterfront, accepting RAK liquidity and cycle differences, often via off-plan structures.",
 priceContext:
 "ValuStrat valued apartments here at AED 1,127 per sq ft on average in the third quarter of 2025, against about AED 890 in Al Hamra and Mina Al Arab. That is a premium for the location and the planned resort. New launches can ask far more, so compare with finished homes nearby.",
 rentalContext:
 "Hospitality and tourism adjacency may support some strategies when operational; confirm use case (long-let vs short-stay) and operator reality.",
 supply:
 "Cavendish Maxwell forecasts about 5,000 new homes across Ras Al Khaimah in 2027 and 8,000 in 2028. Check how many are due on the island in the year you get your keys.",
 infrastructure:
 "Island and access infrastructure are part of the thesis, verify what is delivered vs marketed for your phase.",
 risks: [
 "Delivery and masterplan timing",
 "Thinner secondary market than Dubai cores",
 "Tourism-cycle dependence for some use cases",
 "Off-plan payment-plan liquidity stress",
 ],
 exitConsiderations:
 "Exit may require longer marketing periods; price discipline at entry is the main control.",
 relatedInsightSlugs: ["how-dubai-off-plan-payment-plans-work"],
 relatedMarketHref: "/invest/rak",
 image: "/images/areas/al-marjan-island.jpg",
 imageAlt: "The seafront on Al Marjan Island, Ras Al Khaimah",
 imageCredit: "Sea view on Al Marjan Island, Ras Al Khaimah. Photo by Tashmetova808, Wikimedia Commons, CC BY-SA 4.0.",
 },
 {
 slug: "hudayriyat-island",
 name: "Hudayriyat Island",
 market: "abu-dhabi",
 status: "published",
 tagline:
 "Villas, townhouses and apartments by Modon, on a sports and beach island beside central Abu Dhabi.",
 workingNote: PRIORITY,
 morganView:
 "Hudayriyat sits in Morgan’s priority community set for international investors. Treat it as an Abu Dhabi thesis: masterplan timing, payment structure and exit liquidity matter more than brochure lifestyle language.",
 investorProfile:
 "Buyers who want a home on an Abu Dhabi island and can wait. Most communities hand over between late 2027 and 2031, so you need cash for the payment plan and no need for early rent.",
 priceContext:
 "Launch prices run from about AED 2m for an apartment to well over AED 20m for the largest villas. Compare homes in the same community, with the same handover date. A resale price can be far from the launch price, so ask for the original price as well.",
 rentalContext:
 "We found no handover of new homes on the island yet, so there are no local rents to prove a yield. Treat any yield you are quoted as a guess, and test it with a lower rent and some empty months.",
 supply:
 "Modon alone sold 1,700 homes at Golf Estates and 378 at Nawayef Village, and other communities are due in the same years. If many homes finish together, there will be more choice for tenants and buyers.",
 infrastructure:
 "The island has a bridge to Al Bateen today. More bridges, tunnels and a coastal highway are planned but not finished. Judge the drive on what exists now.",
 risks:
 [
 "Handover dates can move, and some already differ between Modon's own pages.",
 "Many homes arrive between 2027 and 2031.",
 "Fewer resale buyers than in central Dubai.",
 "Schools, roads and golf may open after the first residents move in.",
 "Large final payments: up to 75% of the price is due at handover.",
 ],
 exitConsiderations:
 "At Wadeem Gardens and Golf Estates, Modon allows a resale before handover once 20% is paid. Check the rule and fees for your community, and have a plan to pay the final amount if you cannot sell in time.",
 relatedMarketHref: "/invest/abu-dhabi",
 image: "/images/areas/hudayriyat-island.jpg",
 imageAlt: "Hudayriyat Island waterfront at night, Abu Dhabi",
 imageCredit: "Hudayriyat Island waterfront at night. Photo by Slywire, Wikimedia Commons, CC BY-SA 4.0.",
 },
 {
 slug: "ramhan-island",
 name: "Ramhan Island",
 market: "abu-dhabi",
 status: "published",
 tagline: "Abu Dhabi island context, masterplan and delivery first, marketing second.",
 workingNote: PRIORITY,
 morganView:
 "Ramhan is on Morgan’s priority advisory list. The island's roads, the payment schedule and the handover date matter more than the island name.",
 investorProfile: "Investors with Abu Dhabi allocation intent and tolerance for masterplan sequencing.",
 priceContext: "Use the price per sq ft and the fees on the specific home. An Abu Dhabi average will not describe it.",
 rentalContext: "Confirm use case and realistic lease assumptions before modelling yield.",
 supply: "Track competing island and mainland inventory overlapping your handover window.",
 infrastructure: "Access and amenity delivery are first-order risks on island product.",
 risks: ["Delivery timing", "Liquidity", "Cross-emirate comparison mistakes"],
 exitConsiderations: "Do not assume Dubai-like bid depth on exit.",
 relatedMarketHref: "/invest/abu-dhabi",
 },
 {
 slug: "yas-island",
 name: "Yas Island",
 market: "abu-dhabi",
 status: "published",
 tagline: "Leisure and entertainment next to the circuit. The unit still has to work without the theme park.",
 workingNote: PRIORITY,
 morganView:
 "Yas is a priority community for Morgan’s international advisory work. Entertainment infrastructure can support demand narratives, it does not replace net yield and exit maths.",
 investorProfile: "Investors seeking Abu Dhabi leisure-adjacent stock with patient capital.",
 priceContext: "Premiums for location must be justified by rent, capital preservation or exit, not footfall photos.",
 rentalContext: "Tourism adjacency may help some strategies where permitted; confirm building rules early.",
 supply: "Ongoing hospitality and residential delivery can pressure rents and exits in soft cycles.",
 infrastructure: "Transport and amenity density help accessibility, fees still hit net yield.",
 risks: ["Overpaying for brand", "Service charges", "Cycle sensitivity"],
 exitConsiderations: "Liquidity varies by product; correctly priced units exit more cleanly.",
 relatedMarketHref: "/invest/abu-dhabi",
 image: "/images/areas/yas-island.jpg",
 imageAlt: "Ferrari World Abu Dhabi entrance on Yas Island",
 imageCredit: "Ferrari World Abu Dhabi. Photo by Skyscraper5, Wikimedia Commons, CC BY-SA 4.0.",
 },
 {
 slug: "al-reem-island",
 name: "Al Reem Island",
 market: "abu-dhabi",
 status: "published",
 tagline: "Established island of towers. The building and the street inside the island set the price.",
 workingNote: PRIORITY,
 morganView:
 "Al Reem is on Morgan’s confident advisory list. Tower and micro-location selection matter more than island branding alone.",
 investorProfile: "Investors wanting recognisable Abu Dhabi stock with clearer comps than fringe product.",
 priceContext: "Wide dispersion between buildings, secondary comps and fees can swing net returns.",
 rentalContext: "Corporate and residential demand vary by tower; confirm realistic rent before modelling.",
 supply: "Dense existing stock plus ongoing delivery, map competing handovers.",
 infrastructure: "Connectivity supports accessibility; parking and association rules still matter.",
 risks: ["Building-quality variance", "Service-charge drag", "Supply clustering"],
 exitConsiderations: "Prefer assets with clearer comparable sets.",
 relatedMarketHref: "/invest/abu-dhabi",
 image: "/images/areas/al-reem-island.jpg",
 imageAlt: "Al Reem Island skyline from Al Reem Central Park, Abu Dhabi",
 imageCredit: "Al Reem Island skyline from Al Reem Central Park, 2024. Photo by Yusuf Elbohoty, Wikimedia Commons, CC BY-SA 4.0.",
 },
 {
 slug: "maritime-city",
 name: "Dubai Maritime City",
 market: "dubai",
 status: "published",
 tagline: "A peninsula of maritime and residential plans. Delivery, fees and resale depth decide the phase.",
 workingNote: PRIORITY,
 morganView:
 "Maritime City is among Morgan's priority Dubai communities for international investors. Off-plan is one structure used here. Payment plans and handover timing are first-order when that is the product.",
 investorProfile: "Investors comfortable with off-plan cash-flow staging when the brief fits.",
 priceContext: "Compare total capital deployed and plan schedules, not headline ticket size alone.",
 rentalContext: "Income usually waits for handover and lease-up, model vacancy explicitly.",
 supply: "Competing waterfront inventory can pressure rents and exits.",
 infrastructure: "Confirm access and amenity delivery for the phase you buy.",
 risks: ["Payment-plan liquidity stress", "Delivery timing", "Service charges"],
 exitConsiderations: "Exit depends on price, condition and cycle, not waterfront branding alone.",
 relatedInsightSlugs: ["how-dubai-off-plan-payment-plans-work"],
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/maritime-city.jpg",
 imageAlt: "Aerial of the Dubai Maritime City peninsula",
 imageCredit: "Dubai Maritime City, 8 May 2008. Photo by Imre Solt, Wikimedia Commons, CC BY-SA 3.0.",
 },
 {
 slug: "palm-jebel-ali",
 name: "Palm Jebel Ali",
 market: "dubai",
 status: "published",
 tagline: "Large-scale island masterplan, long-dated optionality with long-dated risk.",
 workingNote: PRIORITY,
 morganView:
 "Palm Jebel Ali is on Morgan’s priority list. The masterplan is large. The decision is the phase you can buy, its payment schedule, and whether that phase can be sold.",
 investorProfile: "Longer-horizon capital that can tolerate masterplan sequencing, not short flip narratives.",
 priceContext: "Concept premiums must survive capital deployed and hold-period maths.",
 rentalContext: "Do not model mature Palm Jumeirah rents onto early phases without evidence.",
 supply: "Phased delivery and competing inventory timing are core risks.",
 infrastructure: "Island access and amenity delivery dominate outcomes, verify what is live for your phase.",
 risks: ["Masterplan delays", "Liquidity thinner than established cores", "Off-plan cash-flow stress"],
 exitConsiderations: "Price discipline at entry is the primary control.",
 relatedInsightSlugs: ["how-dubai-off-plan-payment-plans-work"],
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/palm-jebel-ali.jpg",
 imageAlt: "Aerial of Palm Jebel Ali",
 imageCredit: "Aerial of Palm Jebel Ali, 8 May 2008. Photo by Imre Solt, Wikimedia Commons, CC BY-SA 3.0.",
 },
 {
 slug: "dubai-islands",
 name: "Dubai Islands",
 market: "dubai",
 status: "published",
 tagline: "Northern island masterplan, formerly discussed as Palm Deira. Buy the phase that exists, not the whole map.",
 workingNote: WORKING,
 morganView:
 "Treat Dubai Islands as a long-dated waterfront thesis. Masterplan language is not completion evidence. Confirm what is delivered for the phase on offer.",
 investorProfile:
 "Investors who can hold through infrastructure sequencing and who want exposure beyond the established marina cores.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit. A citywide average will mislead here.",
 rentalContext: "Income usually waits for handover and a real tenant pool. Model vacancy explicitly.",
 supply: "Phased island supply can cluster. Overlay handover dates against your hold period.",
 infrastructure: "Access roads and bridges are part of the thesis. Verify what is live for your phase.",
 risks: ["Masterplan timing", "Thinner resale than established cores", "Payment plan cash stress"],
 exitConsiderations: "Price discipline at entry is the main control.",
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/dubai-islands.jpg",
 imageAlt: "Dubai Islands beachfront",
 suits: ["Investor", "Long hold"],
 strengths: ["Large scale waterfront land", "Different from the established marina cores"],
 bestPropertyTypes: ["Confirm the unit type against the phase actually on sale"],
 paymentPlanNotes: "Off-plan schedules must match liquidity. A mortgage, if any, is typically a handover question.",
 readyMarketNotes: "Where a finished home exists, price it against nearby sales, not against the masterplan story.",
 catalysts: "Bridge and island access. Confirm what is operating before you treat it as a demand driver.",
 pricePerSqft: null,
 yieldRange: null,
 priceBand: null,
 supplyPipeline: null,
 handoverWindow: null,
 },
 {
 slug: "dubai-harbour",
 name: "Dubai Harbour",
 market: "dubai",
 status: "published",
 tagline: "Marina-adjacent harbour. Do not confuse it with Dubai Creek Harbour.",
 workingNote: WORKING,
 morganView:
 "Dubai Harbour sits beside the marina and the palm, not at the creek. The tower, its service charge and the marina demand next door are the comparison.",
 investorProfile: "Investors comparing waterfront stock next to Dubai Marina who still want unit-level maths.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Tourism and marina adjacency can support some strategies. Confirm building rules before modelling short stays.",
 supply: "Nearby marina and beachfront supply is part of the competitive set.",
 infrastructure: "Harbour, beach access and road links into the marina corridor. Verify the building, not the brochure map.",
 risks: ["Paying a waterfront premium rent cannot support", "Service charges", "Confusion with Creek Harbour comps"],
 exitConsiderations: "Exit depth should be judged against marina and beachfront comps, not a harbour logo.",
 relatedMarketHref: "/invest/dubai",
 suits: ["Investor", "Holiday let", "End user"],
 strengths: ["Sits on the marina and beach corridor"],
 bestPropertyTypes: ["Waterfront apartments, judged tower by tower"],
 paymentPlanNotes: "Match any payment plan to cash. Do not assume a marina mortgage timeline.",
 readyMarketNotes: "Completed stock can be inspected. Price discovery comes from comps.",
 catalysts: "Harbour and beach access.",
 pricePerSqft: null,
 yieldRange: null,
 priceBand: null,
 supplyPipeline: null,
 handoverWindow: null,
 image: "/images/areas/dubai-harbour.jpg",
 imageAlt: "Marina towers seen from Dubai Harbour",
 imageCredit: "Marina towers from Dubai Harbour. Photo by Ahsan Younas, Wikimedia Commons, CC BY-SA 4.0.",
 },
 {
 slug: "emaar-beachfront",
 name: "Emaar Beachfront",
 market: "dubai",
 status: "published",
 tagline: "Beachfront stock between the marina and Palm Jumeirah.",
 workingNote: WORKING,
 morganView:
 "Treat Emaar Beachfront as its own micro-market, not as Dubai Marina and not as the Palm. Brand and beach do not waive fee, view and exit checks.",
 investorProfile: "Buyers who want beachfront living or a holiday let and can pay the beach premium.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit. Marina averages don't carry over.",
 rentalContext: "Holiday and end-user demand may both appear. Confirm what the building allows.",
 supply: "Competing beach and marina inventory can pressure rents in a soft cycle.",
 infrastructure: "Beach, marina access and the road corridor. Verify parking and community access for the tower.",
 risks: ["Brand and beach premium", "Service charges", "Short-stay rules"],
 exitConsiderations: "Liquidity depends on price and the tower, not the beach photograph.",
 relatedMarketHref: "/invest/dubai",
 suits: ["End user", "Holiday let", "Investor"],
 strengths: ["Beach position on a known corridor"],
 bestPropertyTypes: ["Beachfront apartments"],
 paymentPlanNotes: "Off-plan phases still need a cash schedule. Mortgage timing is a handover question.",
 readyMarketNotes: "Ready units can be lived in or let sooner, with a heavier day-one cheque.",
 catalysts: "Beach and marina adjacency. Judge the pipeline project by project.",
 pricePerSqft: null,
 yieldRange: null,
 priceBand: null,
 supplyPipeline: null,
 handoverWindow: null,
 image: "/images/areas/emaar-beachfront.jpg",
 imageAlt: "Emaar Beachfront at night",
 },
 {
 slug: "dubailand",
 name: "Dubailand",
 market: "dubai",
 status: "published",
 tagline: "Inland master district. Yield stories need vacancy, fees and the specific community, not the district name.",
 workingNote: WORKING,
 morganView:
 "Dubailand is a wide label covering many communities. Name the community and the building. A district average will mislead you.",
 investorProfile: "Investors seeking lower entry than the waterfront cores, often with an income brief.",
 priceContext: "Dubailand covers many separate communities, so no single price applies. Ask Morgan for comparables in the cluster you're considering.",
 rentalContext: "Tenant depth varies by cluster. Allow for vacancy, and use local rents rather than marina rents.",
 supply: "Volume communities inside the district can hand over together. Map the cluster you are buying.",
 infrastructure: "Roads, schools and retail differ by community. Verify the ones your tenant would actually use.",
 risks: ["Supply-led rent pressure", "Community quality variance", "Over-optimistic brochure yields"],
 exitConsiderations: "Exit is usually price-sensitive. Avoid perpetual appreciation stories.",
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/dubailand.jpg",
 imageAlt: "Legoland Dubai, inside the Dubailand district",
 imageCredit: "Legoland Dubai, inside Dubailand, 2023. Photo by Sarion, Wikimedia Commons, CC BY-SA 4.0.",
 suits: ["Investor", "Family"],
 strengths: ["Lower entry than waterfront cores", "Several distinct communities inside one district"],
 bestPropertyTypes: ["Community apartments and townhouses, named by cluster"],
 paymentPlanNotes: "Promotional payment plans are common. Stress-test the cash, not the headline price.",
 readyMarketNotes: "Completed stock can produce income sooner if rent and fees survive the model.",
 catalysts: "Roads and community retail. Named catalysts stay off this page until they are confirmed.",
 pricePerSqft: null,
 yieldRange: null,
 priceBand: null,
 supplyPipeline: null,
 handoverWindow: null,
 },
 {
 slug: "dubai-south",
 name: "Dubai South",
 market: "dubai",
 status: "published",
 tagline: "Southern growth corridor around Al Maktoum International. Logistics and aviation are context, not a yield.",
 workingNote: WORKING,
 morganView:
 "Dubai South is a long-horizon allocation. Airport and expo adjacency do not replace payment-plan, rent and exit maths.",
 investorProfile: "Patient capital that understands a thinner resale market than central Dubai.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Demand stories often cite aviation and logistics. Confirm a realistic lease before modelling yield.",
 supply: "Masterplan phasing can cluster handovers. Time your entry against that calendar.",
 infrastructure: "Al Maktoum International Airport and the southern road network. Verify what serves your community today.",
 risks: ["Long-dated infrastructure", "Thinner secondary market", "Masterplan delay"],
 exitConsiderations: "Plan a longer hold. Entry price is the control.",
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/dubai-south.jpg",
 imageAlt: "Al Maktoum International Airport terminal in Dubai South",
 imageCredit: "Al Maktoum International Airport, Dubai South. Wikimedia Commons.",
 suits: ["Investor", "Long hold"],
 strengths: ["Southern growth corridor", "Airport adjacency"],
 bestPropertyTypes: ["Community apartments tied to a named phase"],
 paymentPlanNotes: "Construction schedules must match cash. Do not assume a central-Dubai exit.",
 readyMarketNotes: "Where a building is finished, inspect it and the lease. Do not price it off an airport render.",
 catalysts: "Airport and southern transport. Named projects stay off this page until they are confirmed.",
 pricePerSqft: null,
 yieldRange: null,
 priceBand: null,
 supplyPipeline: null,
 handoverWindow: null,
 },
 {
 slug: "jumeirah",
 name: "Jumeirah",
 market: "dubai",
 status: "published",
 tagline: "Established beach corridor. Villas, low-rise streets and the high-rise beachfront are different products.",
 workingNote: WORKING,
 morganView:
 "Say which Jumeirah you mean. A villa street and a beachfront tower do not share a price or a tenant.",
 investorProfile: "End users and families who want the beach corridor, and investors who can fund a heavier cheque.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit. Villa and tower prices should be looked at separately.",
 rentalContext: "End-user and holiday demand both show up. Confirm use, furnishing and vacancy for the actual unit.",
 supply: "Beachfront towers compete with the marina. Villa stock is a different set.",
 infrastructure: "Beach road, retail and schools. The photograph is Jumeirah Mosque, not a villa street.",
 risks: ["Premium for the name", "Service charges on towers", "Renovation cash on older villas"],
 exitConsiderations: "Correctly priced beach stock can exit. Overpaying for the postcode is the usual mistake.",
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/jumeirah.jpg",
 imageAlt: "Jumeirah Mosque in the Jumeirah district, Dubai",
 imageCredit: "Jumeirah Mosque, 2013. Photo by trolvag, Wikimedia Commons, CC BY-SA 3.0.",
 suits: ["End user", "Family", "Holiday let"],
 strengths: ["Established beach corridor", "End-user demand"],
 bestPropertyTypes: ["Beachfront apartments", "Villas, judged one house at a time"],
 paymentPlanNotes: "New beachfront launches still need a payment plan check.",
 readyMarketNotes: "Ready homes can be lived in now. Renovation, where relevant, needs more cash upfront.",
 catalysts: "Beach access and the existing retail strip.",
 pricePerSqft: null,
 yieldRange: null,
 priceBand: null,
 supplyPipeline: null,
 handoverWindow: null,
 },
 {
 slug: "bluewaters",
 name: "Bluewaters",
 market: "dubai",
 status: "published",
 tagline: "Island beside the marina, marked by Ain Dubai. Lifestyle pricing still has to survive fees and exit.",
 workingNote: WORKING,
 morganView:
 "Bluewaters is a small, recognisable island. Pay for it only when rent, service charges and resale comps support the cheque.",
 investorProfile: "End users and holiday-let buyers who want a contained island next to the marina.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Tourism adjacency can help some units. Confirm building rules before modelling short stays.",
 supply: "The island is finite, but marina and beach stock next door is not. Compare the set you would actually compete with.",
 infrastructure: "Island access, retail on the island, and Ain Dubai as a landmark rather than a yield.",
 risks: ["Lifestyle premium", "Service charges", "Short-stay regulation"],
 exitConsiderations: "Liquidity is better when the entry price is disciplined.",
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/bluewaters.jpg",
 imageAlt: "Ain Dubai and residential buildings on Bluewaters Island",
 imageCredit: "Bluewaters Island and Ain Dubai. Wikimedia Commons, CC BY-SA 4.0.",
 suits: ["End user", "Holiday let", "Investor"],
 strengths: ["Recognisable island", "Next to Dubai Marina"],
 bestPropertyTypes: ["Island apartments"],
 paymentPlanNotes: "Any remaining off-plan stock still needs a cash schedule.",
 readyMarketNotes: "Most of the conversation here is completed stock. Income can start sooner, with more cash on day one.",
 catalysts: "Ain Dubai and island retail. Do not treat the wheel as a rent guarantee.",
 pricePerSqft: null,
 yieldRange: null,
 priceBand: null,
 supplyPipeline: null,
 handoverWindow: null,
 },
 {
 slug: "expo-city",
 name: "Expo City",
 market: "dubai",
 status: "published",
 tagline: "The former Expo 2020 site, now a district of offices, homes and retained pavilions.",
 morganView: "Expo City is a planned district with its own streets and a metro connection. Price the unit against what is already open, not against the Expo year.",
 investorProfile: "Investors who want a southern Dubai address with a finished public realm rather than a blank masterplan.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Demand follows the offices, events and homes that are actually operating.",
 supply: "The district was built for the Expo and is being reused. New phases still need a delivery date.",
 infrastructure: "Metro, retained Expo buildings, and a district road network.",
 risks: ["Event-led demand", "New phases versus finished streets"],
 exitConsiderations: "Resale is easier where the building is finished and occupied.",
 relatedMarketHref: "/invest/dubai",
 },
 {
 slug: "jumeirah-golf-estates",
 name: "Jumeirah Golf Estates",
 market: "dubai",
 status: "published",
 tagline: "Golf-course villas and apartments inland from the coast.",
 morganView: "The course is the setting. The decision is the villa or apartment, the service charge, and how long a buyer will wait for a resale in a low-density community.",
 investorProfile: "End users and long-hold investors who want a house or a golf-front apartment rather than a tower.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Family tenants are the usual pool. Vacancy can last longer than in a tower district.",
 supply: "A finished community with later phases. Compare the house type, not the course brand.",
 infrastructure: "Golf courses, community retail, and road access toward the southern corridor.",
 risks: ["Low-density resale", "Service charges on large homes"],
 exitConsiderations: "A specific house type sells. A golf logo does not.",
 relatedMarketHref: "/invest/dubai",
 },
 {
 slug: "emirates-hills",
 name: "Emirates Hills",
 market: "dubai",
 status: "published",
 tagline: "Large private villas around a golf course, at the top of Dubai's house market.",
 morganView: "Emirates Hills is a villa address. Tickets are high, stock is individual, and the comp is another house, not an apartment nearby.",
 investorProfile: "Buyers who want a private house and can hold it. This is not a small-ticket yield play.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "A thin tenant pool of families who want a house of this size.",
 supply: "A built community. New supply is renovations and the occasional plot, not towers.",
 infrastructure: "Golf, gates, and road links into the surrounding suburbs.",
 risks: ["Illiquid individual houses", "Renovation cost on older villas"],
 exitConsiderations: "Price and condition of the house decide the sale.",
 relatedMarketHref: "/invest/dubai",
 },
 {
 slug: "palm-jumeirah",
 name: "Palm Jumeirah",
 market: "dubai",
 status: "published",
 tagline: "The original palm: trunk apartments, frond villas, and a crescent of hotels.",
 morganView: "Palm Jumeirah is a finished island with very different products on the trunk, the fronds and the crescent. Name the frond or the building before talking about the palm.",
 investorProfile: "Buyers who want a known beach address and will pay for the view they can actually see.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Holiday and annual lets both exist. Building rules decide which one is allowed.",
 supply: "Mostly completed stock, with occasional new buildings. The island itself is not expanding.",
 infrastructure: "The trunk road, the monorail, beaches and hotels.",
 risks: ["View premium", "Service charges", "Short-stay rules"],
 exitConsiderations: "A specific view and a specific building have a market. The island name alone does not.",
 relatedMarketHref: "/invest/dubai",
 },
 {
 slug: "jumeira-bay",
 name: "Jumeira Bay",
 market: "dubai",
 status: "published",
 tagline: "The island off Jumeirah that holds Bulgari Resort & Residences.",
 morganView:
 "Jumeira Bay is a small island off the Jumeirah beach, reached by a short bridge. Bulgari Resort & Residences is the address on it. It is a Dubai island, not an Abu Dhabi one. The residence, the view and the service charge are the decision.",
 investorProfile: "Buyers who want a branded beach residence in Dubai and can hold a high ticket.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Hotel-branded residences follow the building's own letting rules. Confirm those before modelling rent.",
 supply: "A small island with one branded resort and residence, not a tower district.",
 infrastructure: "The bridge from Jumeirah, the resort, and the beach on the island.",
 risks: ["A branded premium", "Service charges", "Very little comparable stock on the island"],
 exitConsiderations: "The buyer is someone who wants this island and this brand. There is no broad district to fall back on.",
 relatedMarketHref: "/invest/dubai",
 image: "/images/areas/jumeira-bay.jpg",
 imageAlt: "Sunset over the water from Bulgari Resort on Jumeira Bay",
 imageCredit: "View from Bulgari Resort, Jumeira Bay. Photo by Ahsan Younas, Wikimedia Commons, CC BY-SA 4.0.",
 },
 {
 slug: "nad-al-sheba",
 name: "Nad Al Sheba",
 market: "dubai",
 status: "published",
 tagline: "Inland villas and townhouses near the racecourse, between old Dubai and the southern suburbs.",
 morganView: "Nad Al Sheba is a house community, not a tower district. Compare it with other villa stock, and with the racecourse as a neighbour rather than a yield.",
 investorProfile: "Families and investors who want a house inland, with more land than a beach villa at a lower ticket.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Family houses. Lease-up is slower than a one-bed in a tower.",
 supply: "Established villa streets plus later communities around the racecourse.",
 infrastructure: "The Meydan racecourse, main roads, and community retail.",
 risks: ["House-by-house condition", "Slower resale than apartment districts"],
 exitConsiderations: "Plot, house condition and the street matter more than the district slogan.",
 relatedMarketHref: "/invest/dubai",
 },
 {
 slug: "district-one",
 name: "District One",
 market: "dubai",
 status: "published",
 tagline: "Villas and mansions around a crystal lagoon in Mohammed Bin Rashid City.",
 morganView: "District One sells the lagoon and the house. Confirm which phase, which plot and what the service charge does to the hold.",
 investorProfile: "End users and long-hold buyers who want a modern villa on the water, inland from the coast.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Large homes with a limited tenant pool. Model a longer void.",
 supply: "Phased villa stock around the lagoon. Later phases are not the same as finished streets.",
 infrastructure: "The lagoon, internal roads, and access into Mohammed Bin Rashid City.",
 risks: ["Phase differences", "Service charges on large homes", "Thin resale on the biggest houses"],
 exitConsiderations: "A finished villa on the lagoon is a different sale from a later phase.",
 relatedMarketHref: "/invest/dubai",
 },
 {
 slug: "creek-harbour",
 name: "Creek Harbour",
 market: "dubai",
 status: "published",
 tagline: "A masterplanned waterfront at Dubai Creek, with towers and a retail heart. Not Dubai Harbour.",
 morganView: "Dubai Creek Harbour is on the creek, east of the older city. Do not price it off Dubai Harbour or the marina. The tower, the creek frontage and the handover date are the deal.",
 investorProfile: "Investors who want a new waterfront with creek views and can wait for the district to fill in.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Income follows handover and a tenant who wants this side of the city.",
 supply: "A large pipeline of towers. Neighbouring handovers compete with each other.",
 infrastructure: "Creek frontage, district retail, and road links toward the airport and Downtown.",
 risks: ["Pipeline of similar towers", "Confusion with Dubai Harbour comps"],
 exitConsiderations: "Sell against other creek towers, not against the marina.",
 relatedMarketHref: "/invest/dubai",
 },
 // TODO(morgan): Confirm Brabus Island and The Hill before publishing either as an Abu Dhabi community. No public page until then.
 {
 slug: "al-maryah",
 name: "Al Maryah Island",
 market: "abu-dhabi",
 status: "published",
 tagline: "Abu Dhabi's financial district: offices, the Galleria, and a short run of residential towers.",
 morganView: "Al Maryah is an office island with homes attached. The buyer is usually someone who wants the financial district, not a beach.",
 investorProfile: "Investors and end users who want a central Abu Dhabi address next to offices and retail.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Professionals working on the island and in the city. Confirm the building's tenant rules.",
 supply: "A small number of residential buildings on a mostly commercial island.",
 infrastructure: "Offices, the Galleria mall, and bridges into the city.",
 risks: ["A small residential set", "Office-cycle demand"],
 exitConsiderations: "Resale is to someone who wants this island, not a beach community.",
 relatedMarketHref: "/invest/abu-dhabi",
 },
 {
 slug: "al-jubail",
 name: "Al Jubail Island",
 market: "abu-dhabi",
 status: "published",
 tagline: "A mangrove island of villas and low-rise homes between Saadiyat and Yas.",
 morganView: "Al Jubail is being built around mangroves. Buy the phase with roads and a house you can inspect, not the full island render.",
 investorProfile: "Buyers who want a house in Abu Dhabi and will hold through the build-out of the island.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Family houses once streets are lived in. Early phases can sit empty longer.",
 supply: "Phased villa communities. Delivery dates differ by developer and by parcel.",
 infrastructure: "Mangrove edges, bridges to the city, and community roads as each phase opens.",
 risks: ["Phase timing", "A long hold before the island feels finished"],
 exitConsiderations: "A completed house on an open road is the saleable unit.",
 relatedMarketHref: "/invest/abu-dhabi",
 },
 {
 slug: "fahid",
 name: "Fahid Island",
 market: "abu-dhabi",
 status: "published",
 tagline: "A new island community planned beside the coast, still in its early phases.",
 morganView: "Fahid is an early island. The useful question is which parcel has a start date, a road and a house type, not how the finished island is drawn.",
 investorProfile: "Investors who can wait and who want an Abu Dhabi island at an earlier stage than Saadiyat or Yas.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "Rent comes after handover and after a road that a tenant will actually use.",
 supply: "Early phases. Treat each release as its own project.",
 infrastructure: "Coastal access as it is built. Do not assume a finished bridge from a masterplan.",
 risks: ["Early-phase timing", "Masterplan versus what is contracted"],
 exitConsiderations: "Exit depends on the phase being real, not on the island name.",
 relatedMarketHref: "/invest/abu-dhabi",
 },
 {
 slug: "lulu",
 name: "Lulu Island",
 market: "abu-dhabi",
 status: "published",
 tagline: "The island facing the Corniche, now being master-developed by Eagle Hills as a low-rise residential community.",
 morganView: "Lulu Island sits in front of the Corniche. Eagle Hills confirmed in August 2026 that it is master-developing the island as a low-rise community for up to 20,000 residents. Early phases are the only stock, so judge each release on its own plot, plan and handover date.",
 investorProfile: "Early buyers who want a Corniche-facing island address and can hold through a long build-out.",
 priceContext: "Prices vary by building and unit. Ask Morgan for recent comparable sales before pricing a unit.",
 rentalContext: "No rental history yet. Rent arrives with handover and with the island's roads, retail and schools.",
 supply: "New master-planned stock released in phases (Phase 1 first). Volumes are still small compared with Saadiyat or Reem.",
 infrastructure: "The Corniche, the island beach, and the short crossing from the city.",
 risks: ["Early-phase timing", "No resale comparables yet", "Masterplan versus what is contracted"],
 exitConsiderations: "There is no resale market yet. Exit depends on the first phases being delivered and lived in.",
 relatedMarketHref: "/invest/abu-dhabi",
 },
];

export function getPublishedAreas() {
 return areas.filter((a) => a.status === "published");
}

export function getAreaBySlug(slug: string) {
 return areas.find((a) => a.slug === slug && a.status === "published");
}

export function getAreasByMarket(market: AreaMarket) {
 return getPublishedAreas().filter((a) => a.market === market);
}
