import type { Metadata } from "next";
import NotFoundContent from "@/components/sections/NotFoundContent";

export const metadata: Metadata = { title: "Page not found | Morgan Kaiser" };

/** For missing items inside the site, such as an unknown project. The site layout adds the menu. */
export default function SiteNotFound() {
  return <NotFoundContent />;
}
