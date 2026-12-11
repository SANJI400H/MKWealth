/** Two quick taps, then contact details, before the Investor Guide unlocks. */

export type GuideQualifyOption = {
  id: string;
  label: string;
};

export type GuideQualifyStep = {
  id: string;
  title: string;
  field: "budgetRange" | "timeline" | "contact";
  options?: GuideQualifyOption[];
};

export const guideQualifySteps: GuideQualifyStep[] = [
  {
    id: "budget",
    title: "Roughly how much are you looking to invest?",
    field: "budgetRange",
    options: [
      { id: "under-1m", label: "Under AED 1M" },
      { id: "1-2m", label: "AED 1M–2M" },
      { id: "2-5m", label: "AED 2M–5M" },
      { id: "5m-plus", label: "AED 5M+" },
      { id: "undisclosed", label: "Rather not say" },
    ],
  },
  {
    id: "timeline",
    title: "When are you thinking of buying?",
    field: "timeline",
    options: [
      { id: "0-3m", label: "Within 3 months" },
      { id: "3-12m", label: "In 3–12 months" },
      { id: "research", label: "Just researching" },
    ],
  },
  {
    id: "contact",
    title: "Where should we send your access?",
    field: "contact",
  },
];
