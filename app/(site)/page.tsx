import type { Metadata } from "next";
import CinemaController from "@/components/motion/CinemaController";
import Hero from "@/components/sections/Hero";
import Bio from "@/components/sections/Bio";
import Services from "@/components/sections/Services";
import VisionPhilosophy from "@/components/sections/VisionPhilosophy";
import Invest from "@/components/sections/Invest";
import HowMorganWorks from "@/components/sections/HowMorganWorks";
import VideoGuidesPreview from "@/components/sections/VideoGuidesPreview";
import Contact from "@/components/sections/Contact";
import { pageMetadata } from "@/lib/metadata";

/** Refresh homepage data about hourly. */
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
 title: "Dubai & UAE Property Investment Strategist | Morgan Kaiser",
 description:
 "Property investment in Dubai, Abu Dhabi and Ras Al Khaimah for international buyers. Real costs, net yields and a clear plan. Free 30-minute session.",
 path: "/",
});

/** Cinema film (1, 3) → Philosophy → Approach (snap) → free browse */
export default async function HomePage() {
 return (
 <main>
 <CinemaController>
 <Hero />
 <Bio />
 <Services />
 <VisionPhilosophy />
 </CinemaController>
 <div className="relative bg-paper">
 {/* How the work runs and the free guide come before the property lists:
     strategy first, property third. */}
 <HowMorganWorks />
 <VideoGuidesPreview />
 <Invest />
 <Contact />
 </div>
 </main>
 );
}
