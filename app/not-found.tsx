import type { Metadata } from "next";
import NotFoundContent from "@/components/sections/NotFoundContent";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found | Morgan Kaiser" };

/** For addresses that match no route. These sit outside the site layout, so add it here. */
export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFoundContent />
    </SiteLayout>
  );
}
