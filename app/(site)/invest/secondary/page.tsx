import type { Metadata } from "next";
import { ShelfListing } from "@/components/invest/CatalogueViews";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Ready Villas & Secondary Homes in the UAE | Morgan Kaiser",
  description: "Ready villas in the UAE communities where secondary stock is being worked: Dubai Hills, Palm Jumeirah, Emirates Hills, Saadiyat and more.",
  path: "/invest/secondary",
});

export default function SecondaryPage() {
  return <ShelfListing shelfId="secondary" />;
}
