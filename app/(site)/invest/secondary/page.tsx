import type { Metadata } from "next";
import { ShelfListing } from "@/components/invest/CatalogueViews";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Ready Villas in Dubai & Abu Dhabi | Morgan Kaiser",
  description: "Ready villas in Dubai Hills, Palm Jumeirah, Emirates Hills, Saadiyat and more. Buying costs, deposit and mortgage facts for international buyers.",
  path: "/invest/secondary",
});

export default function SecondaryPage() {
  return <ShelfListing shelfId="secondary" />;
}
