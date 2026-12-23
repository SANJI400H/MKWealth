import type { FaqItem } from "@/lib/schema";
import type { ShelfId } from "./invest-catalogue";

/** Search heading, plain-language introduction and common questions for each purchase type. */
export const shelfGuides: Record<ShelfId, { heading: string; intro: string[]; faqs: FaqItem[]; guides: string[] }> = {
  offplan: {
    heading: "Off-Plan Property in Dubai and Abu Dhabi",
    intro: [
      "Off-plan means buying a home from the developer before it is finished. You pay in stages, usually a booking deposit, then instalments during construction, then a balance at handover.",
      "The staged payments are the attraction. The trade is time: there is no rent until handover, and the home can be delivered late. Check the payment schedule against your own cash before you look at the brochure.",
    ],
    faqs: [
      {
        question: "What does off-plan property mean in Dubai?",
        answer:
          "It is a home sold by the developer before construction is complete. In Dubai, developers who sell off-plan must open an escrow account for the project, and buyers' payments go into that account.",
      },
      {
        question: "Can foreigners buy off-plan property in Dubai and Abu Dhabi?",
        answer:
          "Yes, in the areas designated for foreign ownership. You do not need to live in the UAE. Confirm that the exact project is inside a designated area.",
      },
      {
        question: "Can I get a mortgage on an off-plan property?",
        answer:
          "Sometimes. The UAE Central Bank caps loans on off-plan homes at 50% of the value, and a bank may lend less or only on certain projects. Many buyers use the developer's payment plan during construction instead.",
      },
      {
        question: "Can I sell an off-plan property before handover?",
        answer:
          "It depends on the contract. Many developers want a set share of the price paid first, and some give no consent until handover. Read the resale clause before you reserve.",
      },
    ],
    guides: ["how-dubai-off-plan-payment-plans-work", "is-dubai-property-a-good-investment", "dubai-golden-visa-property-requirements"],
  },
  "offplan-resale": {
    heading: "Off-Plan Resale Property in the UAE",
    intro: [
      "An off-plan resale is a home someone has already bought from the developer and now wants to sell before it is finished. You take over their contract and the payments that are left.",
      "You can sometimes reach a sold-out phase or an earlier price this way. You also need more cash at the start, because the seller usually wants back what they have already paid.",
    ],
    faqs: [
      {
        question: "How does an off-plan resale work?",
        answer:
          "You agree a price with the current buyer, the developer gives its consent, and the contract moves into your name. You then pay the remaining instalments to the developer.",
      },
      {
        question: "What should I check before buying an off-plan resale?",
        answer:
          "Check how much has been paid, what is still due and when, whether the developer will approve the transfer, all transfer fees, and the latest construction progress.",
      },
      {
        question: "Is off-plan resale cheaper than buying from the developer?",
        answer:
          "Not always. Compare the full cost, including any premium to the seller and the fees, with the developer's current price for a similar home.",
      },
    ],
    guides: ["how-dubai-off-plan-payment-plans-work", "why-investors-expand-into-abu-dhabi", "is-dubai-property-a-good-investment"],
  },
  commercial: {
    heading: "Commercial Property Investment in Dubai",
    intro: [
      "Commercial property here means offices. The projects below are new office towers sold by the developer, or whole floors offered as a resale.",
      "An office is judged on its tenant, the lease length, the fit-out and the parking, not only on the address. Empty periods can last longer than with a home, so plan for one.",
    ],
    faqs: [
      {
        question: "Can foreigners buy commercial property in Dubai?",
        answer:
          "Yes, in areas designated for foreign ownership. Confirm the title and the permitted use of the exact unit before you commit.",
      },
      {
        question: "What makes a good office investment?",
        answer:
          "A strong tenant or clear tenant demand, a building businesses already want, enough parking, a sensible service charge, and a floor size that can be let again.",
      },
    ],
    guides: ["gross-vs-net-yield-dubai-property", "is-dubai-property-a-good-investment"],
  },
  secondary: {
    heading: "Ready Villas for Sale in Dubai and Abu Dhabi",
    intro: [
      "A ready home is finished, so you can see it, live in it or let it straight away. There are usually recent sales nearby to compare the price against.",
      "You pay most of the money at the start. With a mortgage, a non-resident buyer should plan for a deposit of about 40% plus purchase costs.",
    ],
    faqs: [
      {
        question: "What are the costs of buying a ready home in Dubai?",
        answer:
          "Plan for the 4% transfer fee, an agency fee that is typically 2% plus VAT, a trustee fee of AED 4,000 plus VAT for homes from AED 500,000, and AED 250 for the title deed. A mortgage adds its own fees.",
      },
      {
        question: "Is it better to buy ready or off-plan in Dubai?",
        answer:
          "Ready suits buyers who want income or a home now and can pay more at the start. Off-plan suits buyers who can wait and prefer staged payments. The goal decides.",
      },
      {
        question: "Can a non-resident get a mortgage on a ready home?",
        answer:
          "Yes, from some banks. HSBC UAE, for example, lends non-residents up to 60% of the property's value, with account conditions.",
      },
    ],
    guides: ["how-to-buy-property-in-dubai-from-the-uk", "dubai-mortgage-for-non-residents", "dubai-rental-yields-by-area"],
  },
};
