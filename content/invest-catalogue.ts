/**
 * Public Invest catalogue. Four purchase-type shelves.
 * Fields are taken from the 10 November 2026 stock list, checked against developer and
 * press sources on 12 December 2026, and again on 27 December 2026 (launch dates, prices, handovers, payment plans).
 * Empty cells are omitted. Off-market asking prices are not published.
 */

export type ShelfId = "offplan" | "offplan-resale" | "commercial" | "secondary";

export type CatalogueFact = {
  label: string;
  value: string;
  href?: string;
};

export type CatalogueProject = {
  slug: string;
  name: string;
  shelf: ShelfId;
  product: string;
  facts: CatalogueFact[];
};

export type CatalogueShelf = {
  id: ShelfId;
  name: string;
  href: `/invest/${ShelfId}`;
  kicker: string;
  summary: string;
};

export const catalogueShelves: CatalogueShelf[] = [
  {
    id: "offplan",
    name: "Offplan",
    href: "/invest/offplan",
    kicker: "Sold by the developer",
    summary: "Home launches still sold by the developer. Each project below is one launch.",
  },
  {
    id: "offplan-resale",
    name: "Offplan resale",
    href: "/invest/offplan-resale",
    kicker: "Part-paid homes",
    summary: "Homes already bought in communities that have not handed over. One page per community.",
  },
  {
    id: "commercial",
    name: "Commercial",
    href: "/invest/commercial",
    kicker: "Offices",
    summary: "Office projects, whether the launch is still with the developer or the floors are a resale.",
  },
  {
    id: "secondary",
    name: "Secondary",
    href: "/invest/secondary",
    kicker: "Ready homes",
    summary: "Ready villas in the communities where Morgan is sourcing stock now. Ask for current units and prices.",
  },
];

const dubai = { label: "Emirate", value: "Dubai", href: "/invest/dubai" };
const abuDhabi = { label: "Emirate", value: "Abu Dhabi", href: "/invest/abu-dhabi" };

export const catalogueProjects: CatalogueProject[] = [
  {
    slug: "infinity-ramhan-island",
    name: "Infinity, Ramhan Island",
    shelf: "offplan",
    product: "Beachfront villas",
    facts: [
      { label: "Developer", value: "Eagle Hills" },
      abuDhabi,
      { label: "Location", value: "Ramhan outer island", href: "/areas/ramhan-island" },
      { label: "Product", value: "Beachfront villas with their own pool and beach. Eagle Hills' July 2026 factsheet lists 3–6 bed; the November 2026 stock list also shows 7-bed. Check the floor plan." },
      { label: "Status", value: "Launched" },
      { label: "Price from", value: "AED 13,500,000 (3-bed, launch price)" },
      {
        label: "Available now",
        value:
          "From AED 16.5m on the November 2026 stock list: Spark 5-bed and Vintage 6-bed from 16.5m (to 18m), Glam 4-bed 23m, Bliss 7-bed 25m (to 28m), Sky 7-bed 46m (to 49m). Ask for the current release.",
      },
      { label: "Payment plan", value: "10 / 40 / 50: 10% on booking, 40% during construction, 50% on handover." },
      { label: "Handover", value: "December 2029 (agent estimate)" },
      {
        label: "Road link",
        value:
          "Abu Dhabi announced an AED 872m road project in October 2026 to link Ramhan and Jubail islands to the Sheikh Khalifa bin Zayed highway. Completion is expected in 2027.",
      },
      { label: "Note", value: "Open-sea side of Ramhan." },
    ],
  },
  {
    slug: "the-bristol-ramhan-island",
    name: "The Bristol, Ramhan Island",
    shelf: "offplan",
    product: "Branded residences, 1–4 bed",
    facts: [
      { label: "Developer", value: "Eagle Hills" },
      abuDhabi,
      { label: "Location", value: "Ramhan Island marina", href: "/areas/ramhan-island" },
      { label: "Product", value: "Branded residences with The Bristol hotel, 1–4 bed" },
      { label: "Status", value: "Registering interest" },
      { label: "Scale", value: "125 residences" },
      { label: "Price from", value: "AED 3,100,000 (agent price)" },
      {
        label: "Price range",
        value:
          "1-bed 3.1m (to about 4.6m). 2-bed 4.4m (to about 6.5m). 3-bed 6m (to about 10.9m). 4-bed 14m (to about 19.6m).",
      },
      { label: "Payment plan", value: "Usually quoted as 10 / 40 / 50: 10% plus a 2% fee to book, 40% during construction, 50% on handover. Agents quote different plans, so get it in writing." },
      { label: "Handover", value: "Q4 2028 (agent estimate)" },
      {
        label: "Road link",
        value:
          "Abu Dhabi announced an AED 872m road project in October 2026 to link Ramhan and Jubail islands to the Sheikh Khalifa bin Zayed highway. Completion is expected in 2027.",
      },
      { label: "Note", value: "Direct marina access, hotel services." },
    ],
  },
  {
    slug: "talay-marsa-al-saadiyat",
    name: "Talay, Marsa Al Saadiyat",
    shelf: "offplan",
    product: "Standalone villas, 4–6 bed",
    facts: [
      { label: "Developer", value: "Aldar", href: "/developers/aldar" },
      abuDhabi,
      { label: "Location", value: "Saadiyat Island, Marsa Al Saadiyat", href: "/areas/saadiyat-island" },
      { label: "Product", value: "Standalone villas, 4, 5 and 6 bed. Two collections: Talay and Talay Beach." },
      { label: "Status", value: "Launched. Ask what is still available." },
      { label: "Scale", value: "351 villas. Talay 167. Talay Beach 184." },
      { label: "Price from", value: "AED 13,500,000 (launch price)" },
      {
        label: "Price range",
        value: "From AED 2,498 per sq ft gross. 4-bed 13.5m. 5-bed 15.5m. 6-bed 17.2m.",
      },
      { label: "Payment plan", value: "50 / 50: 5% to book, 45% during construction, 50% on handover." },
      { label: "Handover", value: "Q4 2029 (Talay) and Q4 2030 (Talay Beach), estimates" },
      { label: "Sales opened", value: "23 September 2026" },
      {
        label: "Sales so far",
        value: "Aldar told investors in October 2026 that it had already sold more than AED 4 billion here. Confirm what is left before you plan around it.",
      },
      { label: "Note", value: "The first homes at Marsa Al Saadiyat. A rail station is planned in the masterplan." },
    ],
  },
  {
    slug: "jumeirah-residences",
    name: "Jumeirah Residences",
    shelf: "offplan",
    product: "Branded residences, 1–5 bed",
    facts: [
      { label: "Developer", value: "Emirates Developments, with Jumeirah" },
      abuDhabi,
      { label: "Location", value: "Al Maryah Island, ADGM", href: "/areas/al-maryah" },
      {
        label: "Product",
        value: "Branded residences managed by Jumeirah, 1–5 bed. 1–3 bed listed; 4–5 bed and penthouses on request.",
      },
      { label: "Status", value: "Launched January 2026" },
      { label: "Scale", value: "253 residences. About 186 m tall." },
      { label: "Price from", value: "AED 4,700,000 (1-bed; up to about 5.15m by floor and view)" },
      { label: "Price range", value: "Up to AED 17.2m for a 3-bed. 4–5 bed and penthouses on request." },
      { label: "Payment plan", value: "10 / 40 / 50: 10% on booking, 40% during construction, 50% on handover. Confirm in the SPA." },
      { label: "Handover", value: "2031 (launch announcement)" },
      { label: "Note", value: "Waterfront tower. Architect: Killa Design. Managed by Jumeirah." },
    ],
  },
  {
    slug: "wadeem-gardens",
    name: "Wadeem Gardens",
    shelf: "offplan",
    product: "Villas, 4–6 bed",
    facts: [
      { label: "Developer", value: "Modon", href: "/developers/modon" },
      abuDhabi,
      { label: "Location", value: "Hudayriyat Island", href: "/areas/hudayriyat-island" },
      { label: "Product", value: "Villas, 4, 5 and 6 bed, in a gated community. The villas are not on the waterfront; the promenades are a walk away." },
      { label: "Status", value: "On sale since 30 September 2026" },
      { label: "Price from", value: "AED 8,700,000" },
      { label: "Price range", value: "4-bed 8.7m. 5-bed 10.2m. 6-bed 11.6m." },
      {
        label: "Payment plan",
        value: "25 / 75: 25% before handover and 75% on handover. ADIB offers finance during construction of up to 75% to buyers it approves.",
      },
      { label: "Handover", value: "Q2 2031 (Modon)" },
      { label: "Average size", value: "4-bed 532 sq m. 5-bed 630 sq m. 6-bed 720 sq m. Ask Modon if this is the plot or the built area." },
      {
        label: "Selling before handover",
        value: "Modon allows a resale once at least 20% of the price is paid and its other rules are met.",
      },
    ],
  },
  {
    slug: "lunaya",
    name: "Lunaya",
    shelf: "offplan",
    product: "Villas, townhouses and apartments",
    facts: [
      { label: "Developer", value: "Zaya × FIVE", href: "/developers/zaya" },
      dubai,
      { label: "Location", value: "Jebel Ali Village (Saih Shuaib 1), Dubai" },
      {
        label: "Product",
        value: "Villas and townhouses, plus five Terraces apartment buildings, in a lagoon community.",
      },
      { label: "Status", value: "Launched" },
      { label: "Scale", value: "564 villas and townhouses, plus 5 buildings. 900,000 sq ft of lagoons." },
      { label: "Price from", value: "AED 4,500,000 (4-bed villa, launch price)" },
      {
        label: "Price range",
        value:
          "The developer publishes average prices by home type: Bloom AED 5m, Rise AED 7m, Dune AED 12m and Sol AED 16.5m. Terraces apartment prices on request.",
      },
      { label: "Payment plan", value: "Villas 40 / 60: 40% during construction (10% on SPA), 60% on completion. Terraces plan on request." },
      { label: "Handover", value: "By phase during 2029 (estimate)" },
      { label: "Note", value: "The developer's own page gives no handover date, so ask for the date in the sale contract. Ask for the current release too. Service charges are estimates until the developer confirms them." },
    ],
  },
  {
    slug: "palm-jebel-ali",
    name: "Palm Jebel Ali",
    shelf: "offplan-resale",
    product: "Off-plan resale villas, 5–7 bed",
    facts: [
      { label: "Developer", value: "Nakheel", href: "/developers/nakheel" },
      dubai,
      { label: "Location", value: "Palm Jebel Ali", href: "/areas/palm-jebel-ali" },
      { label: "Resale type", value: "Off-plan resale villas, 5–7 bed, Beach and Coral collections." },
      { label: "Units for sale", value: "125 (November 2026). 86 Beach, 5–6 bed. 39 Coral, 7 bed." },
      { label: "Price range", value: "AED 16.5m – 50m" },
      {
        label: "Per sq ft",
        value: "Median ask AED 2,800 per sq ft (November 2026). Median premium +6% over the original price. 8 of the 109 listings with a known original price were at or below it.",
      },
      { label: "Handover", value: "First villas from late 2026 through 2027. Fronds A–F: Q4 2028." },
      {
        label: "Construction",
        value:
          "In August 2026 Nakheel said 728 villas on Fronds K to P were at the finishing stage. Contracts for 544 villas on Fronds A to F were awarded in April 2026, with completion targeted for Q4 2028. Check which frond a home is on before you compare prices.",
      },
      {
        label: "New from the developer",
        value:
          "Nakheel released 44 more beachfront villas on Frond F in August 2026, so some resale homes compete with new ones. Ask what is still available.",
      },
      { label: "Community scale", value: "16 fronds across 7 islands." },
    ],
  },
  {
    slug: "the-hills-hudayriyat",
    name: "The Hills, Hudayriyat Island",
    shelf: "offplan-resale",
    product: "Off-plan resale Mansions, Heights and Homes",
    facts: [
      { label: "Developer", value: "Modon", href: "/developers/modon" },
      abuDhabi,
      { label: "Location", value: "Hudayriyat Island, Nawayef West and East", href: "/areas/hudayriyat-island" },
      { label: "Resale type", value: "Off-plan resale Mansions, Heights and Homes." },
      { label: "Units for sale", value: "51 (November 2026)" },
      { label: "Price range", value: "AED 9.1m – 100m. Homes 9.1–15m. Heights 23–59.5m. Mansions 50–100m." },
      { label: "Per sq ft", value: "Median resale ask AED 2,364 per sq ft (November 2026)." },
      { label: "Original payment plan", value: "40 / 60 at launch. Nawayef East launched from AED 6.6m." },
      { label: "Handover", value: "East: December 2028. West: ask, no Modon date published." },
      {
        label: "Community scale",
        value:
          "In December 2025 Modon awarded the main building contract for 735 villas across Nawayef East and West, with 3 to 8 bedrooms.",
      },
    ],
  },
  {
    slug: "al-naseem-hudayriyat",
    name: "Al Naseem, Hudayriyat Island",
    shelf: "offplan-resale",
    product: "Off-plan resale villas, 4–6 bed",
    facts: [
      { label: "Developer", value: "Modon", href: "/developers/modon" },
      abuDhabi,
      { label: "Location", value: "Hudayriyat Island", href: "/areas/hudayriyat-island" },
      { label: "Resale type", value: "Off-plan resale villas, 4–6 bed, two façade styles." },
      { label: "Units for sale", value: "25 (November 2026)" },
      { label: "Price range", value: "AED 7.8m – 11.6m. 4-bed 7.8–9m. 5-bed 9.35–10.5m. 6-bed 10.3–11.6m." },
      { label: "Per sq ft", value: "Asks about AED 1,258–1,377 per sq ft on Modon saleable area. Premiums 0–10% over the original." },
      { label: "Original payment plan", value: "40 / 60 at launch" },
      { label: "Handover", value: "Q4 2027 for the first phase (Modon)" },
      { label: "Community scale", value: "Villas of about 490–620 sq m at launch, at the foot of Nawayef East. Another Modon page gives Q4 2026 for handover, so check the date in the contract." },
    ],
  },
  {
    slug: "ramhan-island",
    name: "Ramhan Island",
    shelf: "offplan-resale",
    product: "Off-plan resale villas, 6–7 bed",
    facts: [
      { label: "Developer", value: "Eagle Hills" },
      abuDhabi,
      { label: "Location", value: "Ramhan Island", href: "/areas/ramhan-island" },
      { label: "Resale type", value: "Off-plan resale villas, 6–7 bed. Vintage and Sky designs." },
      { label: "Units for sale", value: "7 (November 2026)" },
      { label: "Price range", value: "AED 18m – 37m, plus 1 price on application." },
      { label: "Per sq ft", value: "Median ask AED 4,710 per sq ft (November 2026). Median premium +81% over the original price. None of the 5 listings with a known original price were at or below it." },
      { label: "Original payment plan", value: "10 / 40 / 50, as quoted by agents" },
      { label: "Handover", value: "In phases from 2027 (agent estimate)" },
      { label: "Community scale", value: "400-hectare island chain. ACC is building about 500 villas." },
      {
        label: "Road link",
        value:
          "Abu Dhabi announced an AED 872m road project in October 2026 to link Ramhan and Jubail islands to the Sheikh Khalifa bin Zayed highway. Completion is expected in 2027.",
      },
    ],
  },
  {
    slug: "rockefeller-business-tower",
    name: "Christian A. Rockefeller Business Tower",
    shelf: "commercial",
    product: "Grade A offices",
    facts: [
      { label: "Developer", value: "LMD" },
      dubai,
      { label: "Location", value: "Sheikh Zayed Road" },
      { label: "Product", value: "Grade A offices" },
      { label: "Status", value: "Launched October 2026" },
      { label: "Scale", value: "332 offices, 1,077 sq ft to full floors. 87 floors." },
      { label: "Price", value: "Prices by invitation. Not published." },
      { label: "Payment plan", value: "50 / 50 (from a sales partner, not published by the developer)" },
      { label: "Handover", value: "Q2 2031 (developer estimate)" },
      {
        label: "Note",
        value: "Reports give the height as 372 m or 400 m. Offices on levels 15–86, five amenity levels, level 87 observatory and infinity pool. Ask for the DLD registration and escrow details before booking.",
      },
    ],
  },
  {
    slug: "berkeley-tower",
    name: "Berkeley Tower",
    shelf: "commercial",
    product: "Grade A offices",
    facts: [
      { label: "Developer", value: "Ellington Properties, with Al Hamra", href: "/developers/ellington" },
      dubai,
      { label: "Location", value: "Business Bay, on the metro", href: "/areas/business-bay" },
      { label: "Product", value: "Grade A offices" },
      { label: "Status", value: "Announced 20 October 2026" },
      { label: "Scale", value: "60+ floors. 109 offices. Gross development value AED 2.8 billion." },
      { label: "Price from", value: "AED 5,400,000 (November 2026 list)" },
      { label: "Price range", value: "AED 4,500–4,800+ per sq ft (indicative)." },
      { label: "Payment plan", value: "70 / 30: 20% on booking, 50% during construction, 30% on completion." },
      { label: "Handover", value: "Not published by the developer" },
      { label: "Note", value: "Property portals show Q4 2031 for handover; get the date in the sale contract. Five amenity floors, robotic parking, double-deck lifts." },
    ],
  },
  {
    slug: "ahs-twin-towers",
    name: "AHS Twin Towers",
    shelf: "commercial",
    product: "Grade A offices",
    facts: [
      { label: "Developer", value: "AHS Properties" },
      dubai,
      { label: "Location", value: "Sheikh Zayed Road (former Shangri-La)" },
      { label: "Product", value: "Grade A offices" },
      { label: "Status", value: "Announced 27 October 2026" },
      { label: "Scale", value: "G+50. A USD 1.3 billion project." },
      { label: "Price from", value: "AED 5,700,000 (November 2026 list)" },
      { label: "Price range", value: "AED 3,850–5,000 per sq ft." },
      { label: "Payment plan", value: "50 / 50, 5% to reserve" },
      { label: "Handover", value: "2028 target, as reported in the press" },
      {
        label: "Note",
        value: "Shangri-La bought in June 2026 for AED 1.1 billion. Gensler conversion. AHS's second office tower on the road.",
      },
    ],
  },
  {
    slug: "ahs-tower-high-floors",
    name: "AHS Tower, high floors",
    shelf: "commercial",
    product: "Whole office floors",
    facts: [
      { label: "Developer", value: "AHS Properties" },
      dubai,
      { label: "Location", value: "Sheikh Zayed Road" },
      { label: "Product", value: "Full office floors near the top of the tower." },
      { label: "Status", value: "Resale. Sold out by the developer." },
      { label: "Scale", value: "Several whole floors. 69-floor tower." },
      { label: "Price", value: "AED 32.5 million per floor, about 6,500 sq ft of title, about AED 5,000 per sq ft." },
      { label: "Payment plan", value: "50% already paid to AHS. The buyer takes over the balance." },
      { label: "Handover", value: "Early 2027, as reported in January 2026" },
      { label: "Note", value: "Ask AHS for the current handover date before you agree a transfer. 69-storey tower by Killa Design (Shaun Killa). Sold out by AHS in February 2026." },
    ],
  },
  {
    slug: "dubai-hills",
    name: "Dubai Hills",
    shelf: "secondary",
    product: "Ready villas",
    facts: [
      dubai,
      { label: "Developer", value: "Emaar", href: "/developers/emaar" },
      { label: "Location", value: "Dubai Hills Estate, Dubai" },
      { label: "Stage", value: "Ready" },
      { label: "Product", value: "Villas" },
      { label: "Price", value: "On request: ask for current units and prices." },
      { label: "Homes on the list", value: "16" },
    ],
  },
  {
    slug: "jumeirah-golf-estates",
    name: "Jumeirah Golf Estates",
    shelf: "secondary",
    product: "Ready villas",
    facts: [
      dubai,
      { label: "Developer", value: "wasl" },
      { label: "Location", value: "Jumeirah Golf Estates", href: "/areas/jumeirah-golf-estates" },
      { label: "Stage", value: "Ready" },
      { label: "Product", value: "Villas" },
      { label: "Price", value: "On request: ask for current units and prices." },
      { label: "Homes on the list", value: "16" },
    ],
  },
  {
    slug: "saadiyat-island",
    name: "Saadiyat Island",
    shelf: "secondary",
    product: "Ready villas",
    facts: [
      abuDhabi,
      { label: "Developer", value: "Aldar (main master developer)", href: "/developers/aldar" },
      { label: "Location", value: "Saadiyat Island", href: "/areas/saadiyat-island" },
      { label: "Stage", value: "Ready" },
      { label: "Product", value: "Villas" },
      { label: "Price", value: "On request: ask for current units and prices." },
      { label: "Homes on the list", value: "11" },
    ],
  },
  {
    slug: "al-barari",
    name: "Al Barari",
    shelf: "secondary",
    product: "Ready villas",
    facts: [
      dubai,
      { label: "Developer", value: "Al Barari Development" },
      { label: "Location", value: "Al Barari, Dubai" },
      { label: "Stage", value: "Ready" },
      { label: "Product", value: "Villas" },
      { label: "Price", value: "On request: ask for current units and prices." },
      { label: "Homes on the list", value: "7" },
    ],
  },
  {
    slug: "emirates-hills",
    name: "Emirates Hills",
    shelf: "secondary",
    product: "Ready villas",
    facts: [
      dubai,
      { label: "Developer", value: "Emaar", href: "/developers/emaar" },
      { label: "Location", value: "Emirates Hills", href: "/areas/emirates-hills" },
      { label: "Stage", value: "Ready" },
      { label: "Product", value: "Villas" },
      { label: "Price", value: "On request: ask for current units and prices." },
      { label: "Homes on the list", value: "5" },
    ],
  },
  {
    slug: "al-wasl",
    name: "Al Wasl",
    shelf: "secondary",
    product: "Ready villas",
    facts: [
      dubai,
      { label: "Developer", value: "Various (no single master developer)" },
      { label: "Location", value: "Al Wasl, Dubai" },
      { label: "Stage", value: "Ready" },
      { label: "Product", value: "Villas" },
      { label: "Price", value: "On request: ask for current units and prices." },
      { label: "Homes on the list", value: "3" },
    ],
  },
  {
    slug: "palm-jumeirah",
    name: "Palm Jumeirah",
    shelf: "secondary",
    product: "Ready villas",
    facts: [
      dubai,
      { label: "Developer", value: "Nakheel", href: "/developers/nakheel" },
      { label: "Location", value: "Palm Jumeirah", href: "/areas/palm-jumeirah" },
      { label: "Stage", value: "Ready" },
      { label: "Product", value: "Villas" },
      { label: "Price", value: "On request: ask for current units and prices." },
      { label: "Homes on the list", value: "3" },
    ],
  },
  {
    slug: "umm-al-sheif",
    name: "Umm Al Sheif",
    shelf: "secondary",
    product: "Ready villas",
    facts: [
      dubai,
      { label: "Developer", value: "Various (no single master developer)" },
      { label: "Location", value: "Umm Al Sheif, Dubai" },
      { label: "Stage", value: "Ready" },
      { label: "Product", value: "Villas" },
      { label: "Price", value: "On request: ask for current units and prices." },
      { label: "Homes on the list", value: "3" },
    ],
  },
];

export function getShelf(id: ShelfId) {
  const shelf = catalogueShelves.find((item) => item.id === id);
  if (!shelf) throw new Error(`Unknown shelf ${id}`);
  return shelf;
}

export function getShelfProjects(id: ShelfId) {
  return catalogueProjects.filter((project) => project.shelf === id);
}

export function getCatalogueProject(shelf: ShelfId, slug: string) {
  return catalogueProjects.find((project) => project.shelf === shelf && project.slug === slug);
}

export function projectPath(project: CatalogueProject) {
  return `/invest/${project.shelf}/${project.slug}` as const;
}

export type ProjectMedia = {
  image: string;
  gallery: string[];
  credit: string;
};

/** Official developer images. Launches come from the 10 November 2026 project pack. Rockefeller and the secondary communities come from each developer's own site. */
export const projectMedia: Record<string, ProjectMedia> = {
  "infinity-ramhan-island": {
    image: "/images/catalogue/infinity-ramhan-island/hero.jpg",
    gallery: ["/images/catalogue/infinity-ramhan-island/02.jpg"],
    credit: "Render: Eagle Hills, Ramhan Island.",
  },
  "the-bristol-ramhan-island": {
    image: "/images/catalogue/the-bristol-ramhan-island/hero.webp",
    gallery: ["/images/catalogue/the-bristol-ramhan-island/02.webp"],
    credit: "Render: Eagle Hills, The Bristol at Ramhan Island.",
  },
  "ramhan-island": {
    image: "/images/catalogue/ramhan-island/hero.webp",
    gallery: ["/images/catalogue/ramhan-island/02.webp"],
    credit: "Render: Eagle Hills, Ramhan Island.",
  },
  "talay-marsa-al-saadiyat": {
    image: "/images/catalogue/talay-marsa-al-saadiyat/hero.webp",
    gallery: [
      "/images/catalogue/talay-marsa-al-saadiyat/02.webp",
      "/images/catalogue/talay-marsa-al-saadiyat/03.webp",
    ],
    credit: "Render: Aldar, Talay at Marsa Al Saadiyat.",
  },
  lunaya: {
    image: "/images/catalogue/lunaya/hero.webp",
    gallery: ["/images/catalogue/lunaya/02.avif", "/images/catalogue/lunaya/03.webp"],
    credit: "Render: Lunaya.",
  },
  "jumeirah-residences": {
    image: "/images/catalogue/jumeirah-residences/hero.jpg",
    gallery: ["/images/catalogue/jumeirah-residences/02.jpg", "/images/catalogue/jumeirah-residences/03.jpg"],
    credit: "Render: Emirates Developments, Jumeirah Residences.",
  },
  "wadeem-gardens": {
    image: "/images/catalogue/wadeem-gardens/hero.jpg",
    gallery: ["/images/catalogue/wadeem-gardens/02.jpg", "/images/catalogue/wadeem-gardens/03.jpg"],
    credit: "Render: Modon, Wadeem Gardens.",
  },
  "palm-jebel-ali": {
    image: "/images/catalogue/palm-jebel-ali/hero.jpg",
    gallery: ["/images/catalogue/palm-jebel-ali/02.jpg", "/images/catalogue/palm-jebel-ali/03.jpg"],
    credit: "Render: Nakheel, Palm Jebel Ali.",
  },
  "the-hills-hudayriyat": {
    image: "/images/catalogue/the-hills-hudayriyat/hero.png",
    gallery: ["/images/catalogue/the-hills-hudayriyat/02.png"],
    credit: "Render: Modon, Nawayef on Hudayriyat Island.",
  },
  "al-naseem-hudayriyat": {
    image: "/images/catalogue/al-naseem-hudayriyat/hero.png",
    gallery: ["/images/catalogue/al-naseem-hudayriyat/02.png"],
    credit: "Render: Modon, Al Naseem.",
  },
  "berkeley-tower": {
    image: "/images/catalogue/berkeley-tower/hero.jpg",
    gallery: ["/images/catalogue/berkeley-tower/02.jpg", "/images/catalogue/berkeley-tower/03.jpg"],
    credit: "Render: Ellington Properties, Berkeley Tower.",
  },
  "ahs-tower-high-floors": {
    image: "/images/catalogue/ahs-tower-high-floors/hero.webp",
    gallery: [],
    credit: "Render: AHS Properties.",
  },
  "ahs-twin-towers": {
    image: "/images/catalogue/ahs-twin-towers/hero.webp",
    gallery: [],
    credit: "Render: AHS Properties. This is the only image published for the twin towers.",
  },
  "rockefeller-business-tower": {
    image: "/images/catalogue/rockefeller-business-tower/hero.webp",
    gallery: ["/images/catalogue/rockefeller-business-tower/02.webp"],
    credit: "Render: LMD, Christian A. Rockefeller Business Tower.",
  },
  "dubai-hills": {
    image: "/images/catalogue/dubai-hills/hero.jpg",
    gallery: [],
    credit: "Photograph: Emaar, Dubai Hills Estate.",
  },
  "jumeirah-golf-estates": {
    image: "/images/catalogue/jumeirah-golf-estates/hero.webp",
    gallery: [],
    credit: "Photograph: Wasl, Jumeirah Golf Estates.",
  },
  "saadiyat-island": {
    image: "/images/catalogue/saadiyat-island/hero.webp",
    gallery: [],
    credit: "Render: Aldar, Saadiyat Reserve on Saadiyat Island.",
  },
  "al-barari": {
    image: "/images/catalogue/al-barari/hero.jpg",
    gallery: ["/images/catalogue/al-barari/02.jpg"],
    credit: "Photograph: Al Barari.",
  },
  "emirates-hills": {
    image: "/images/catalogue/emirates-hills/hero.jpg",
    gallery: [],
    credit: "Photograph: Emaar, Emirates Living.",
  },
  "palm-jumeirah": {
    image: "/images/catalogue/palm-jumeirah/hero.jpg",
    gallery: ["/images/catalogue/palm-jumeirah/02.jpg"],
    credit: "Photograph: Nakheel, Palm Jumeirah.",
  },
};
