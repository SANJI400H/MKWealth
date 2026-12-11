import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

const PRIVATE_PATHS = ["/guide", "/desk", "/portal", "/api/"];

/**
 * Search engines and AI assistants are welcome on every public page. The AI
 * crawlers are listed by name so the intent is explicit: a robots.txt group
 * for a named bot replaces the "*" group for that bot.
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
  "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: PRIVATE_PATHS },
    ],
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
    host: siteConfig.siteUrl,
  };
}
