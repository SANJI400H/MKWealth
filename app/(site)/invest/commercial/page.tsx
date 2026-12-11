import type { Metadata } from "next";
import { ShelfListing } from "@/components/invest/CatalogueViews";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Commercial Office Investment in Dubai | Morgan Kaiser",
  description: "Grade A office launches and resales in Dubai, including Business Bay towers and the AHS Tower floor resale, with prices and payment plans.",
  path: "/invest/commercial",
});

export default function CommercialPage() {
  return <ShelfListing shelfId="commercial" />;
}
