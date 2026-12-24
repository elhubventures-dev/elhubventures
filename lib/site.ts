export const SITE_NAME = "EL-HUB VENTURES";
export const SITE_URL = "https://www.elhubventures.com";
export const SITE_EMAIL = "contact@elhubventures.com";
export const GA_MEASUREMENT_ID = "G-0R31KZCPYT";
export const GA4_PROPERTY = "elhubventures-bda9d";
export const CALENDLY_URL = "https://calendly.com/contact-elhubventures/30min";

/** Verified Google Business Profile NAP (2026-08-16). Keep identical on site, schema, and directories. */
export const HQ_NAP = {
  gbpName: "El-Hub Ventures",
  streetAddress: "12 Garba A Idris St, Kado",
  addressLocality: "Abuja",
  addressRegion: "Federal Capital Territory",
  postalCode: "900108",
  addressCountry: "NG",
  category: "Software company",
  mapsQuery: "12+Garba+A+Idris+St+Kado+Abuja+900108",
} as const;

export const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/elhubventures" },
  { label: "Facebook", href: "https://www.facebook.com/elhubventures" },
  { label: "Instagram", href: "https://www.instagram.com/elhubventures/" },
  { label: "TikTok", href: "https://www.tiktok.com/@elhubventures" },
] as const;

export type HubItem = {
  code: "NG" | "CA" | "UK" | "CM";
  name: string;
  city: string;
  location: string;
  timezone: string;
  tzLabel: string;
  focus: string;
  officeHours: string;
  openHour: number;
  closeHour: number;
  email: string;
  phone?: string;
  phoneHref?: string;
  whatsapp?: string;
};

export const HUBS: readonly HubItem[] = [
  {
    code: "NG",
    name: "Nigeria (HQ)",
    city: "Abuja",
    location: "12 Garba A Idris St, Kado, Abuja 900108, Nigeria",
    timezone: "Africa/Lagos",
    tzLabel: "WAT (UTC+1)",
    focus: "Product engineering headquarters, UI/UX studio, and technical SEO delivery.",
    officeHours: "Mon–Fri · 09:00–18:00 WAT",
    openHour: 9,
    closeHour: 18,
    phone: "+234 913 937 0513",
    phoneHref: "tel:+2349139370513",
    email: "ng@elhubventures.com",
    whatsapp: "https://wa.me/2349139370513",
  },
  {
    code: "CA",
    name: "Canada",
    city: "Ontario",
    location: "Ontario L9T 7P7, Canada",
    timezone: "America/Toronto",
    tzLabel: "EST / EDT",
    focus: "North American client partnerships, fintech discovery, and commercial advisory.",
    officeHours: "Mon–Fri · 09:00–17:30 ET",
    openHour: 9,
    closeHour: 18,
    email: "cad@elhubventures.com",
  },
  {
    code: "UK",
    name: "United Kingdom",
    city: "Birmingham",
    location: "Birmingham B20 2BT, UK",
    timezone: "Europe/London",
    tzLabel: "GMT / BST",
    focus: "Cloud & DevOps governance, enterprise architecture, and EMEA engagements.",
    officeHours: "Mon–Fri · 09:00–17:30 UK",
    openHour: 9,
    closeHour: 18,
    email: "uk@elhubventures.com",
  },
  {
    code: "CM",
    name: "Cameroon",
    city: "Limbe",
    location: "Limbe, Cameroon",
    timezone: "Africa/Douala",
    tzLabel: "WAT (UTC+1)",
    focus: "Regional digital transformation, mobile QA, and bilingual Francophone support.",
    officeHours: "Mon–Fri · 08:30–17:30 WAT",
    openHour: 8,
    closeHour: 18,
    phone: "+237 6 96 54 18 45",
    phoneHref: "tel:+237696541845",
    email: "cmr@elhubventures.com",
    whatsapp: "https://wa.me/237696541845",
  },
] as const;

export const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/case-studies", label: "Work" },
  { href: "/resources", label: "Insights" },
  { href: "/about", label: "About" },
] as const;

export type ProcessStep = {
  number: string;
  title: string;
  duration: string;
  body: string;
  deliverables: readonly string[];
  cadence: string;
  exitCriteria: string;
};

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    number: "01",
    title: "Discover",
    duration: "Weeks 1–2",
    body: "Deep-dive into your goals, audience, and competitive landscape. We map every requirement before writing a single line of code.",
    deliverables: [
      "Technical architecture & stack blueprint",
      "Prioritized MVP or release backlog",
      "SEO / information architecture map",
      "Fixed milestone schedule & risk register",
    ],
    cadence: "Stakeholder workshops + architecture review call",
    exitCriteria: "Signed scope specification and clickable user-flow map.",
  },
  {
    number: "02",
    title: "Design",
    duration: "Weeks 2–4",
    body: "Wireframes, interactive prototypes, and high-craft design systems. You inspect and approve every workflow before engineering starts.",
    deliverables: [
      "Interactive Figma prototype for core journeys",
      "Reusable component tokens & accessibility audit",
      "Responsive breakpoints for desktop and mobile",
      "Copy hierarchy and conversion path review",
    ],
    cadence: "Twice-weekly async walkthroughs + live sign-off session",
    exitCriteria: "Approved design system and zero-ambiguity engineering handoff.",
  },
  {
    number: "03",
    title: "Develop",
    duration: "Weeks 4–10",
    body: "Agile sprints with weekly live demos. Clean, tested, production-grade code built on modern, maintainable architecture patterns.",
    deliverables: [
      "Staging deployments updated every sprint",
      "Automated test coverage & TypeScript contracts",
      "Core Web Vitals & technical SEO checks",
      "Security, auth, and payment integration hardening",
    ],
    cadence: "Weekly live sprint demo + daily async progress digest",
    exitCriteria: "Feature-complete staging release passing UAT and Lighthouse 90+.",
  },
  {
    number: "04",
    title: "Deploy & Scale",
    duration: "Launch & Ongoing",
    body: "Launch day and beyond — CI/CD pipelines, observability dashboards, documentation handover, and compounding growth optimization.",
    deliverables: [
      "Zero-downtime production release & rollback plan",
      "Full Git repository, infra-as-code, and runbooks",
      "GA4, Search Console, and uptime instrumentation",
      "Post-launch SLA warranty and optional growth retainer",
    ],
    cadence: "Launch war-room + monthly executive reporting",
    exitCriteria: "100% client-owned production system with verified monitoring.",
  },
] as const;

export const ENGAGEMENT_MODELS = [
  {
    title: "Project-based",
    body: "Best for clearly scoped products, launches, and fixed commercial deadlines.",
    price: "From $8,000",
    cadence: "Fixed milestones · 6–14 weeks",
  },
  {
    title: "Dedicated team",
    body: "Best for scaling continuous roadmap execution with senior engineering velocity.",
    price: "From $5,500 / month",
    cadence: "Embedded squad · Weekly demos",
  },
  {
    title: "Growth + SEO retainer",
    body: "Best for compounding technical SEO, Core Web Vitals, and conversion optimization.",
    price: "From $1,500 / month",
    cadence: "Monthly sprint · Executive KPI report",
  },
] as const;

export const FAQS = [
  {
    question: "What does EL-HUB VENTURES do?",
    answer:
      "We deliver end-to-end web development, mobile apps, UI/UX, cloud and DevOps, technical SEO, digital strategy, AI-enabled products, and related training — focused on measurable business outcomes.",
  },
  {
    question: "Where is EL-HUB VENTURES located?",
    answer:
      "Headquartered in Abuja, Nigeria, with commercial hubs in Canada, the United Kingdom, and Cameroon. We collaborate remotely with clients across North America, Europe, and Africa.",
  },
  {
    question: "Do you offer technical SEO and GEO-friendly site structure?",
    answer:
      "Yes. Our SEO practice covers audits, keyword mapping, schema markup, Core Web Vitals improvements, and content architecture designed for traditional search and AI-driven answers.",
  },
  {
    question: "Which engagement models do you support?",
    answer:
      "We offer fixed-scope projects, dedicated delivery teams, and growth or SEO retainers so roadmap work stays aligned with your budget and timeline.",
  },
  {
    question: "How do I start a project?",
    answer:
      "Use the interactive scope calculator or contact form to share scope, timeline, and goals — or book a strategy call. We respond with a tailored proposal within 48 hours.",
  },
] as const;

export const PROOF_STATS = [
  { value: "50+", label: "Projects delivered" },
  { value: "30+", label: "Clients served" },
  { value: "5+", label: "Years in delivery" },
  { value: "4", label: "Operating markets" },
] as const;

export const WHY_STATS = [
  { value: "99%", label: "Client satisfaction" },
  { value: "1 hr", label: "Critical SLA response" },
  { value: "90+", label: "Lighthouse baseline" },
  { value: "100%", label: "Code ownership" },
] as const;

export const WHY_POINTS = [
  {
    title: "Agile & Transparent",
    body: "Weekly staging demos, async daily notes, and clear milestone ownership with zero surprises.",
  },
  {
    title: "Performance Obsessed",
    body: "Lighthouse 90+ scores, clean Core Web Vitals, and sub-second page transitions built in from sprint one.",
  },
  {
    title: "Future-Proof Architecture",
    body: "Type-safe codebases, documented repositories, and infrastructure your internal team can run without lock-in.",
  },
  {
    title: "Post-Launch Governance",
    body: "Structured SLAs, proactive uptime monitoring, and iterative technical SEO optimization after launch.",
  },
] as const;

export const TRUST_LOGOS = [
  "FinTrack Group",
  "HealthPulse Labs",
  "MarketEdge Commerce",
  "TeamSync Systems",
  "NovaCloud Africa",
] as const;

export const TRUST_QUOTES = [
  { quote: "Execution quality was elite from week one.", author: "Adebayo Ogunlesi, FinTrack Pro" },
  { quote: "Our app launch timeline was cut by nearly half.", author: "Ngozi Kalu, HealthPulse" },
  { quote: "Infrastructure and growth decisions paid off immediately.", author: "Emmanuel Mensah, MarketEdge" },
] as const;

export const SEO_PILLARS = [
  {
    number: "01",
    title: "Technical Audit",
    body: "Complete crawl analysis covering indexing, site speed, Core Web Vitals, mobile usability, URL structure, and schema opportunities.",
    badge: "Foundation",
  },
  {
    number: "02",
    title: "Keyword & Entity Map",
    body: "Intent-driven keyword and topic cluster mapping for core commercial pages and generative search citations.",
    badge: "Strategy",
  },
  {
    number: "03",
    title: "On-Page Implementation",
    body: "Hands-on engineering of structured metadata, heading hierarchy, internal linking, and answer-ready page templates.",
    badge: "Execution",
  },
  {
    number: "04",
    title: "Monthly Pipeline Reporting",
    body: "Executive monthly reports tying rankings, organic traffic, and qualified inquiries to next-month priorities.",
    badge: "Optimization",
  },
] as const;

export const PORTFOLIO = [
  {
    slug: "fintrack-pro",
    title: "FinTrack Pro",
    tag: "Web & SaaS",
    body: "Real-time financial analytics platform with sub-second dashboards and automated executive reporting.",
    stack: ["Next.js", "Node.js", "PostgreSQL", "AWS"],
    image: "/assets/images/rebrand/showcase-fintrack.jpg",
    alt: "Editorial studio showcase for FinTrack Pro financial analytics platform",
  },
  {
    slug: "healthpulse",
    title: "HealthPulse",
    tag: "Mobile",
    body: "Cross-platform health & telemedicine product paired with a structured organic acquisition engine.",
    stack: ["Flutter", "Firebase", "Technical SEO"],
    image: "/assets/images/rebrand/showcase-health.jpg",
    alt: "Editorial studio showcase for HealthPulse mobile wellness and telemedicine product",
  },
  {
    slug: "marketedge",
    title: "MarketEdge",
    tag: "Commerce",
    body: "High-throughput multi-vendor marketplace engineered for promotional traffic spikes and instant inventory sync.",
    stack: ["React", "GraphQL", "Stripe", "Kubernetes"],
    image: "/assets/images/rebrand/showcase-commerce.jpg",
    alt: "Editorial architectural showcase for MarketEdge multi-vendor commerce platform",
  },
  {
    slug: "teamsync",
    title: "TeamSync",
    tag: "Web & SaaS",
    body: "Enterprise collaboration workspace with automated approval workflows and role-based governance.",
    stack: ["TypeScript", "GraphQL", "PostgreSQL", "AWS"],
    image: "/assets/images/portfolio/teamsync.svg",
    alt: "Interface overview for TeamSync enterprise collaboration platform",
  },
] as const;

export const HOME_CASE_STUDIES = [
  {
    slug: "fintrack-pro",
    title: "FinTrack Pro Rebuild",
    body: "Re-architected analytics platform for speed and reliability across 120k+ monthly sessions.",
    metrics: ["+68% conversion rate", "1.3s page load", "99.95% uptime"],
  },
  {
    slug: "marketedge",
    title: "MarketEdge Scale Project",
    body: "Optimized checkout, search, and inventory sync for multi-vendor growth.",
    metrics: ["+42% checkout completion", "10x traffic readiness", "−35% infrastructure cost"],
  },
  {
    slug: "healthpulse",
    title: "HealthPulse Acquisition Engine",
    body: "Combined product improvements with technical SEO and content structure refresh.",
    metrics: ["+214% organic traffic", "+51% booked consultations", "Top 3 for 19 keywords"],
  },
] as const;

export const TESTIMONIALS = [
  {
    initials: "AO",
    quote:
      "EL-HUB didn't just build our app — they engineered our market entry. The team's strategic approach and technical execution exceeded every expectation.",
    name: "Adebayo Ogunlesi",
    role: "CEO, FinTrack Pro",
  },
  {
    initials: "NK",
    quote:
      "From concept to App Store launch in 8 weeks. The cross-platform quality was indistinguishable from native. Absolutely world-class delivery.",
    name: "Ngozi Kalu",
    role: "Founder, HealthPulse",
  },
  {
    initials: "EM",
    quote:
      "Our marketplace handles 10x the traffic we planned for — zero downtime. EL-HUB's architecture decisions saved us months of refactoring.",
    name: "Emmanuel Mensah",
    role: "CTO, MarketEdge",
  },
] as const;

export const PARTNER_BADGES = [
  "AWS Partner Network",
  "Google Analytics Certified Team",
  "Meta Business Partner",
] as const;

export const TRUST_NOTES = [
  { title: "HTTPS secured", body: "All sessions are encrypted in transit." },
  { title: "Data handling", body: "Form data is used only for project communication and service delivery." },
  { title: "Reliability", body: "Dedicated support channels, response SLA, and maintenance plans available." },
] as const;

export const RESOURCE_HIGHLIGHTS = [
  { title: "Technical SEO Checklist for SaaS", body: "How to fix crawling, indexing, and on-page structure fast." },
  { title: "MVP Architecture Playbook", body: "A practical blueprint for shipping fast without tech debt traps." },
  { title: "Conversion UX Patterns", body: "Interface decisions that improve pipeline quality and close rate." },
] as const;

export const TEAM = [
  {
    name: "Adebayo Ogunlesi",
    role: "Product Engineering Lead",
    bio: "12+ years in scalable platform delivery across fintech and enterprise SaaS.",
    image: "/assets/images/team/adebayo-ogunlesi.svg",
    credentials: ["AWS Certified", "Scrum Professional"],
  },
  {
    name: "Ngozi Kalu",
    role: "Design & UX Lead",
    bio: "Leads conversion-focused design systems and customer journey work for high-growth products.",
    image: "/assets/images/team/ngozi-kalu.svg",
    credentials: ["Google UX Certified", "Design Systems"],
  },
  {
    name: "Emmanuel Mensah",
    role: "Growth & SEO Lead",
    bio: "Specializes in technical SEO and full-funnel growth programs tied to revenue goals.",
    image: "/assets/images/team/emmanuel-mensah.svg",
    credentials: ["GA4 Certified", "Technical SEO"],
  },
] as const;
