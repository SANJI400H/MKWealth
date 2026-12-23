import SiteNav from "@/components/sections/SiteNav";
import SiteFooter from "@/components/sections/SiteFooter";
import SubpageEnter from "@/components/motion/SubpageEnter";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav />
      <SubpageEnter>{children}</SubpageEnter>
      <SiteFooter />
    </>
  );
}
