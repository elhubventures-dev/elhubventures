import { HUBS, HQ_NAP, SITE_EMAIL, SITE_NAME, SITE_URL, SOCIAL_LINKS, TEAM } from "@/lib/site";

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "/" : normalized}`;
}

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  index = true,
  publishedTime,
  modifiedTime,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  index?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
}) {
  const url = absoluteUrl(path);
  const image = absoluteUrl("/assets/images/og-default.png");
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;

  return {
    title: fullTitle,
    description,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      type,
      locale: "en_US",
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — web, mobile, cloud, and technical SEO engineering`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: fullTitle,
      description,
      images: [image],
    },
    robots: {
      index,
      follow: index,
      googleBot: {
        index,
        follow: index,
        "max-snippet": -1,
        "max-image-preview": "large" as const,
        "max-video-preview": -1,
      },
    },
  };
}

const HQ_OPENING_HOURS = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "09:00",
    closes: "18:00",
  },
];

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: HQ_NAP.gbpName,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          "@id": `${SITE_URL}/#logo`,
          url: `${SITE_URL}/assets/images/favicon.png`,
          width: 512,
          height: 512,
        },
        image: `${SITE_URL}/assets/images/og-default.png`,
        description:
          "Web and mobile app development firm delivering scalable engineering, cloud infrastructure, technical SEO, and GEO strategy for teams across Nigeria, Canada, the UK, Cameroon, and globally.",
        email: SITE_EMAIL,
        telephone: "+2349139370513",
        sameAs: SOCIAL_LINKS.map((link) => link.href),
        address: {
          "@type": "PostalAddress",
          streetAddress: HQ_NAP.streetAddress,
          addressLocality: HQ_NAP.addressLocality,
          addressRegion: HQ_NAP.addressRegion,
          postalCode: HQ_NAP.postalCode,
          addressCountry: HQ_NAP.addressCountry,
        },
        openingHoursSpecification: HQ_OPENING_HOURS,
        contactPoint: HUBS.map((hub) => ({
          "@type": "ContactPoint",
          contactType: hub.code === "NG" ? "headquarters" : "sales",
          email: hub.email,
          ...(hub.phone ? { telephone: hub.phone } : {}),
          areaServed: hub.code === "UK" ? "GB" : hub.code,
          availableLanguage: hub.code === "CM" ? ["English", "French"] : ["English"],
        })),
        knowsAbout: [
          "Web Application Development",
          "Mobile App Development",
          "Technical SEO",
          "Generative Engine Optimization",
          "Cloud Architecture & DevOps",
          "UI/UX Design Systems",
          "Multi-Tenant SaaS Engineering",
          "AI & Data Engineering",
          "OWASP Application Security",
        ],
        areaServed: [
          { "@type": "Country", name: "Nigeria" },
          { "@type": "Country", name: "Canada" },
          { "@type": "Country", name: "United Kingdom" },
          { "@type": "Country", name: "Cameroon" },
          { "@type": "Country", name: "United States" },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-US",
      },
    ],
  };
}

export function localBusinessJsonLd() {
  const ng = HUBS[0];
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#localbusiness`,
    name: HQ_NAP.gbpName,
    alternateName: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/assets/images/og-default.png`,
    telephone: ng.phone,
    email: SITE_EMAIL,
    address: {
      "@type": "PostalAddress",
      streetAddress: HQ_NAP.streetAddress,
      addressLocality: HQ_NAP.addressLocality,
      addressRegion: HQ_NAP.addressRegion,
      postalCode: HQ_NAP.postalCode,
      addressCountry: HQ_NAP.addressCountry,
    },
    openingHoursSpecification: HQ_OPENING_HOURS,
    areaServed: ["NG", "CA", "GB", "CM", "US"],
    priceRange: "$$",
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${HQ_NAP.mapsQuery}`,
  };
}

export function webPageJsonLd({
  name,
  description,
  path,
  type = "WebPage",
}: {
  name: string;
  description: string;
  path: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en-US",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    ...(type === "AboutPage" || type === "ContactPage"
      ? { mainEntity: { "@id": `${SITE_URL}/#organization` } }
      : {}),
  };
}

export function collectionItemListJsonLd({
  name,
  description,
  path,
  items,
}: {
  name: string;
  description: string;
  path: string;
  items: { name: string; url: string; description?: string }[];
}) {
  const pageUrl = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name,
    description,
    inLanguage: "en-US",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: item.url.startsWith("http") ? item.url : absoluteUrl(item.url),
        ...(item.description ? { description: item.description } : {}),
      })),
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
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

export function faqJsonLd(faqs: readonly { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function personGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": TEAM.map((member) => {
      const slug = member.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      return {
        "@type": "Person",
        "@id": `${SITE_URL}/about#person-${slug}`,
        name: member.name,
        jobTitle: member.role,
        description: member.bio,
        worksFor: { "@id": `${SITE_URL}/#organization` },
        url: absoluteUrl("/about"),
        image: absoluteUrl(member.image),
      };
    }),
  };
}

export function serviceJsonLd({
  name,
  serviceType,
  description,
  path,
}: {
  name: string;
  serviceType?: string;
  description: string;
  path: string;
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: `${name} — ${SITE_NAME}`,
    serviceType: serviceType || name,
    description,
    url,
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["NG", "CA", "GB", "CM", "US"],
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
    },
  };
}

export function professionalServiceJsonLd(params: {
  name: string;
  description: string;
  path: string;
}) {
  return serviceJsonLd(params);
}

export function webApplicationJsonLd({
  name,
  description,
  path,
  applicationCategory = "BusinessApplication",
}: {
  name: string;
  description: string;
  path: string;
  applicationCategory?: string;
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${url}#webapp`,
    name,
    description,
    url,
    applicationCategory,
    operatingSystem: "Any",
    isAccessibleForFree: true,
    provider: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
}

export function articleJsonLd({
  headline,
  description,
  path,
  datePublished,
  dateModified,
  keywords,
  wordCount,
  articleSection = "Technical Insights",
}: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  keywords?: string;
  wordCount?: number;
  articleSection?: string;
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline,
    description,
    datePublished,
    dateModified,
    inLanguage: "en-US",
    articleSection,
    ...(wordCount && wordCount > 0 ? { wordCount } : {}),
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${url}#webpage` },
    image: absoluteUrl("/assets/images/og-default.png"),
    ...(keywords ? { keywords } : {}),
  };
}
