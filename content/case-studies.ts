export type CaseStudyCategory = "Web & SaaS" | "Mobile" | "Commerce" | "SEO & Growth";

export type CaseStudy = {
  slug: string;
  brand: string;
  title: string;
  sector: string;
  category: CaseStudyCategory;
  timeline: string;
  stack: string;
  stackItems: string[];
  serviceKey: "web" | "mobile" | "cloud" | "seo" | "strategy";
  before: string;
  after: string;
  beforeMetrics: { label: string; value: string }[];
  afterMetrics: { label: string; value: string }[];
  architectureSummary: string;
  impact: string;
  metrics: string[];
  featured: boolean;
  image: string;
};

export const CASE_STUDY_CATEGORIES: readonly ("All" | CaseStudyCategory)[] = [
  "All",
  "Web & SaaS",
  "Mobile",
  "Commerce",
  "SEO & Growth",
] as const;

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "fintrack-pro",
    brand: "FinTrack Pro",
    title: "Analytics platform modernization",
    sector: "Fintech delivery example",
    category: "Web & SaaS",
    timeline: "14 weeks",
    stack: "Next.js, Node.js, PostgreSQL, Redis, AWS",
    stackItems: ["Next.js", "Node.js", "PostgreSQL", "Redis", "AWS"],
    serviceKey: "web",
    before: "4.8s average load time, fragmented reporting views, and a 2.1% trial-to-paid conversion rate.",
    after: "1.3s median load time, unified executive dashboards, and 3.5% trial conversion across 120k+ monthly sessions.",
    beforeMetrics: [
      { label: "Median page load", value: "4.8s" },
      { label: "Trial conversion", value: "2.1%" },
      { label: "Platform uptime", value: "98.4%" },
    ],
    afterMetrics: [
      { label: "Median page load", value: "1.3s" },
      { label: "Trial conversion", value: "3.5%" },
      { label: "Platform uptime", value: "99.95%" },
    ],
    architectureSummary:
      "Replaced legacy client-rendered charts with server-streamed Next.js views, Redis query caching, and indexed PostgreSQL materialized rollups.",
    impact: "Faster onboarding increased paid acquisition by 68% and cut early-stage churn within the first quarter.",
    metrics: ["+68% conversion", "1.3s page load", "99.95% uptime"],
    featured: true,
    image: "/assets/images/rebrand/showcase-fintrack.jpg",
  },
  {
    slug: "marketedge",
    brand: "MarketEdge",
    title: "Checkout and inventory scale",
    sector: "Commerce delivery example",
    category: "Commerce",
    timeline: "10 weeks",
    stack: "React, GraphQL, MongoDB, Stripe, Kubernetes",
    stackItems: ["React", "GraphQL", "MongoDB", "Stripe", "Kubernetes"],
    serviceKey: "cloud",
    before: "58% checkout completion, stockovers during flash campaigns, and rising peak-hour cloud spend.",
    after: "82% checkout completion with event-driven inventory sync and 10x promotional traffic capacity.",
    beforeMetrics: [
      { label: "Checkout completion", value: "58%" },
      { label: "Peak traffic headroom", value: "1x baseline" },
      { label: "Monthly cloud spend", value: "100% baseline" },
    ],
    afterMetrics: [
      { label: "Checkout completion", value: "82%" },
      { label: "Peak traffic headroom", value: "10x baseline" },
      { label: "Monthly cloud spend", value: "−35% cost" },
    ],
    architectureSummary:
      "Decoupled checkout orchestration behind a GraphQL gateway with optimistic stock reservations, Stripe webhooks, and horizontal Kubernetes autoscaling.",
    impact: "Higher completed order volume during promotions and a 35% drop in monthly infrastructure cost.",
    metrics: ["+42% checkout completion", "10x traffic capacity", "−35% infrastructure cost"],
    featured: true,
    image: "/assets/images/rebrand/showcase-commerce.jpg",
  },
  {
    slug: "healthpulse",
    brand: "HealthPulse",
    title: "Mobile product & organic acquisition engine",
    sector: "Health product delivery example",
    category: "SEO & Growth",
    timeline: "6-month retainer",
    stack: "Flutter, Technical SEO, Content Hub, GA4, Search Console",
    stackItems: ["Flutter", "Technical SEO", "Schema.org", "GA4", "Search Console"],
    serviceKey: "seo",
    before: "Weak crawl depth, inconsistent indexing across specialty landing pages, and unpredictable consultation bookings.",
    after: "Structured hub-and-spoke information architecture, clean Core Web Vitals, and steady inbound consultation flow.",
    beforeMetrics: [
      { label: "Organic sessions", value: "Baseline" },
      { label: "Top-3 commercial keywords", value: "2 terms" },
      { label: "Monthly booked consults", value: "Baseline" },
    ],
    afterMetrics: [
      { label: "Organic sessions", value: "+214%" },
      { label: "Top-3 commercial keywords", value: "19 terms" },
      { label: "Monthly booked consults", value: "+51%" },
    ],
    architectureSummary:
      "Delivered cross-platform mobile telemedicine journeys alongside server-rendered medical content clusters, FAQ schema, and clean canonical governance.",
    impact: "Organic search became a dependable, compounding acquisition channel without relying solely on paid media.",
    metrics: ["+214% organic traffic", "+51% booked consultations", "Top 3 for 19 keywords"],
    featured: true,
    image: "/assets/images/rebrand/showcase-health.jpg",
  },
  {
    slug: "teamsync",
    brand: "TeamSync",
    title: "Cross-platform mobile & workflow suite",
    sector: "Enterprise SaaS delivery example",
    category: "Mobile",
    timeline: "12 weeks",
    stack: "React Native, TypeScript, GraphQL, PostgreSQL, AWS",
    stackItems: ["React Native", "TypeScript", "GraphQL", "PostgreSQL", "AWS"],
    serviceKey: "mobile",
    before: "Field managers relied on desktop spreadsheets and delayed email approvals, causing multi-day project handoff bottlenecks.",
    after: "Offline-resilient iOS and Android companion app synchronized with an enterprise web workspace.",
    beforeMetrics: [
      { label: "Approval turnaround", value: "42 hours" },
      { label: "Field adoption rate", value: "31%" },
      { label: "Release cycle", value: "Monthly" },
    ],
    afterMetrics: [
      { label: "Approval turnaround", value: "3.5 hours" },
      { label: "Field adoption rate", value: "89%" },
      { label: "Release cycle", value: "Weekly CI/CD" },
    ],
    architectureSummary:
      "Unified TypeScript schema across web and React Native with offline queue reconciliation, granular RBAC, and automated store release pipelines.",
    impact: "Compressed field approval cycles by over 90% while maintaining full auditability for enterprise leadership.",
    metrics: ["−91% approval latency", "89% field adoption", "iOS & Android parity"],
    featured: true,
    image: "/assets/images/portfolio/teamsync.svg",
  },
];

export function getFeaturedCaseStudies() {
  return CASE_STUDIES.filter((study) => study.featured);
}
