import type { Metadata } from "next";
import { ShelfListing } from "@/components/invest/CatalogueViews";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Commercial Property Investment in Dubai | Morgan Kaiser",
  description: "Dubai offices for investors: new towers in Business Bay and on Sheikh Zayed Road, plus a floor resale. Prices, payment plans and what to check first.",
  path: "/invest/commercial",
});

export default function CommercialPage() {
  return <ShelfListing shelfId="commercial" />;
}
