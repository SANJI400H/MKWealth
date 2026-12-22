import type { Metadata } from "next";
import { Suspense } from "react";
import { Montserrat } from "next/font/google";
import "./globals.css";
import JsonLd from "@/components/seo/JsonLd";
import MetaPixel from "@/components/ui/MetaPixel";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import GoogleTagManager, {
  GoogleTagManagerNoscript,
} from "@/components/analytics/GoogleTagManager";
import Clarity from "@/components/analytics/Clarity";
import AnalyticsProvider from "@/components/analytics/AnalyticsProvider";
import AttributionCapture from "@/components/analytics/AttributionCapture";
import ConsentBanner from "@/components/consent/ConsentBanner";
import { personSchema, realEstateAgentSchema, websiteSchema } from "@/lib/schema";
import { siteConfig } from "@/lib/site-config";
import { consentModeDefaultScript } from "@/lib/consent";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: `${siteConfig.name} | ${siteConfig.role}`,
  description:
    "Morgan Kaiser. UAE Property Portfolio Strategist. Vision first, strategy second, property third. Numbers-led UAE property guidance for international investors.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/images/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/images/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <head>
        <script
          id="consent-mode-default"
          dangerouslySetInnerHTML={{ __html: consentModeDefaultScript() }}
        />
      </head>
      <body className="font-body bg-paper text-ink antialiased">
        <GoogleTagManagerNoscript />
        <JsonLd data={websiteSchema()} />
        <JsonLd data={personSchema()} />
        <JsonLd data={realEstateAgentSchema()} />
        <GoogleTagManager />
        <GoogleAnalytics />
        <MetaPixel />
        <Clarity />
        <Suspense fallback={null}>
          <AnalyticsProvider />
        </Suspense>
        <AttributionCapture />
        <ConsentBanner />
        {children}
      </body>
    </html>
  );
}
