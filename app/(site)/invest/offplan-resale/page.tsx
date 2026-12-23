import type { Metadata } from "next";
import { ShelfListing } from "@/components/invest/CatalogueViews";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Off-Plan Resale Property in the UAE | Morgan Kaiser",
  description: "Buy an off-plan home from its first buyer before handover: Palm Jebel Ali, The Hills, Al Naseem and Ramhan Island. How resale works and what to check.",
  path: "/invest/offplan-resale",
});

export default function OffplanResalePage() {
  return <ShelfListing shelfId="offplan-resale" />;
}
