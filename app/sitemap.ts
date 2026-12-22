import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { getPublishedAreas } from "@/content/areas";
import { getPublishedDevelopers } from "@/content/developers";
import { getPublishedInsights } from "@/content/insights";
import { catalogueProjects, projectPath } from "@/content/invest-catalogue";

/** Soft launch sitemap: Tier 1 + Tier 2 only. Intelligence hubs re-added when content earns them. */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/about",
    "/about-huspy",
    "/work-with-morgan",
    "/strategy-session",
    "/invest",
    "/invest/offplan",
    "/invest/offplan-resale",
    "/invest/commercial",
    "/invest/secondary",
    "/invest/dubai",
    "/invest/abu-dhabi",
    "/invest/rak",
    "/areas",
    "/developers",
    "/tools",
    "/analyse",
    "/calculators",
    "/calculators/mortgage-estimate",
    "/calculators/payment-plan",
    "/calculators/true-yield",
    "/calculators/purchase-cost",
    "/insights",
    "/market-report",
    "/video-guides",
    "/true-cost",
    "/privacy",
    "/terms",
    "/disclaimer",
  ];

  const areaRoutes = getPublishedAreas().map((a) => `/areas/${a.slug}`);
  const developerRoutes = getPublishedDevelopers().map((d) => `/developers/${d.slug}`);
  const insightRoutes = getPublishedInsights().map((a) => `/insights/${a.slug}`);
  const projectRoutes = catalogueProjects.map((project) => projectPath(project));

  return [...staticRoutes, ...insightRoutes, ...projectRoutes, ...areaRoutes, ...developerRoutes].map((path) => ({
    url: `${siteConfig.siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority:
      path === ""
        ? 1
        : path.startsWith("/invest") || path.startsWith("/areas") || path.startsWith("/developers")
          ? 0.85
          : 0.7,
  }));
}
