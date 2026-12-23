/** Sourced facts for the Ras Al Khaimah page. Every figure carries its date and source. */
export const rakReviewed = "24 December 2026";

export const rakKeyFacts: { label: string; value: string; note: string }[] = [
  { label: "Apartment prices", value: "Up 2.7% in a year", note: "But down 1.3% over the quarter. Q3 2026, Cavendish Maxwell." },
  { label: "Villa prices", value: "Up 4.3% in a year", note: "And up 0.7% over the quarter. Q3 2026, Cavendish Maxwell." },
  { label: "Gross rental yield", value: "5.4% on average", note: "Before costs. Q3 2025, ValuStrat, the latest figure we found." },
  { label: "Buyer's transfer fee", value: "2%", note: "The seller pays another 2%. Ras Al Khaimah Municipality." },
  { label: "New homes due", value: "About 13,000 in 2027 and 2028", note: "Forecast by Cavendish Maxwell. Many may arrive late." },
  { label: "Wynn resort", value: "Expected in autumn 2027", note: "The UAE's first licensed gaming resort, on Al Marjan Island." },
];

export const rakCommunities: { name: string; price: string; text: string; href?: string }[] = [
  {
    name: "Al Marjan Island",
    price: "Apartments: AED 1,127 per sq ft",
    text: "Man-made islands and the home of the Wynn resort. The highest prices of the three, and the most exposed to the resort opening on time.",
    href: "/areas/al-marjan-island",
  },
  {
    name: "Al Hamra Village",
    price: "Apartments: AED 890 per sq ft",
    text: "An established community with finished homes. It is easier to check real rents and past sales here than in a new launch.",
  },
  {
    name: "Mina Al Arab",
    price: "Apartments: AED 888 per sq ft",
    text: "A waterfront community with villas and apartments, and more homes still being handed over. Check what is due near your building.",
  },
];

export const rakSources: { label: string; href: string }[] = [
  {
    label: "Khaleej Times, reporting Cavendish Maxwell Q3 2026 prices, rents and supply",
    href: "https://www.khaleejtimes.com/business/ras-al-khaimah-villa-prices-rise-43-as-property-market-shows-signs-of-moderation",
  },
  {
    label: "Khaleej Times, reporting ValuStrat Q3 2025 yields and prices by community",
    href: "https://www.khaleejtimes.com/business/property/al-marjan-island-leads-ras-al-khaimahs-soaring-apartment-market-in-q3-2025-2",
  },
  {
    label: "Khaleej Times and BSA Law, on Law No. 10 of 2026 for off-plan property",
    href: "https://www.khaleejtimes.com/business/rak-new-property-law-buyer-defaulting-on-off-plan-home-could-lose-up-to-40-of-price",
  },
  {
    label: "Gulf News, on the expected opening of Wynn Al Marjan Island",
    href: "https://gulfnews.com/business/property/ras-al-khaimah-property-prices-rise-in-h1-2026-13800-homes-due-by-2028-1.500660431",
  },
  { label: "Ras Al Khaimah Municipality, sale registration fees", href: "https://sanad.mun.rak.ae/docs/en/services-card-arabic-temp-28" },
];
