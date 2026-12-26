import type { FaqItem } from "@/lib/schema";

/** Sourced facts for the Hudayriyat Island page. Figures come from Modon and Abu Dhabi government pages. */
export const hudayriyatReviewed = "27 December 2026";

export const hudayriyatProjectSlugs = ["wadeem-gardens", "the-hills-hudayriyat", "al-naseem-hudayriyat"];

export const hudayriyatKeyFacts: { label: string; value: string; note: string }[] = [
  { label: "Property deals in 2026", value: "AED 28.62bn", note: "First nine months, all deal types. Second highest district in Abu Dhabi, after Al Reem Island." },
  { label: "Foreign ownership", value: "Freehold, all nationalities", note: "Modon says buyers own the home and the land under it. Confirm it in your contract." },
  { label: "Main developer", value: "Modon", note: "It planned the island and is selling the communities listed here." },
  { label: "On sale from Modon", value: "Wadeem Gardens", note: "4-bed villas from AED 8.7m. Handover Q2 2031." },
  { label: "First handover date", value: "Q4 2027", note: "Al Naseem, first phase, from Modon's project page." },
  { label: "Drive to the city", value: "About 10 minutes", note: "Modon's figure: 11 km to Hamdan Street, over the bridge near Al Bateen." },
];

export type HudayriyatCommunity = {
  name: string;
  homes: string;
  price: string;
  plan: string;
  handover: string;
  status: string;
  href?: string;
};

export const hudayriyatCommunities: HudayriyatCommunity[] = [
  {
    name: "Wadeem Gardens",
    homes: "Villas, 4–6 bed",
    price: "From AED 8.7m",
    plan: "25 / 75",
    handover: "Q2 2031",
    status: "On sale since 30 September 2026",
    href: "/invest/offplan/wadeem-gardens",
  },
  {
    name: "Hudayriyat Golf Estates",
    homes: "Townhomes, villas and mansions, 3–6 bed",
    price: "Averages from AED 4.2m to 35.8m, by type",
    plan: "40 / 60",
    handover: "Q3 2030",
    status: "1,700 homes sold within days in July 2026. Ask what is left or on resale.",
  },
  {
    name: "Bashayer",
    homes: "Apartments, townhomes, villas and penthouses",
    price: "1-bed averages AED 2.5m",
    plan: "50 / 50",
    handover: "Q2 2030 for apartments and townhomes",
    status: "Final phase sold out in July 2026. Resale only.",
  },
  {
    name: "Nawayef Village",
    homes: "Townhouses and twin villas, 3–5 bed",
    price: "Launched from AED 4.1m",
    plan: "50 / 50",
    handover: "Q1 2029",
    status: "All 378 homes sold in May 2025. Resale only.",
  },
  {
    name: "Nawayef Park Views",
    homes: "Apartments, 1–4 bed",
    price: "Launched from AED 2m",
    plan: "60 / 40",
    handover: "Q1 2028",
    status: "Ask for current resale homes.",
  },
  {
    name: "Nawayef East and West (The Hills)",
    homes: "Homes, Heights and Mansions, 3–8 bed",
    price: "East launched from AED 6.6m",
    plan: "40 / 60 (East)",
    handover: "East: December 2028. West: no date published by Modon.",
    status: "Resale homes listed on this site",
    href: "/invest/offplan-resale/the-hills-hudayriyat",
  },
  {
    name: "Al Naseem",
    homes: "Villas, 4–6 bed",
    price: "Launched from AED 7.8m",
    plan: "40 / 60",
    handover: "Q4 2027 for the first phase",
    status: "Resale homes listed on this site",
    href: "/invest/offplan-resale/al-naseem-hudayriyat",
  },
  {
    name: "Wadeem",
    homes: "Land plots for villas",
    price: "Ask for current resale prices",
    plan: "Check the contract",
    handover: "Check the contract",
    status: "Plots sold out within 72 hours in July 2025. Not the same as Wadeem Gardens.",
  },
];

export const hudayriyatOpen = [
  "Surf Abu Dhabi, the wave pool",
  "Hudayriyat Beach and the Marsana waterfront, with places to eat",
  "Circuit X adventure park and cycling trails",
  "Bab Al Nojoum glamping",
  "Bridge to Al Bateen, and a public bus to Al Reem Island",
];

export const hudayriyatPlanned = [
  "An 18-hole golf course inside Golf Estates",
  "Two international schools and healthcare centres in the Wadeem Gardens district. We found no opening dates.",
  "Two more bridges. Bids were due in February 2026. We found no contract award.",
  "Two underwater tunnels to the mainland. Still at the adviser stage in June 2026.",
  "A 37 km coastal highway to the E11. We found no completion date.",
];

export const hudayriyatFaqs: FaqItem[] = [
  {
    question: "Can foreigners buy property on Hudayriyat Island?",
    answer:
      "Yes. Modon, the main developer, sells homes on Hudayriyat Island as freehold to all nationalities, with rights to the home and the land. Confirm the ownership wording in the sale contract for your unit before you pay.",
  },
  {
    question: "How much does a home on Hudayriyat Island cost?",
    answer:
      "Modon's current launch, Wadeem Gardens, starts at AED 8.7m for a 4-bed villa, AED 10.2m for a 5-bed and AED 11.6m for a 6-bed. Apartments at Nawayef Park Views launched from AED 2m, but resale prices will differ. Prices were checked on 27 December 2026.",
  },
  {
    question: "When will homes on Hudayriyat Island be ready?",
    answer:
      "Modon's project pages give Q4 2027 for the first phase of Al Naseem, Q1 2028 for Nawayef Park Views, December 2028 for Nawayef East, Q1 2029 for Nawayef Village, Q3 2030 for Golf Estates and Q2 2031 for Wadeem Gardens. Some dates differ between Modon's own pages, so rely on the date in the contract.",
  },
  {
    question: "Can I resell a Hudayriyat home before handover?",
    answer:
      "At Wadeem Gardens and Golf Estates, Modon says a home can be resold before handover once at least 20% of the price has been paid and its other rules are met. Check the rule for the community you are buying in.",
  },
  {
    question: "Is Hudayriyat Island a good investment?",
    answer:
      "It can suit a buyer who can hold for years. Demand has been strong, with AED 28.62bn of deals in the first nine months of 2026. The risk is that many homes are due between 2027 and 2031, so resale prices and rents could come under pressure when they arrive together.",
  },
];

export const hudayriyatSources: { label: string; href: string }[] = [
  {
    label: "Abu Dhabi Media Office, property deals by district, first nine months of 2026",
    href: "https://www.mediaoffice.abudhabi/en/economy/abu-dhabi-real-estate-centre-records-761-year-on-year-increase-in-transaction-value-reaching-aed1712bn-during-first-9-months-of-2026/",
  },
  { label: "Modon, Hudayriyat Island: prices, plans and handovers", href: "https://www.modon.com/real-estate/hudayriyat-island" },
  { label: "Modon, Wadeem Gardens", href: "https://www.modon.com/real-estate/wadeem-gardens" },
  { label: "Modon, Hudayriyat Golf Estates", href: "https://www.modon.com/real-estate/hudayriyat-golf-estates" },
  { label: "Modon, Bashayer", href: "https://www.modon.com/real-estate/bashayer" },
  { label: "Modon, Nawayef East", href: "https://www.modon.com/real-estate/nawayef-east" },
  { label: "Modon, Al Naseem", href: "https://www.modon.com/real-estate/al-naseem-community" },
  { label: "Visit Abu Dhabi, what is on the island", href: "https://visitabudhabi.ae/en/where-to-go/islands/hudayriyat-island" },
  { label: "MEED, two bridges, February 2026", href: "https://guest.meed.com/abu-dhabi-sets-february-deadline-for-road-tender/" },
  { label: "MEED, two tunnels, June 2026", href: "https://guest.meed.com/firms-prepare-hudayriat-east-ppp-tunnels-advisory-bids/" },
  { label: "MEED, 37 km coastal highway", href: "https://guest.meed.com/abu-dhabi-plans-37km-new-coastal-highway/" },
];
