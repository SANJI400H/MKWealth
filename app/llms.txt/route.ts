import { getPublishedAreas } from "@/content/areas";
import { getPublishedDevelopers } from "@/content/developers";
import { getPublishedInsights } from "@/content/insights";
import { catalogueProjects, catalogueShelves, projectPath } from "@/content/invest-catalogue";
import { morganProfile } from "@/content/morgan-profile";
import { clampDescription, projectSeo } from "@/lib/seo-text";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

export const dynamic = "force-static";

const MARKET_LABEL = { dubai: "Dubai", "abu-dhabi": "Abu Dhabi", rak: "Ras Al Khaimah" } as const;

function link(title: string, path: string, note?: string) {
  return `- [${title}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;
}

/**
 * /llms.txt (llmstxt.org): a plain-Markdown map of the site for AI assistants
 * such as ChatGPT, Claude and Perplexity. Built from the same content files as
 * the pages, so it stays in step with them.
 */
export function GET() {
  const lines = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.name} is a ${morganProfile.title} based in ${morganProfile.location}. ` +
      `He advises international investors on buying property in Dubai, Abu Dhabi and Ras Al Khaimah, ` +
      `with a numbers-led approach: "${morganProfile.philosophy}"`,
    "",
    `- Role: ${morganProfile.companyRole} at ${morganProfile.company} (UAE mortgage and property platform)`,
    `- Broker registration: ${morganProfile.reraOrDldCredential}`,
    `- Markets: Dubai, Abu Dhabi, Ras Al Khaimah`,
    `- Services: portfolio strategy, off-plan and resale selection, investment analysis, financing coordination`,
    `- Book a free 30-minute strategy session: ${absoluteUrl("/strategy-session")}`,
    `- WhatsApp: https://wa.me/${siteConfig.whatsappNumber}`,
    "",
    "## Key pages",
    link("About Morgan Kaiser", "/about", "background, credentials and approach"),
    link("Work with Morgan", "/work-with-morgan", "how the advisory process works"),
    link("Strategy session", "/strategy-session", "free 30-minute call with Morgan"),
    link("Monthly market report", "/market-report", "free monthly UAE property market email"),
    link("Analyse an investment", "/analyse", "send a specific property for review"),
    link("Morgan Kaiser and Huspy", "/about-huspy", "the financing partnership"),
    "",
    "## Investment opportunities",
    link("All opportunities", "/invest"),
    ...catalogueShelves.map((shelf) => link(shelf.name, shelf.href, shelf.summary)),
    link("Invest in Dubai", "/invest/dubai"),
    link("Invest in Abu Dhabi", "/invest/abu-dhabi"),
    link("Invest in Ras Al Khaimah", "/invest/rak"),
    "",
    "### Projects",
    ...catalogueProjects.map((p) => link(p.name, projectPath(p), projectSeo(p).description)),
    "",
    "## Areas",
    ...getPublishedAreas().map((a) =>
      link(`${a.name} (${MARKET_LABEL[a.market]})`, `/areas/${a.slug}`, clampDescription([a.tagline], 140)),
    ),
    "",
    "## Developers",
    ...getPublishedDevelopers().map((d) => link(d.name, `/developers/${d.slug}`, clampDescription([d.tagline], 140))),
    "",
    "## Insights",
    ...getPublishedInsights().map((i) => link(i.title, `/insights/${i.slug}`, i.excerpt)),
    "",
    "## Tools",
    link("Mortgage estimate", "/calculators/mortgage-estimate"),
    link("Payment plan calculator", "/calculators/payment-plan"),
    link("True yield calculator", "/calculators/true-yield"),
    link("Purchase cost calculator", "/calculators/purchase-cost"),
    link("True cost of buying", "/true-cost"),
    link("Video guides", "/video-guides"),
    "",
    "## Notes",
    "- Content is educational and not financial advice. Prices, payment plans and handover dates come from developer material and change; confirm before relying on them.",
    `- Disclaimer: ${absoluteUrl("/disclaimer")}`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
