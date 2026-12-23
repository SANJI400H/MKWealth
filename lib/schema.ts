import type { InsightArticle } from "@/content/insights";
import { morganProfile } from "@/content/morgan-profile";
import { absoluteUrl, siteConfig } from "./site-config";

export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.siteUrl}/#person`,
    name: siteConfig.name,
    jobTitle: siteConfig.role,
    description: `${siteConfig.role} in Dubai advising international investors on Dubai, Abu Dhabi and Ras Al Khaimah property.`,
    knowsAbout: [
      "Dubai real estate investment",
      "Abu Dhabi real estate investment",
      "Off-plan property",
      "UAE mortgages",
      "Rental yield analysis",
      "Ras Al Khaimah real estate investment",
      "UAE Golden Visa through property",
      "Non-resident mortgages in the UAE",
      "Property portfolio strategy",
    ],
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "Broker registration",
      name: morganProfile.reraOrDldCredential,
    },
    url: siteConfig.siteUrl,
    image: absoluteUrl("/images/morgan-portrait.jpg"),
    worksFor: {
      "@type": "Organization",
      name: siteConfig.company,
    },
    sameAs: [
      siteConfig.social.instagram,
      siteConfig.social.linkedin,
      siteConfig.social.tiktok,
      siteConfig.social.youtube,
      siteConfig.social.facebook,
    ],
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.siteUrl}/#website`,
    name: siteConfig.name,
    url: siteConfig.siteUrl,
    inLanguage: "en",
    publisher: { "@id": `${siteConfig.siteUrl}/#person` },
  };
}

export function realEstateAgentSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${siteConfig.siteUrl}/#agent`,
    name: siteConfig.name,
    description: siteConfig.role,
    telephone: `+${siteConfig.whatsappNumber}`,
    founder: { "@id": `${siteConfig.siteUrl}/#person` },
    image: absoluteUrl("/images/morgan-portrait.jpg"),
    url: siteConfig.siteUrl,
    areaServed: [
      { "@type": "AdministrativeArea", name: "Dubai, United Arab Emirates" },
      { "@type": "AdministrativeArea", name: "Abu Dhabi, United Arab Emirates" },
      { "@type": "AdministrativeArea", name: "Ras Al Khaimah, United Arab Emirates" },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dubai",
      addressCountry: "AE",
    },
    memberOf: {
      "@type": "Organization",
      name: siteConfig.company,
    },
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqPageSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbListSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleSchema(article: InsightArticle) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.reviewedAt,
    author: {
      "@type": "Person",
      "@id": `${siteConfig.siteUrl}/#person`,
      name: article.author,
      url: absoluteUrl("/about"),
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    mainEntityOfPage: absoluteUrl(`/insights/${article.slug}`),
  };

  if (article.heroImage) {
    data.image = absoluteUrl(article.heroImage);
  }

  if (article.youtubeId) {
    data.video = {
      "@type": "VideoObject",
      name: article.youtubeTitle ?? article.title,
      description: article.excerpt,
      thumbnailUrl: `https://i.ytimg.com/vi/${article.youtubeId}/hqdefault.jpg`,
      embedUrl: `https://www.youtube.com/embed/${article.youtubeId}`,
      uploadDate: article.youtubeUploadedAt ?? article.publishedAt,
    };
  }

  return data;
}
