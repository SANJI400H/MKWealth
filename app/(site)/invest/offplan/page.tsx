import type { Metadata } from "next";
import { ShelfListing } from "@/components/invest/CatalogueViews";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Off-Plan Property in Dubai & Abu Dhabi | Morgan Kaiser",
  description: "Off-plan launches in Dubai and Abu Dhabi still sold by the developer, with the starting price, payment plan and handover for each project.",
  path: "/invest/offplan",
});

export default function OffplanPage() {
  return <ShelfListing shelfId="offplan" />;
}
