import type { Metadata } from "next";
import { InvestCatalogueHub } from "@/components/invest/CatalogueViews";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "UAE Property Investment Opportunities | Morgan Kaiser",
  description:
    "Off-plan, resale, commercial and ready property in Dubai and Abu Dhabi for international investors, with prices, payment plans and handover dates.",
  path: "/invest",
});

export default function InvestHubPage() {
  return (
    <main>
      <InvestCatalogueHub />
    </main>
  );
}
