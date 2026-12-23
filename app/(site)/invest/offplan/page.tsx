import type { Metadata } from "next";
import { ShelfListing } from "@/components/invest/CatalogueViews";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Off-Plan Property in Dubai & Abu Dhabi | Morgan Kaiser",
  description: "Off-plan property in Dubai and Abu Dhabi: launches with starting prices, payment plans and handover dates, plus how off-plan buying works for foreigners.",
  path: "/invest/offplan",
});

export default function OffplanPage() {
  return <ShelfListing shelfId="offplan" />;
}
