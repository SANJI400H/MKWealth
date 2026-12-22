import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = pageMetadata({
 title: "Privacy Policy | Morgan Kaiser",
 description: "How Morgan Kaiser handles personal information submitted through this website.",
 path: "/privacy",
});

export default function PrivacyPage() {
 return (
 <>
 <main className="page-shell">
 <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Privacy", path: "/privacy" }]} />
 <h1 className="mt-6 font-display text-4xl font-bold text-ink">Privacy Policy</h1>
 <div className="mt-8 space-y-4 text-ink-muted">
 <p>
 {siteConfig.name} (&quot;we&quot;) collects personal information you submit through forms (such as name,
 email, phone, and investment details) to respond to enquiries and provide requested services.
 </p>
 <p>
 When you book a session, your name, email and chosen time are handled by our scheduling provider (Calendly or
 Google Calendar) so it can confirm the booking and send your meeting link.
 </p>
 <p>
 We may use email and messaging providers to notify us of leads. With your cookie preferences, analytics
 tools (such as Google Analytics / Tag Manager, Microsoft Clarity) and marketing tools (such as Meta Pixel
 and Conversions API) may collect usage data. We do not sell your personal information.
 </p>
 <p>
 First-party cookies may identify a returning browser so we can join your enquiry to earlier site activity
 (visitor id and attribution). You can change non-essential cookie choices via Cookie settings in the footer.
 </p>
 <p>
 Contact: use the WhatsApp channel on this site, or the public email listed once published, to request
 access, correction, or deletion where applicable under relevant law (including UAE PDPL and, where they
 apply, UK/EU GDPR). A fuller policy and cookie notice are in progress — counsel sign-off is required before
 launch wording is treated as final.
 </p>
 {/* Counsel still needs to approve the UAE privacy wording. See docs/OWNER-INPUTS.md */}
 </div>
 </main>
 </>
 );
}
