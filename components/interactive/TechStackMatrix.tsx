"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  ArrowUpRight,
  Check,
  FileText,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useExecutiveBrief } from "@/components/layout/ExecutiveBriefProvider";
import { Button } from "@/components/ui/Button";

type PerformanceTier = "Ultra-Low Latency" | "High Throughput" | "Native 60fps";
type SecurityRating = "Regulated Fintech" | "Enterprise / SOC2" | "Hardened Standard";
type HostingOption =
  | "Edge / Serverless"
  | "Docker / AWS ECS"
  | "Kubernetes"
  | "App Stores + Cloud"
  | "Managed Cloud / VPC";

type SortKey = "name" | "performance" | "security" | "delivery";

type TechFramework = {
  id: string;
  name: string;
  category: string;
  performance: PerformanceTier;
  performanceRank: number;
  performanceNote: string;
  security: SecurityRating;
  securityRank: number;
  securityControls: string;
  hosting: HostingOption[];
  primaryHosting: HostingOption;
  deliveryWeeks: string;
  deliveryOrder: number;
  idealFor: string;
  compatibleWith: string[];
  serviceSlug: string;
  contactService: "web" | "mobile" | "uiux" | "cloud" | "seo" | "strategy";
};

const FRAMEWORKS: readonly TechFramework[] = [
  {
    id: "nextjs",
    name: "Next.js (App Router)",
    category: "Web & SSR",
    performance: "Ultra-Low Latency",
    performanceRank: 3,
    performanceNote: "<50ms edge TTFB · SSR & streaming",
    security: "Enterprise / SOC2",
    securityRank: 2,
    securityControls: "Strict CSP, server-only secrets, OIDC middleware",
    hosting: ["Edge / Serverless", "Docker / AWS ECS", "Kubernetes"],
    primaryHosting: "Edge / Serverless",
    deliveryWeeks: "4–8 wks",
    deliveryOrder: 4,
    idealFor: "SEO-critical marketing platforms, B2B SaaS portals, and high-conversion storefronts.",
    compatibleWith: ["Node.js / Fastify", "PostgreSQL + Redis", "Terraform + EKS"],
    serviceSlug: "web-development",
    contactService: "web",
  },
  {
    id: "react-ts",
    name: "React + TypeScript SPA",
    category: "Web & Dashboards",
    performance: "High Throughput",
    performanceRank: 2,
    performanceNote: "60fps dense state & real-time telemetry",
    security: "Hardened Standard",
    securityRank: 1,
    securityControls: "Token isolation, RBAC route guards, XSS sanitization",
    hosting: ["Edge / Serverless", "Docker / AWS ECS"],
    primaryHosting: "Edge / Serverless",
    deliveryWeeks: "4–7 wks",
    deliveryOrder: 4,
    idealFor: "Internal operational consoles, executive BI dashboards, and multi-role SaaS workspaces.",
    compatibleWith: ["GraphQL Federation", "Node.js / Fastify", "PostgreSQL + Redis"],
    serviceSlug: "web-development",
    contactService: "web",
  },
  {
    id: "flutter",
    name: "Flutter",
    category: "Cross-Platform Mobile",
    performance: "Native 60fps",
    performanceRank: 3,
    performanceNote: "Impeller GPU pipeline · single codebase",
    security: "Regulated Fintech",
    securityRank: 3,
    securityControls: "Biometric auth, TLS cert pinning, obfuscated binaries",
    hosting: ["App Stores + Cloud", "Managed Cloud / VPC"],
    primaryHosting: "App Stores + Cloud",
    deliveryWeeks: "6–10 wks",
    deliveryOrder: 6,
    idealFor: "Consumer fintech, telemedicine, and field-ops apps needing unified iOS and Android parity.",
    compatibleWith: ["Node.js / Fastify", "Python FastAPI", "PostgreSQL + Redis"],
    serviceSlug: "mobile-app-development",
    contactService: "mobile",
  },
  {
    id: "react-native",
    name: "React Native",
    category: "Cross-Platform Mobile",
    performance: "Native 60fps",
    performanceRank: 2,
    performanceNote: "Fabric renderer & JSI native modules",
    security: "Enterprise / SOC2",
    securityRank: 2,
    securityControls: "Hardware Keychain/Keystore, encrypted offline storage",
    hosting: ["App Stores + Cloud"],
    primaryHosting: "App Stores + Cloud",
    deliveryWeeks: "6–10 wks",
    deliveryOrder: 6,
    idealFor: "Teams sharing TypeScript domain logic between web platforms and mobile products.",
    compatibleWith: ["Next.js (App Router)", "GraphQL Federation", "Node.js / Fastify"],
    serviceSlug: "mobile-app-development",
    contactService: "mobile",
  },
  {
    id: "swift-kotlin",
    name: "SwiftUI & Kotlin",
    category: "Native Mobile",
    performance: "Native 60fps",
    performanceRank: 3,
    performanceNote: "Zero bridge overhead · direct hardware APIs",
    security: "Regulated Fintech",
    securityRank: 3,
    securityControls: "Secure Enclave / StrongBox, attestation, zero-trust IPC",
    hosting: ["App Stores + Cloud"],
    primaryHosting: "App Stores + Cloud",
    deliveryWeeks: "8–14 wks",
    deliveryOrder: 8,
    idealFor: "High-compliance banking apps, NFC/biometric hardware workflows, and offline-heavy utilities.",
    compatibleWith: ["GraphQL Federation", "Terraform + EKS", "PostgreSQL + Redis"],
    serviceSlug: "mobile-app-development",
    contactService: "mobile",
  },
  {
    id: "nodejs",
    name: "Node.js / Fastify",
    category: "API & Services",
    performance: "High Throughput",
    performanceRank: 2,
    performanceNote: "Non-blocking I/O · 12k+ req/sec per node",
    security: "Enterprise / SOC2",
    securityRank: 2,
    securityControls: "OAuth2/OIDC, schema validation, structured audit logging",
    hosting: ["Docker / AWS ECS", "Kubernetes", "Edge / Serverless"],
    primaryHosting: "Docker / AWS ECS",
    deliveryWeeks: "3–6 wks",
    deliveryOrder: 3,
    idealFor: "Core SaaS backends, Stripe/Paystack billing engines, and real-time webhook orchestration.",
    compatibleWith: ["Next.js (App Router)", "Flutter", "PostgreSQL + Redis"],
    serviceSlug: "ecommerce-saas",
    contactService: "web",
  },
  {
    id: "python-fastapi",
    name: "Python (FastAPI + AI)",
    category: "AI & Data Pipelines",
    performance: "High Throughput",
    performanceRank: 2,
    performanceNote: "Async ASGI workers · batch inference queues",
    security: "Enterprise / SOC2",
    securityRank: 2,
    securityControls: "PII redaction, scoped service tokens, model guardrails",
    hosting: ["Docker / AWS ECS", "Kubernetes", "Managed Cloud / VPC"],
    primaryHosting: "Docker / AWS ECS",
    deliveryWeeks: "4–8 wks",
    deliveryOrder: 4,
    idealFor: "Predictive forecasting, document extraction, RAG knowledge assistants, and BI pipelines.",
    compatibleWith: ["Next.js (App Router)", "PostgreSQL + Redis", "Terraform + EKS"],
    serviceSlug: "ai-data-solutions",
    contactService: "strategy",
  },
  {
    id: "graphql",
    name: "GraphQL Federation",
    category: "Commerce & API Gateway",
    performance: "High Throughput",
    performanceRank: 2,
    performanceNote: "Batched DataLoader queries · typed schema",
    security: "Regulated Fintech",
    securityRank: 3,
    securityControls: "Query depth limits, persisted queries, field-level RBAC",
    hosting: ["Kubernetes", "Docker / AWS ECS"],
    primaryHosting: "Kubernetes",
    deliveryWeeks: "5–9 wks",
    deliveryOrder: 5,
    idealFor: "Multi-vendor commerce, ERP/CRM unification, and multi-client web + mobile APIs.",
    compatibleWith: ["React + TypeScript SPA", "React Native", "PostgreSQL + Redis"],
    serviceSlug: "ecommerce-saas",
    contactService: "web",
  },
  {
    id: "postgres-redis",
    name: "PostgreSQL + Redis",
    category: "Data Architecture",
    performance: "Ultra-Low Latency",
    performanceRank: 3,
    performanceNote: "Sub-10ms indexed reads & cached rollups",
    security: "Regulated Fintech",
    securityRank: 3,
    securityControls: "Row-level security, AES-256 at rest, point-in-time recovery",
    hosting: ["Managed Cloud / VPC", "Kubernetes"],
    primaryHosting: "Managed Cloud / VPC",
    deliveryWeeks: "2–4 wks",
    deliveryOrder: 2,
    idealFor: "Transactional ledgers, multi-tenant SaaS isolation, and high-concurrency inventory systems.",
    compatibleWith: ["Next.js (App Router)", "Node.js / Fastify", "Python (FastAPI + AI)"],
    serviceSlug: "cloud-devops",
    contactService: "cloud",
  },
  {
    id: "k8s-terraform",
    name: "Terraform + EKS (K8s)",
    category: "Cloud & DevOps",
    performance: "High Throughput",
    performanceRank: 3,
    performanceNote: "Multi-AZ autoscaling · zero-downtime deploys",
    security: "Regulated Fintech",
    securityRank: 3,
    securityControls: "Zero-trust VPC, KMS encryption, immutable IaC audit trail",
    hosting: ["Kubernetes", "Managed Cloud / VPC"],
    primaryHosting: "Kubernetes",
    deliveryWeeks: "3–6 wks",
    deliveryOrder: 3,
    idealFor: "Regulated enterprise infrastructure, peak traffic events, and multi-region SLA governance.",
    compatibleWith: ["Node.js / Fastify", "GraphQL Federation", "PostgreSQL + Redis"],
    serviceSlug: "cloud-devops",
    contactService: "cloud",
  },
] as const;

const PERFORMANCE_OPTIONS: readonly ("All" | PerformanceTier)[] = [
  "All",
  "Ultra-Low Latency",
  "High Throughput",
  "Native 60fps",
];

const SECURITY_OPTIONS: readonly ("All" | SecurityRating)[] = [
  "All",
  "Regulated Fintech",
  "Enterprise / SOC2",
  "Hardened Standard",
];

const HOSTING_OPTIONS: readonly ("All" | HostingOption)[] = [
  "All",
  "Edge / Serverless",
  "Docker / AWS ECS",
  "Kubernetes",
  "App Stores + Cloud",
  "Managed Cloud / VPC",
];

function StrengthBar({ level, max = 3, label }: { level: number; max?: number; label: string }) {
  return (
    <div className="mt-1.5 flex items-center gap-1" aria-label={`${label}: tier ${level} of ${max}`}>
      {Array.from({ length: max }).map((_, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={`h-1 w-4 ${idx < level ? "bg-gold" : "bg-rule-strong"}`}
        />
      ))}
    </div>
  );
}

export function TechStackMatrix() {
  const { brief, updateTechStack } = useExecutiveBrief();
  const [performanceFilter, setPerformanceFilter] = useState<"All" | PerformanceTier>("All");
  const [securityFilter, setSecurityFilter] = useState<"All" | SecurityRating>("All");
  const [hostingFilter, setHostingFilter] = useState<"All" | HostingOption>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("security");
  const [sortAsc, setSortAsc] = useState(false);
  const [expandedId, setExpandedId] = useState<string>("nextjs");

  const pinnedIds = brief.techStack.pinnedIds;

  const commitTechStack = (
    nextPinnedIds: string[],
    nextFilters: { performance: string; security: string; hosting: string },
    customized = true,
  ) => {
    const pinnedItems = FRAMEWORKS.filter((item) => nextPinnedIds.includes(item.id)).map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      performance: item.performance,
      performanceNote: item.performanceNote,
      security: item.security,
      securityControls: item.securityControls,
      primaryHosting: item.primaryHosting,
      deliveryWeeks: item.deliveryWeeks,
      idealFor: item.idealFor,
      contactService: item.contactService,
    }));

    updateTechStack({
      pinnedIds: nextPinnedIds,
      pinnedItems,
      filters: nextFilters,
      customized,
    });
  };

  const hasActiveFilters =
    performanceFilter !== "All" ||
    securityFilter !== "All" ||
    hostingFilter !== "All" ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setPerformanceFilter("All");
    setSecurityFilter("All");
    setHostingFilter("All");
    setSearchQuery("");
    commitTechStack(
      pinnedIds,
      { performance: "All", security: "All", hosting: "All" },
      brief.techStack.customized,
    );
  };

  const handlePerformanceFilter = (option: "All" | PerformanceTier) => {
    setPerformanceFilter(option);
    commitTechStack(
      pinnedIds,
      { performance: option, security: securityFilter, hosting: hostingFilter },
      true,
    );
  };

  const handleSecurityFilter = (option: "All" | SecurityRating) => {
    setSecurityFilter(option);
    commitTechStack(
      pinnedIds,
      { performance: performanceFilter, security: option, hosting: hostingFilter },
      true,
    );
  };

  const handleHostingFilter = (option: "All" | HostingOption) => {
    setHostingFilter(option);
    commitTechStack(
      pinnedIds,
      { performance: performanceFilter, security: securityFilter, hosting: option },
      true,
    );
  };

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(key);
      setSortAsc(key === "name" || key === "delivery");
    }
  };

  const togglePin = (id: string) => {
    const nextPinnedIds = pinnedIds.includes(id)
      ? pinnedIds.filter((item) => item !== id)
      : pinnedIds.length >= 3
        ? [...pinnedIds.slice(1), id]
        : [...pinnedIds, id];
    commitTechStack(
      nextPinnedIds,
      { performance: performanceFilter, security: securityFilter, hosting: hostingFilter },
      true,
    );
  };

  const clearPins = () => {
    commitTechStack(
      [],
      { performance: performanceFilter, security: securityFilter, hosting: hostingFilter },
      true,
    );
  };

  const filteredFrameworks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = FRAMEWORKS.filter((item) => {
      if (performanceFilter !== "All" && item.performance !== performanceFilter) return false;
      if (securityFilter !== "All" && item.security !== securityFilter) return false;
      if (hostingFilter !== "All" && !item.hosting.includes(hostingFilter)) return false;
      if (query) {
        const haystack = [
          item.name,
          item.category,
          item.performance,
          item.performanceNote,
          item.security,
          item.securityControls,
          item.idealFor,
          ...item.hosting,
          ...item.compatibleWith,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      let delta = 0;
      if (sortBy === "name") delta = a.name.localeCompare(b.name);
      else if (sortBy === "performance") delta = a.performanceRank - b.performanceRank;
      else if (sortBy === "security") delta = a.securityRank - b.securityRank;
      else delta = a.deliveryOrder - b.deliveryOrder;
      return sortAsc ? delta : -delta;
    });
  }, [performanceFilter, securityFilter, hostingFilter, searchQuery, sortBy, sortAsc]);

  const activeDossier = useMemo(() => {
    return (
      filteredFrameworks.find((item) => item.id === expandedId) ??
      filteredFrameworks[0] ??
      null
    );
  }, [filteredFrameworks, expandedId]);

  const pinnedItems = useMemo(
    () => FRAMEWORKS.filter((item) => pinnedIds.includes(item.id)),
    [pinnedIds]
  );

  const stackBriefHref = useMemo(() => {
    const selected = pinnedItems.length > 0 ? pinnedItems : activeDossier ? [activeDossier] : [];
    const primaryService = selected[0]?.contactService ?? "web";
    const summary = [
      `Selected Technology Stack from Compatibility Matrix: ${selected.map((s) => s.name).join(", ")}.`,
      hostingFilter !== "All" ? `Hosting requirement: ${hostingFilter}.` : "",
      securityFilter !== "All" ? `Target security posture: ${securityFilter}.` : "",
      performanceFilter !== "All" ? `Performance priority: ${performanceFilter}.` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const params = new URLSearchParams({
      service: primaryService,
      brief: summary,
    });
    return `/contact?${params.toString()}`;
  }, [pinnedItems, activeDossier, hostingFilter, securityFilter, performanceFilter]);

  return (
    <div className="rounded-md border border-rule bg-paper-raised">
      {/* Multi-Faceted Filter Bar */}
      <div className="space-y-5 border-b border-rule p-6 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.1em] text-gold">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filter architecture compatibility</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stack, workload, or cloud..."
                aria-label="Search technology frameworks"
                className="w-full rounded-sm border border-rule bg-paper py-2 pl-9 pr-8 text-xs text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-muted transition-colors hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Three Filter Rows: Performance, Security Rating, Hosting Requirements */}
        <div className="grid gap-5 border-t border-rule pt-5 lg:grid-cols-3">
          {/* Performance Tier */}
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.08em] text-ink-muted">
              01. Performance Profile
            </p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by performance">
              {PERFORMANCE_OPTIONS.map((option) => {
                const active = performanceFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handlePerformanceFilter(option)}
                    className={`whitespace-nowrap rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                      active
                        ? "border-ink bg-ink text-paper"
                        : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Security Rating */}
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.08em] text-ink-muted">
              02. Security Rating
            </p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by security rating">
              {SECURITY_OPTIONS.map((option) => {
                const active = securityFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSecurityFilter(option)}
                    className={`whitespace-nowrap rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                      active
                        ? "border-gold bg-gold text-[#ffffff] dark:text-[#070b14]"
                        : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hosting Requirements */}
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.08em] text-ink-muted">
              03. Hosting Requirement
            </p>
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter by hosting requirement"
            >
              {HOSTING_OPTIONS.map((option) => {
                const active = hostingFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleHostingFilter(option)}
                    className={`whitespace-nowrap rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                      active
                        ? "border-ink bg-ink text-paper"
                        : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Results Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper px-6 py-3 text-xs sm:px-8">
        <p className="font-mono tabular-nums text-ink-muted">
          Showing <strong className="text-ink">{filteredFrameworks.length}</strong> of{" "}
          {FRAMEWORKS.length} vetted production stacks
        </p>
        <p className="text-ink-muted">
          Select any row to inspect compatibility · Pin up to 3 stacks to build a brief
        </p>
      </div>

      {/* Matrix Table + Active Stack Dossier Split */}
      {filteredFrameworks.length === 0 ? (
        <div className="px-6 py-14 text-center sm:px-8">
          <p className="font-display text-xl font-semibold text-ink">
            No frameworks match that exact filter combination.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Broaden one of the performance, security, or hosting filters—or reset to view all 10
            production stacks we architect and maintain.
          </p>
          <div className="mt-6">
            <Button variant="secondary" onClick={resetFilters}>
              Reset all filters
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12">
          {/* Left Interactive Compatibility Matrix Table */}
          <div className="overflow-x-auto lg:col-span-8 lg:border-r lg:border-rule">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead className="border-b border-rule bg-paper-subtle/60 text-xs text-ink-muted">
                <tr>
                  <th className="w-11 px-4 py-3.5 text-center font-medium">Pin</th>
                  <th className="px-4 py-3.5 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort("name")}
                      className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-ink hover:text-gold"
                    >
                      <span>Framework</span>
                      <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort("performance")}
                      className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-ink hover:text-gold"
                    >
                      <span>Performance</span>
                      <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort("security")}
                      className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-ink hover:text-gold"
                    >
                      <span>Security Rating</span>
                      <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5 font-medium">Hosting</th>
                  <th className="px-4 py-3.5 text-right font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort("delivery")}
                      className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-ink hover:text-gold"
                    >
                      <span>Build</span>
                      <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {filteredFrameworks.map((item) => {
                  const isExpanded = activeDossier?.id === item.id;
                  const isPinned = pinnedIds.includes(item.id);

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setExpandedId(item.id)}
                      className={`cursor-pointer transition-colors duration-150 ${
                        isExpanded
                          ? "bg-paper"
                          : "bg-paper-raised hover:bg-paper/65"
                      }`}
                    >
                      <td
                        className="px-4 py-4 text-center align-top"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-pressed={isPinned}
                          aria-label={`${isPinned ? "Unpin" : "Pin"} ${item.name} to stack brief`}
                          onClick={() => togglePin(item.id)}
                          className={`mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-sm border transition-colors ${
                            isPinned
                              ? "border-gold bg-gold text-[#ffffff] dark:text-[#070b14]"
                              : "border-rule-strong bg-transparent hover:border-gold"
                          }`}
                        >
                          {isPinned ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                        </button>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p
                          className={`font-display text-base font-semibold leading-snug ${
                            isExpanded ? "text-gold" : "text-ink"
                          }`}
                        >
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">{item.category}</p>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="text-xs font-semibold text-ink">{item.performance}</p>
                        <StrengthBar level={item.performanceRank} label="Performance" />
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="text-xs font-semibold text-ink">{item.security}</p>
                        <StrengthBar level={item.securityRank} label="Security" />
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="text-xs font-medium text-ink">{item.primaryHosting}</p>
                        {item.hosting.length > 1 ? (
                          <p className="mt-0.5 text-[11px] text-ink-muted">
                            +{item.hosting.length - 1} compatible target
                            {item.hosting.length > 2 ? "s" : ""}
                          </p>
                        ) : null}
                      </td>

                      <td className="px-4 py-4 text-right align-top font-mono text-xs font-medium tabular-nums text-ink-muted">
                        {item.deliveryWeeks}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Right Live Compatibility Dossier Panel */}
          <aside className="flex flex-col justify-between bg-paper p-6 sm:p-7 lg:col-span-4">
            {activeDossier ? (
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="font-semibold tracking-[0.08em] text-gold">
                    Stack Dossier
                  </span>
                  <span className="font-mono tabular-nums">{activeDossier.deliveryWeeks}</span>
                </div>

                <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                  {activeDossier.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {activeDossier.idealFor}
                </p>

                <dl className="mt-6 space-y-4 border-y border-rule py-5 text-xs">
                  <div>
                    <dt className="font-semibold text-ink">Performance characteristics</dt>
                    <dd className="mt-1 font-mono tabular-nums text-ink-muted">
                      {activeDossier.performance} · {activeDossier.performanceNote}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-ink">Security &amp; governance posture</dt>
                    <dd className="mt-1 leading-relaxed text-ink-muted">
                      {activeDossier.security} — {activeDossier.securityControls}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-ink">Supported hosting topologies</dt>
                    <dd className="mt-1 text-ink-muted">
                      {activeDossier.hosting.join(" · ")}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-ink">Recommended companion stack</dt>
                    <dd className="mt-1 text-ink">
                      {activeDossier.compatibleWith.join(" · ")}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <Link
                    href={`/services/${activeDossier.serviceSlug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline underline-offset-4"
                  >
                    <span>Inspect related engineering practice</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : null}

            {/* Pinned Blueprint Summary & Handoff */}
            <div className="mt-8 border-t border-rule pt-5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">
                  Pinned stack blueprint ({pinnedItems.length}/3)
                </span>
                {pinnedItems.length > 0 ? (
                  <button
                    type="button"
                    onClick={clearPins}
                    className="text-ink-muted transition-colors hover:text-ink"
                  >
                    Clear
                  </button>
                ) : null}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                {pinnedItems.length > 0
                  ? pinnedItems.map((item) => item.name).join(" + ")
                  : "Use the Pin column to assemble up to 3 technologies into a project brief."}
              </p>

              <div className="mt-4 space-y-2.5">
                <Button href={stackBriefHref} className="w-full">
                  <span>Carry stack into architecture brief</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button href="/brief" variant="secondary" className="w-full">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export unified brief (Print / PDF)</span>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
