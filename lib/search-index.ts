import { CASE_STUDIES } from "@/content/case-studies";
import { SERVICE_SEO } from "@/content/serviceSeo";
import { SERVICES } from "@/content/services";
import { getLivePosts } from "@/lib/posts";
import { FAQS } from "@/lib/site";

export type SearchCategory =
  | "calculators"
  | "practices"
  | "case-studies"
  | "insights"
  | "faqs";

export type GlobalSearchItem = {
  id: string;
  category: SearchCategory;
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  keywords: string;
  featured?: boolean;
};

const INTERACTIVE_TOOLS: GlobalSearchItem[] = [
  {
    id: "tool-scope-estimator",
    category: "calculators",
    title: "Scope & Budget Estimator",
    subtitle:
      "Configure disciplines, complexity tier, delivery pace, and post-launch retainer in USD, NGN, GBP, or CAD.",
    meta: "Interactive Calculator · Homepage & Services",
    href: "/#scope-estimator",
    keywords: "budget cost price pricing quote estimator calculator timeline sprints mvp retainer",
    featured: true,
  },
  {
    id: "tool-seo-calculator",
    category: "calculators",
    title: "12-Month SEO & Traffic Growth Calculator",
    subtitle:
      "Model monthly organic visits, inbound leads, incremental revenue lift, and estimated 12-month ROI.",
    meta: "Interactive Calculator · Growth Projection",
    href: "/#seo-calculator",
    keywords: "seo traffic roi revenue projection organic growth leads conversion cro geo",
    featured: true,
  },
  {
    id: "tool-tech-stack-matrix",
    category: "calculators",
    title: "Technology Stack Compatibility Matrix",
    subtitle:
      "Filter 10 production frameworks by performance, security rating, and hosting requirements; pin up to 3 stacks.",
    meta: "Interactive Matrix · Services",
    href: "/services#tech-stack-matrix",
    keywords:
      "tech stack matrix frameworks nextjs react flutter kubernetes aws postgres security hosting",
    featured: true,
  },
  {
    id: "tool-executive-brief",
    category: "calculators",
    title: "Unified Executive Brief Exporter (Print / PDF)",
    subtitle:
      "Combine Scope Estimator, pinned Tech Stack Matrix items, and SEO targets into a printable PDF dossier.",
    meta: "Export Studio · Print / PDF / Markdown",
    href: "/brief",
    keywords: "brief pdf print export summary stakeholder proposal markdown download",
    featured: true,
  },
  {
    id: "tool-client-portal",
    category: "calculators",
    title: "Interactive Client Delivery Portal Preview",
    subtitle:
      "Explore weekly sprint boards, architecture milestones, QA sign-offs, and live SLA performance metrics.",
    meta: "Live Demo · Delivery Governance",
    href: "/#client-portal",
    keywords: "portal sprint demo qa sign-off milestone sla telemetry delivery tracking",
    featured: true,
  },
  {
    id: "tool-trust-center",
    category: "calculators",
    title: "Security, IP & Compliance Trust Center",
    subtitle:
      "100% client code ownership, mutual NDA workflow, OWASP ASVS controls, and NDPR / GDPR / PIPEDA residency.",
    meta: "Enterprise Trust · Legal & Compliance",
    href: "/trust",
    keywords: "security ip ownership nda owasp compliance ndpr gdpr pipeda soc2 legal cac",
    featured: true,
  },
  {
    id: "tool-book-call",
    category: "calculators",
    title: "Book a Discovery Call or Request Proposal",
    subtitle:
      "Submit a scoped project inquiry or schedule a 30-minute architecture call directly via inline Calendly.",
    meta: "Contact · 48-Hour Proposal SLA",
    href: "/contact",
    keywords: "contact calendly schedule book discovery call proposal quote inquiry",
  },
];

const REFERENCE_GUIDES: GlobalSearchItem[] = [
  {
    id: "guide-insights-hub",
    category: "insights",
    title: "Insights & Engineering Resources Hub",
    subtitle: "Articles, architectural comparisons, industry benchmarks, and technical glossary.",
    meta: "Resources Hub",
    href: "/resources",
    keywords: "resources articles blog guides benchmarks documentation",
  },
  {
    id: "guide-react-vs-flutter",
    category: "insights",
    title: "React Native vs. Flutter — Engineering Comparison",
    subtitle: "Performance, ecosystem, team reuse, and maintenance trade-offs for mobile products.",
    meta: "Technical Comparison Guide",
    href: "/resources/react-vs-flutter",
    keywords: "react native flutter mobile cross-platform comparison ios android",
  },
  {
    id: "guide-agency-vs-freelancer",
    category: "insights",
    title: "Engineering Agency vs. Freelancer Comparison",
    subtitle: "Evaluating delivery accountability, QA rigor, bus factor, and total cost of ownership.",
    meta: "Buyer Guide",
    href: "/resources/agency-vs-freelancer",
    keywords: "agency freelancer contractor hiring team cost risk comparison",
  },
  {
    id: "guide-glossary",
    category: "insights",
    title: "Engineering, Cloud & SEO Glossary",
    subtitle: "Plain-English definitions for technical architecture, DevOps, and search terms.",
    meta: "Reference Glossary",
    href: "/resources/glossary",
    keywords: "glossary terms definitions core web vitals geo schema ssr ci cd",
  },
  {
    id: "guide-statistics",
    category: "insights",
    title: "Digital Product & Web Performance Statistics",
    subtitle: "Benchmarks covering latency, conversion rates, mobile retention, and organic search.",
    meta: "Benchmarks & Data",
    href: "/resources/statistics",
    keywords: "statistics data benchmarks conversion speed performance metrics",
  },
];

export function getGlobalSearchIndex(): GlobalSearchItem[] {
  const practiceItems: GlobalSearchItem[] = SERVICES.map((service, idx) => ({
    id: `practice-${service.slug}`,
    category: "practices",
    title: service.title,
    subtitle: service.summary,
    meta: `${String(idx + 1).padStart(2, "0")}. ${service.group.charAt(0).toUpperCase() + service.group.slice(1)} Practice · ${service.tags.join(" · ")}`,
    href: `/services/${service.slug}`,
    keywords: [
      service.title,
      service.shortTitle,
      service.group,
      service.summary,
      service.outcome,
      ...service.tags,
      ...service.capabilities.map((cap) => `${cap.title} ${cap.body}`),
    ].join(" "),
    featured: service.featured,
  }));

  const caseStudyItems: GlobalSearchItem[] = CASE_STUDIES.map((study) => ({
    id: `case-${study.slug}`,
    category: "case-studies",
    title: `${study.brand} — ${study.title}`,
    subtitle: study.impact,
    meta: `${study.category} · ${study.timeline} · ${study.metrics.slice(0, 2).join(" · ")}`,
    href: "/case-studies",
    keywords: [
      study.brand,
      study.title,
      study.sector,
      study.category,
      study.stack,
      study.before,
      study.after,
      study.architectureSummary,
      study.impact,
      ...study.metrics,
    ].join(" "),
    featured: study.featured,
  }));

  const livePostItems: GlobalSearchItem[] = getLivePosts().map((post) => ({
    id: `post-${post.slug}`,
    category: "insights",
    title: post.topic,
    subtitle: post.keyword
      ? `Focus topic: ${post.keyword} — EL-HUB engineering insight.`
      : "Engineering and digital growth insight from EL-HUB VENTURES.",
    meta: `Insight Article · ${post.publishDate}`,
    href: `/insights/${post.slug}`,
    keywords: `${post.topic} ${post.keyword} ${post.slug} insight article`,
    featured: true,
  }));

  const companyFaqItems: GlobalSearchItem[] = FAQS.map((faq, idx) => ({
    id: `faq-company-${idx}`,
    category: "faqs",
    title: faq.question,
    subtitle: faq.answer,
    meta: "Company FAQ · Quick Answer",
    href: "/#faq",
    keywords: `${faq.question} ${faq.answer} faq question answer`,
    featured: idx < 3,
  }));

  const serviceFaqItems: GlobalSearchItem[] = SERVICE_SEO.flatMap((entry) => {
    const matchedService = SERVICES.find((s) => s.slug === entry.slug);
    const serviceName = matchedService?.title ?? entry.slug;
    return entry.faqs.map((faq, idx) => ({
      id: `faq-${entry.slug}-${idx}`,
      category: "faqs" as const,
      title: faq.question,
      subtitle: faq.answer,
      meta: `${serviceName} FAQ`,
      href: `/services/${entry.slug}`,
      keywords: `${faq.question} ${faq.answer} ${serviceName} faq`,
    }));
  });

  return [
    ...INTERACTIVE_TOOLS,
    ...practiceItems,
    ...caseStudyItems,
    ...livePostItems,
    ...REFERENCE_GUIDES,
    ...companyFaqItems,
    ...serviceFaqItems,
  ];
}
