"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  GitBranch,
  Layers,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

type PortalTab = "sprints" | "milestones" | "qa" | "sla";
type EngagementId = "fintrack" | "marketedge" | "healthpulse";
type TaskStatus = "Shipped" | "In Review" | "In Progress";
type QaDecision = "Pending Client" | "Approved" | "Revision Requested";

type SprintTask = {
  id: string;
  code: string;
  title: string;
  track: string;
  owner: string;
  status: TaskStatus;
  demoRef: string;
};

type ArchitectureMilestone = {
  id: string;
  phase: string;
  title: string;
  targetWeek: string;
  deliverable: string;
  status: "Signed Off" | "Active Gate" | "Scheduled";
  exitCriteria: string;
  completionPct: number;
};

type QaReleaseGate = {
  id: string;
  release: string;
  scope: string;
  automatedChecks: string;
  securityGate: string;
  lcpMetric: string;
  submittedAt: string;
  defaultDecision: QaDecision;
};

type SlaMetric = {
  label: string;
  actual: string;
  target: string;
  status: "Within SLA" | "Exceeds SLA";
  detail: string;
};

type EngagementData = {
  id: EngagementId;
  name: string;
  sector: string;
  hubLead: string;
  sprintLabel: string;
  sprintWindow: string;
  completionPct: number;
  nextDemo: string;
  contactService: "web" | "mobile" | "cloud" | "seo";
  tasks: SprintTask[];
  milestones: ArchitectureMilestone[];
  qaGates: QaReleaseGate[];
  slaMetrics: SlaMetric[];
  velocityHistory: { week: string; planned: number; delivered: number }[];
};

const ENGAGEMENTS: readonly EngagementData[] = [
  {
    id: "fintrack",
    name: "FinTrack Pro Core",
    sector: "Fintech SaaS · Web & Data",
    hubLead: "Abuja HQ + UK Hub",
    sprintLabel: "Sprint 05 of 06",
    sprintWindow: "Weeks 9–10",
    completionPct: 84,
    nextDemo: "Thu · 15:00 WAT / 14:00 GMT",
    contactService: "web",
    tasks: [
      {
        id: "ft-1",
        code: "ENG-412",
        title: "PostgreSQL materialized ledger rollups & index tuning",
        track: "Backend",
        owner: "N. Elvis",
        status: "Shipped",
        demoRef: "Staging v2.4",
      },
      {
        id: "ft-2",
        code: "ENG-418",
        title: "Multi-currency executive cashflow export (CSV & PDF)",
        track: "Frontend",
        owner: "A. Okafor",
        status: "In Review",
        demoRef: "PR #284",
      },
      {
        id: "ft-3",
        code: "SEC-109",
        title: "OIDC session rotation & role-scoped audit log stream",
        track: "Security",
        owner: "T. Mensah",
        status: "In Review",
        demoRef: "Audit #19",
      },
      {
        id: "ft-4",
        code: "ENG-425",
        title: "Webhook retry queue & dead-letter alerting in AWS SQS",
        track: "Cloud",
        owner: "D. Patel",
        status: "In Progress",
        demoRef: "Due Fri",
      },
      {
        id: "ft-5",
        code: "QA-204",
        title: "Playwright regression suite across 14 treasury workflows",
        track: "QA",
        owner: "K. Bello",
        status: "Shipped",
        demoRef: "42/42 pass",
      },
    ],
    milestones: [
      {
        id: "ft-m1",
        phase: "01. Architecture RFC",
        title: "System topology, data schema & security boundary",
        targetWeek: "Week 2",
        deliverable: "Signed RFC + Terraform baseline",
        status: "Signed Off",
        exitCriteria: "Client CTO sign-off on RDS encryption, VPC peering, and RBAC matrix.",
        completionPct: 100,
      },
      {
        id: "ft-m2",
        phase: "02. Core Platform",
        title: "Multi-tenant ingestion pipeline & real-time ledger UI",
        targetWeek: "Week 6",
        deliverable: "Staging environment + API docs",
        status: "Signed Off",
        exitCriteria: "Sub-1.5s P95 dashboard load verified against 250k synthetic ledger rows.",
        completionPct: 100,
      },
      {
        id: "ft-m3",
        phase: "03. Hardening & UAT",
        title: "OWASP audit, load testing & client UAT sign-off",
        targetWeek: "Week 10",
        deliverable: "Pen-test remediation + UAT report",
        status: "Active Gate",
        exitCriteria: "Zero critical/high findings and formal sign-off on all 14 treasury flows.",
        completionPct: 82,
      },
      {
        id: "ft-m4",
        phase: "04. Production Cutover",
        title: "Zero-downtime rollout, runbooks & full IP handover",
        targetWeek: "Week 12",
        deliverable: "Live prod + Git & cloud ownership",
        status: "Scheduled",
        exitCriteria: "DNS cutover, 7-day hypercare watch, and repository transfer complete.",
        completionPct: 20,
      },
    ],
    qaGates: [
      {
        id: "ft-qa-1",
        release: "v2.4.0-rc2",
        scope: "Treasury reporting & multi-currency export engine",
        automatedChecks: "148 / 148 passed",
        securityGate: "0 Critical · 0 High",
        lcpMetric: "1.18s LCP",
        submittedAt: "Today · 10:15 GMT",
        defaultDecision: "Pending Client",
      },
      {
        id: "ft-qa-2",
        release: "v2.3.4",
        scope: "RBAC permission boundaries & SSO session refresh",
        automatedChecks: "136 / 136 passed",
        securityGate: "0 Critical · 0 High",
        lcpMetric: "1.24s LCP",
        submittedAt: "4 days ago",
        defaultDecision: "Approved",
      },
    ],
    slaMetrics: [
      {
        label: "Critical Incident Response",
        actual: "18 min",
        target: "< 60 min SLA",
        status: "Exceeds SLA",
        detail: "Rolling 90-day P1 acknowledgement across Abuja and UK shifts.",
      },
      {
        label: "High-Priority Resolution",
        actual: "1.6 hrs",
        target: "< 4.0 hrs SLA",
        status: "Exceeds SLA",
        detail: "Average turnaround for P2 staging or production defects.",
      },
      {
        label: "Staging & Prod Uptime",
        actual: "99.97%",
        target: "99.90% SLA",
        status: "Exceeds SLA",
        detail: "Monitored via multi-region synthetic checks every 60 seconds.",
      },
      {
        label: "Weekly Demo Cadence",
        actual: "10 / 10",
        target: "100% weekly",
        status: "Within SLA",
        detail: "Recorded Loom walkthrough + live Q&A delivered every Thursday.",
      },
    ],
    velocityHistory: [
      { week: "W5", planned: 18, delivered: 18 },
      { week: "W6", planned: 20, delivered: 21 },
      { week: "W7", planned: 22, delivered: 22 },
      { week: "W8", planned: 20, delivered: 19 },
      { week: "W9", planned: 24, delivered: 24 },
      { week: "W10", planned: 22, delivered: 21 },
    ],
  },
  {
    id: "marketedge",
    name: "MarketEdge Commerce",
    sector: "Multi-Vendor Commerce · Cloud",
    hubLead: "Ontario + Abuja HQ",
    sprintLabel: "Sprint 04 of 05",
    sprintWindow: "Weeks 7–8",
    completionPct: 76,
    nextDemo: "Wed · 10:00 EST / 16:00 WAT",
    contactService: "cloud",
    tasks: [
      {
        id: "me-1",
        code: "COM-209",
        title: "Optimistic inventory reservation lock for flash campaigns",
        track: "Commerce",
        owner: "A. Okafor",
        status: "Shipped",
        demoRef: "Staging v1.8",
      },
      {
        id: "me-2",
        code: "COM-215",
        title: "Stripe + Paystack dual-gateway webhook reconciliation",
        track: "Payments",
        owner: "N. Elvis",
        status: "In Review",
        demoRef: "PR #192",
      },
      {
        id: "me-3",
        code: "OPS-140",
        title: "Kubernetes HPA autoscaling load test at 10x traffic spike",
        track: "DevOps",
        owner: "D. Patel",
        status: "Shipped",
        demoRef: "k6 Pass",
      },
      {
        id: "me-4",
        code: "COM-221",
        title: "Vendor payout ledger & automated tax invoice PDFs",
        track: "Backend",
        owner: "T. Mensah",
        status: "In Progress",
        demoRef: "Due Thu",
      },
    ],
    milestones: [
      {
        id: "me-m1",
        phase: "01. Gateway Architecture",
        title: "GraphQL federation & catalog indexing contract",
        targetWeek: "Week 2",
        deliverable: "Schema registry + ERD",
        status: "Signed Off",
        exitCriteria: "Sub-90ms catalog query latency verified with 50k SKU dataset.",
        completionPct: 100,
      },
      {
        id: "me-m2",
        phase: "02. Checkout Engine",
        title: "Multi-currency cart, Stripe/Paystack & stock locks",
        targetWeek: "Week 6",
        deliverable: "Checkout staging build",
        status: "Signed Off",
        exitCriteria: "Zero oversells across 500 concurrent checkout stress tests.",
        completionPct: 100,
      },
      {
        id: "me-m3",
        phase: "03. Autoscaling & QA",
        title: "EKS cluster scaling, CDN caching & UAT sign-off",
        targetWeek: "Week 8",
        deliverable: "Load report + UAT sign-off",
        status: "Active Gate",
        exitCriteria: "10x flash-sale simulation sustained with <0.1% error rate.",
        completionPct: 74,
      },
    ],
    qaGates: [
      {
        id: "me-qa-1",
        release: "v1.8.2-rc1",
        scope: "Dual payment webhook settlement & cart recovery",
        automatedChecks: "112 / 112 passed",
        securityGate: "0 Critical · 0 High",
        lcpMetric: "1.09s LCP",
        submittedAt: "Today · 09:40 EST",
        defaultDecision: "Pending Client",
      },
      {
        id: "me-qa-2",
        release: "v1.7.9",
        scope: "Flash-sale Redis reservation engine",
        automatedChecks: "98 / 98 passed",
        securityGate: "0 Critical · 0 High",
        lcpMetric: "1.14s LCP",
        submittedAt: "6 days ago",
        defaultDecision: "Approved",
      },
    ],
    slaMetrics: [
      {
        label: "Critical Incident Response",
        actual: "14 min",
        target: "< 60 min SLA",
        status: "Exceeds SLA",
        detail: "24/7 automated alert escalation during promotional windows.",
      },
      {
        label: "Checkout API P95 Latency",
        actual: "142 ms",
        target: "< 250 ms SLA",
        status: "Exceeds SLA",
        detail: "Measured across North America and West Africa edge nodes.",
      },
      {
        label: "Staging & Prod Uptime",
        actual: "99.99%",
        target: "99.95% SLA",
        status: "Exceeds SLA",
        detail: "Multi-AZ EKS worker pools with automated failover.",
      },
      {
        label: "Cloud Spend Efficiency",
        actual: "-34%",
        target: "-25% target",
        status: "Exceeds SLA",
        detail: "Right-sized spot workers and edge response caching.",
      },
    ],
    velocityHistory: [
      { week: "W3", planned: 16, delivered: 16 },
      { week: "W4", planned: 18, delivered: 19 },
      { week: "W5", planned: 20, delivered: 20 },
      { week: "W6", planned: 22, delivered: 22 },
      { week: "W7", planned: 21, delivered: 20 },
      { week: "W8", planned: 20, delivered: 20 },
    ],
  },
  {
    id: "healthpulse",
    name: "HealthPulse Mobile & SEO",
    sector: "HealthTech · Flutter + GEO",
    hubLead: "Limbe + Abuja HQ",
    sprintLabel: "Retainer Month 04",
    sprintWindow: "Q2 Growth Cycle",
    completionPct: 91,
    nextDemo: "Fri · 11:00 WAT / 10:00 GMT",
    contactService: "seo",
    tasks: [
      {
        id: "hp-1",
        code: "MOB-308",
        title: "Offline encrypted patient intake sync for Flutter 3.x",
        track: "Mobile",
        owner: "C. Ndifor",
        status: "Shipped",
        demoRef: "TestFlight 4.2",
      },
      {
        id: "hp-2",
        code: "SEO-118",
        title: "MedicalSpecialty & FAQ JSON-LD rollout across 32 hubs",
        track: "Technical SEO",
        owner: "S. Ibrahim",
        status: "In Review",
        demoRef: "Schema Pass",
      },
      {
        id: "hp-3",
        code: "SEO-122",
        title: "Core Web Vitals INP & font preloading optimization",
        track: "Performance",
        owner: "A. Okafor",
        status: "Shipped",
        demoRef: "98 Mobile",
      },
      {
        id: "hp-4",
        code: "MOB-314",
        title: "Biometric session lock & push reminder scheduling",
        track: "Mobile",
        owner: "C. Ndifor",
        status: "In Progress",
        demoRef: "Due Mon",
      },
    ],
    milestones: [
      {
        id: "hp-m1",
        phase: "01. Technical Audit & Crawl",
        title: "Canonical governance, sitemap split & CWV remediation",
        targetWeek: "Month 1",
        deliverable: "Technical SEO remediation PR",
        status: "Signed Off",
        exitCriteria: "99% clean indexation in Search Console and zero soft-404 clusters.",
        completionPct: 100,
      },
      {
        id: "hp-m2",
        phase: "02. Mobile Release 4.0",
        title: "iOS & Android consultation booking + clinician chat",
        targetWeek: "Month 2",
        deliverable: "App Store & Play Store live",
        status: "Signed Off",
        exitCriteria: "99.8% crash-free sessions across first 10,000 active bookings.",
        completionPct: 100,
      },
      {
        id: "hp-m3",
        phase: "03. GEO Content Clusters",
        title: "Structured specialty hubs & answer capsules",
        targetWeek: "Month 4",
        deliverable: "32 indexed specialty clusters",
        status: "Active Gate",
        exitCriteria: "Top-3 visibility across 15+ high-intent clinical booking terms.",
        completionPct: 91,
      },
    ],
    qaGates: [
      {
        id: "hp-qa-1",
        release: "Mobile 4.2.0 + SEO Batch 4",
        scope: "Offline intake encryption & 32 specialty JSON-LD schemas",
        automatedChecks: "89 / 89 passed",
        securityGate: "0 Critical · 0 High",
        lcpMetric: "0.94s LCP",
        submittedAt: "Yesterday · 16:20 WAT",
        defaultDecision: "Pending Client",
      },
    ],
    slaMetrics: [
      {
        label: "Mobile Crash-Free Rate",
        actual: "99.86%",
        target: "> 99.50% SLA",
        status: "Exceeds SLA",
        detail: "Tracked across iOS and Android production releases.",
      },
      {
        label: "Organic Traffic Growth",
        actual: "+214%",
        target: "+120% 6-mo",
        status: "Exceeds SLA",
        detail: "Compounding non-branded inbound sessions via Search Console.",
      },
      {
        label: "High-Priority Turnaround",
        actual: "1.9 hrs",
        target: "< 4.0 hrs SLA",
        status: "Exceeds SLA",
        detail: "Direct engineering desk response for release issues.",
      },
      {
        label: "Monthly Executive KPI Pack",
        actual: "4 / 4",
        target: "1st business day",
        status: "Within SLA",
        detail: "Attribution deck tying organic rankings to booked consultations.",
      },
    ],
    velocityHistory: [
      { week: "M1-W2", planned: 14, delivered: 14 },
      { week: "M1-W4", planned: 16, delivered: 17 },
      { week: "M2-W2", planned: 18, delivered: 18 },
      { week: "M2-W4", planned: 18, delivered: 18 },
      { week: "M3-W2", planned: 20, delivered: 21 },
      { week: "M4-W2", planned: 20, delivered: 20 },
    ],
  },
] as const;

const PORTAL_TABS: readonly {
  id: PortalTab;
  label: string;
  icon: typeof GitBranch;
}[] = [
  { id: "sprints", label: "Weekly Sprints", icon: GitBranch },
  { id: "milestones", label: "Milestones", icon: Layers },
  { id: "qa", label: "QA Sign-Offs", icon: FileCheck2 },
  { id: "sla", label: "SLA Metrics", icon: ShieldCheck },
] as const;

export function ClientPortalPreview() {
  const [engagementId, setEngagementId] = useState<EngagementId>("fintrack");
  const [activeTab, setActiveTab] = useState<PortalTab>("sprints");
  const [taskFilter, setTaskFilter] = useState<"All" | TaskStatus>("All");
  const [reviewedTaskIds, setReviewedTaskIds] = useState<Record<string, boolean>>({});
  const [qaDecisions, setQaDecisions] = useState<Record<string, QaDecision>>({});
  const [expandedMilestoneId, setExpandedMilestoneId] = useState<string>("ft-m3");

  const engagement =
    ENGAGEMENTS.find((item) => item.id === engagementId) ?? ENGAGEMENTS[0];

  const handleEngagementChange = (nextId: EngagementId) => {
    setEngagementId(nextId);
    setTaskFilter("All");
    const nextEngagement = ENGAGEMENTS.find((item) => item.id === nextId);
    const activeGate = nextEngagement?.milestones.find((m) => m.status === "Active Gate");
    setExpandedMilestoneId(activeGate?.id ?? nextEngagement?.milestones[0]?.id ?? "");
  };

  const resetDemo = () => {
    setReviewedTaskIds({});
    setQaDecisions({});
    setTaskFilter("All");
  };

  const resolvedTasks = useMemo(() => {
    return engagement.tasks.map((task) => ({
      ...task,
      effectiveStatus: reviewedTaskIds[task.id] ? ("Shipped" as TaskStatus) : task.status,
    }));
  }, [engagement.tasks, reviewedTaskIds]);

  const filteredTasks = useMemo(() => {
    if (taskFilter === "All") return resolvedTasks;
    return resolvedTasks.filter((task) => task.effectiveStatus === taskFilter);
  }, [resolvedTasks, taskFilter]);

  const pendingQaCount = useMemo(() => {
    return engagement.qaGates.filter((gate) => {
      const decision = qaDecisions[gate.id] ?? gate.defaultDecision;
      return decision === "Pending Client";
    }).length;
  }, [engagement.qaGates, qaDecisions]);

  const demoBriefHref = useMemo(() => {
    const params = new URLSearchParams({
      service: engagement.contactService,
      brief: `Interested in a live walkthrough of the EL-HUB Client Delivery Portal (previewed ${engagement.name} workspace — weekly sprints, QA sign-offs, and SLA reporting).`,
    });
    return `/contact?${params.toString()}`;
  }, [engagement]);

  const hasInteractiveChanges =
    Object.keys(reviewedTaskIds).length > 0 || Object.keys(qaDecisions).length > 0;

  return (
    <div className="overflow-hidden rounded-md border border-rule bg-paper-raised">
      {/* Workspace Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule bg-paper px-5 py-3.5 sm:px-7">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold tracking-[0.08em] text-gold">Client Portal Preview</span>
          <span aria-hidden="true" className="text-rule-strong">
            /
          </span>
          <span className="font-medium text-ink">{engagement.name}</span>
          <span aria-hidden="true" className="hidden text-rule-strong sm:inline">
            ·
          </span>
          <span className="hidden font-mono text-[11px] tabular-nums text-ink-muted sm:inline">
            {engagement.sprintLabel} ({engagement.sprintWindow})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasInteractiveChanges ? (
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-ink-muted transition-colors hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset demo</span>
            </button>
          ) : null}

          <div
            className="flex flex-wrap items-center border border-rule bg-paper-raised p-0.5"
            role="group"
            aria-label="Switch sample client engagement"
          >
            {ENGAGEMENTS.map((item) => {
              const active = item.id === engagement.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleEngagementChange(item.id)}
                  className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-semibold transition-colors duration-150 ${
                    active ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {item.name.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Workspace Canvas: Left Sidebar + Right Viewport */}
      <div className="grid lg:grid-cols-[236px_1fr]">
        {/* Sidebar Navigation & Engagement Summary */}
        <aside className="flex flex-col justify-between border-b border-rule bg-paper/65 p-5 lg:border-b-0 lg:border-r">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-muted">
              Workspace Views
            </p>
            <nav
              className="mt-3 flex flex-row gap-1 overflow-x-auto lg:flex-col"
              aria-label="Client portal preview sections"
            >
              {PORTAL_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 items-center justify-between gap-2.5 whitespace-nowrap rounded-sm px-3 py-2 text-left text-xs font-semibold transition-colors duration-150 ${
                      active
                        ? "bg-gold text-[#ffffff] dark:text-[#070b14]"
                        : "text-ink-muted hover:bg-paper-raised hover:text-ink"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.id === "qa" && pendingQaCount > 0 ? (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? "opacity-90" : "text-gold"
                        }`}
                      >
                        {pendingQaCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            {/* Engagement Metadata */}
            <dl className="mt-6 hidden space-y-3 border-t border-rule pt-5 text-xs lg:block">
              <div>
                <dt className="text-[11px] text-ink-muted">Delivery squad</dt>
                <dd className="mt-0.5 font-medium text-ink">{engagement.hubLead}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-ink-muted">Next live sprint demo</dt>
                <dd className="mt-0.5 font-mono text-[11px] tabular-nums text-ink">
                  {engagement.nextDemo}
                </dd>
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <dt className="text-[11px] text-ink-muted">Milestone progress</dt>
                  <dd className="font-mono text-[11px] font-semibold tabular-nums text-gold">
                    {engagement.completionPct}%
                  </dd>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-paper-subtle" aria-hidden="true">
                  <div
                    className="h-full bg-gold transition-all duration-300"
                    style={{ width: `${engagement.completionPct}%` }}
                  />
                </div>
              </div>
            </dl>
          </div>

          <div className="mt-6 hidden border-t border-rule pt-4 lg:block">
            <p className="text-[11px] leading-relaxed text-ink-muted">
              Every fixed-scope build and retainer includes live sprint access, staging previews,
              and written sign-off trails.
            </p>
          </div>
        </aside>

        {/* Active Viewport Content */}
        <div className="flex flex-col justify-between p-5 sm:p-7">
          <div>
            {/* Compact Engagement Strip */}
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule pb-4">
              <div>
                <p className="text-xs text-ink-muted">{engagement.sector}</p>
                <h4 className="mt-0.5 font-display text-xl font-semibold tracking-[-0.015em] text-ink">
                  {activeTab === "sprints" && `Weekly Sprint Board · ${engagement.sprintLabel}`}
                  {activeTab === "milestones" && "Architecture & Delivery Milestones"}
                  {activeTab === "qa" && "Release QA & Client UAT Sign-Offs"}
                  {activeTab === "sla" && "Contract SLA & Velocity Telemetry"}
                </h4>
              </div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-ink-muted">
                <Clock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Demo: {engagement.nextDemo}</span>
              </p>
            </div>

            {/* TAB 1: WEEKLY SPRINTS */}
            {activeTab === "sprints" ? (
              <div className="panel-fade mt-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div
                    className="flex flex-wrap items-center gap-1 border border-rule bg-paper p-0.5"
                    role="group"
                    aria-label="Filter sprint deliverables by status"
                  >
                    {(["All", "Shipped", "In Review", "In Progress"] as const).map((status) => {
                      const active = taskFilter === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setTaskFilter(status)}
                          className={`whitespace-nowrap px-2.5 py-1 text-xs font-medium transition-colors ${
                            active ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"
                          }`}
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>
                  <p className="font-mono text-[11px] tabular-nums text-ink-muted">
                    {filteredTasks.length} of {resolvedTasks.length} items · Click &ldquo;Approve&rdquo; on
                    review items
                  </p>
                </div>

                {filteredTasks.length === 0 ? (
                  <div className="border border-rule bg-paper px-5 py-10 text-center">
                    <p className="text-sm font-medium text-ink">
                      No deliverables currently in &ldquo;{taskFilter}&rdquo; state.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTaskFilter("All")}
                      className="mt-3 text-xs font-semibold text-gold hover:underline underline-offset-4"
                    >
                      Show all sprint items
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-rule">
                    <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                      <thead className="border-b border-rule bg-paper text-ink-muted">
                        <tr>
                          <th className="px-3.5 py-2.5 font-medium">ID</th>
                          <th className="px-3.5 py-2.5 font-medium">Deliverable</th>
                          <th className="px-3.5 py-2.5 font-medium">Owner</th>
                          <th className="px-3.5 py-2.5 font-medium">Status</th>
                          <th className="px-3.5 py-2.5 text-right font-medium">Action / Ref</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-rule">
                        {filteredTasks.map((task) => {
                          const statusColor =
                            task.effectiveStatus === "Shipped"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : task.effectiveStatus === "In Review"
                                ? "text-amber-700 dark:text-amber-400"
                                : "text-gold";

                          return (
                            <tr key={task.id} className="hover:bg-paper/60">
                              <td className="px-3.5 py-3 font-mono font-medium tabular-nums text-ink-muted">
                                {task.code}
                              </td>
                              <td className="px-3.5 py-3">
                                <p className="font-medium text-ink">{task.title}</p>
                                <p className="mt-0.5 text-[11px] text-ink-muted">{task.track}</p>
                              </td>
                              <td className="whitespace-nowrap px-3.5 py-3 text-ink-muted">
                                {task.owner}
                              </td>
                              <td className={`whitespace-nowrap px-3.5 py-3 font-semibold ${statusColor}`}>
                                {task.effectiveStatus}
                              </td>
                              <td className="whitespace-nowrap px-3.5 py-3 text-right">
                                {task.effectiveStatus === "In Review" ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setReviewedTaskIds((prev) => ({ ...prev, [task.id]: true }))
                                    }
                                    className="inline-flex items-center gap-1 rounded-sm border border-gold px-2.5 py-1 text-[11px] font-semibold text-gold transition-colors hover:bg-gold hover:text-[#ffffff] dark:hover:text-[#070b14]"
                                  >
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    <span>Approve</span>
                                  </button>
                                ) : (
                                  <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                                    {reviewedTaskIds[task.id] ? "Client Approved" : task.demoRef}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : null}

            {/* TAB 2: ARCHITECTURE MILESTONES */}
            {activeTab === "milestones" ? (
              <div className="panel-fade mt-5 divide-y divide-rule border-y border-rule">
                {engagement.milestones.map((milestone) => {
                  const isOpen = expandedMilestoneId === milestone.id;
                  const statusTone =
                    milestone.status === "Signed Off"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : milestone.status === "Active Gate"
                        ? "text-gold"
                        : "text-ink-muted";

                  return (
                    <div key={milestone.id} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedMilestoneId(isOpen ? "" : milestone.id)
                        }
                        className="flex w-full flex-col gap-2 text-left sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-semibold text-gold">
                              {milestone.phase}
                            </span>
                            <span aria-hidden="true" className="text-rule-strong">
                              ·
                            </span>
                            <span className="font-mono tabular-nums text-ink-muted">
                              {milestone.targetWeek}
                            </span>
                            <span aria-hidden="true" className="text-rule-strong">
                              ·
                            </span>
                            <span className={`font-semibold ${statusTone}`}>
                              {milestone.status}
                            </span>
                          </div>
                          <p className="mt-1 font-display text-base font-semibold text-ink">
                            {milestone.title}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 sm:shrink-0">
                          <div className="w-24 bg-paper-subtle h-1.5" aria-hidden="true">
                            <div
                              className="h-full bg-gold"
                              style={{ width: `${milestone.completionPct}%` }}
                            />
                          </div>
                          <span className="w-9 text-right font-mono text-xs font-semibold tabular-nums text-ink">
                            {milestone.completionPct}%
                          </span>
                        </div>
                      </button>

                      {isOpen ? (
                        <div className="mt-3 grid gap-3 border-t border-rule pt-3 text-xs sm:grid-cols-2">
                          <div>
                            <p className="font-semibold text-ink">Primary artifact</p>
                            <p className="mt-1 text-ink-muted">{milestone.deliverable}</p>
                          </div>
                          <div>
                            <p className="font-semibold text-ink">Exit &amp; sign-off criteria</p>
                            <p className="mt-1 leading-relaxed text-ink-muted">
                              {milestone.exitCriteria}
                            </p>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {/* TAB 3: QA SIGN-OFFS */}
            {activeTab === "qa" ? (
              <div className="panel-fade mt-5 space-y-4">
                {engagement.qaGates.map((gate) => {
                  const decision = qaDecisions[gate.id] ?? gate.defaultDecision;
                  const decisionTone =
                    decision === "Approved"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : decision === "Revision Requested"
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-gold";

                  return (
                    <div
                      key={gate.id}
                      className="border border-rule bg-paper p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-semibold text-ink">
                              {gate.release}
                            </span>
                            <span aria-hidden="true" className="text-rule-strong">
                              ·
                            </span>
                            <span className="text-ink-muted">{gate.submittedAt}</span>
                          </div>
                          <p className="mt-1 text-sm font-medium text-ink">{gate.scope}</p>
                        </div>

                        <span className={`font-mono text-xs font-semibold ${decisionTone}`}>
                          {decision}
                        </span>
                      </div>

                      <dl className="mt-4 grid grid-cols-3 gap-3 border-y border-rule py-3 text-xs">
                        <div>
                          <dt className="text-[11px] text-ink-muted">Automated suite</dt>
                          <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
                            {gate.automatedChecks}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-ink-muted">OWASP / SAST</dt>
                          <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
                            {gate.securityGate}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-ink-muted">Core Web Vitals</dt>
                          <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
                            {gate.lcpMetric}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-[11px] text-ink-muted">
                          Test interactive client release approval:
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setQaDecisions((prev) => ({ ...prev, [gate.id]: "Approved" }))
                            }
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              decision === "Approved"
                                ? "border-emerald-700 bg-emerald-700 text-[#ffffff] dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#070b14]"
                                : "border-rule-strong bg-paper-raised text-ink hover:border-gold hover:text-gold"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Approve release</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setQaDecisions((prev) => ({
                                ...prev,
                                [gate.id]: "Revision Requested",
                              }))
                            }
                            className={`whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
                              decision === "Revision Requested"
                                ? "border-amber-600 bg-amber-600 text-[#ffffff]"
                                : "border-rule bg-paper-raised text-ink-muted hover:border-rule-strong hover:text-ink"
                            }`}
                          >
                            Request revision
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}

            {/* TAB 4: SLA METRICS & VELOCITY */}
            {activeTab === "sla" ? (
              <div className="panel-fade mt-5 space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  {engagement.slaMetrics.map((item) => (
                    <div key={item.label} className="border border-rule bg-paper p-4">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-ink-muted">{item.label}</span>
                        <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {item.status}
                        </span>
                      </div>
                      <div className="mt-2 flex items-baseline gap-2.5">
                        <span className="font-mono text-2xl font-semibold tabular-nums text-ink">
                          {item.actual}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-ink-muted">
                          vs. {item.target}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{item.detail}</p>
                    </div>
                  ))}
                </div>

                {/* 6-Period Sprint Velocity Comparison */}
                <div className="border border-rule bg-paper p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-ink">
                      Sprint Delivery Predictability (Story Points)
                    </span>
                    <div className="flex items-center gap-4 text-[11px] text-ink-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block h-2 w-2 bg-rule-strong" aria-hidden="true" />
                        <span>Committed</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block h-2 w-2 bg-gold" aria-hidden="true" />
                        <span>Delivered</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-6 gap-3 pt-2">
                    {engagement.velocityHistory.map((col) => {
                      const maxVal = 26;
                      const plannedH = Math.round((col.planned / maxVal) * 76);
                      const deliveredH = Math.round((col.delivered / maxVal) * 76);
                      return (
                        <div key={col.week} className="flex flex-col items-center">
                          <div className="flex h-20 items-end gap-1">
                            <div
                              className="w-3 bg-rule-strong"
                              style={{ height: `${plannedH}px` }}
                              title={`Committed: ${col.planned}`}
                            />
                            <div
                              className="w-3 bg-gold"
                              style={{ height: `${deliveredH}px` }}
                              title={`Delivered: ${col.delivered}`}
                            />
                          </div>
                          <span className="mt-2 font-mono text-[11px] tabular-nums text-ink-muted">
                            {col.week}
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-ink">
                            {col.delivered}/{col.planned}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Workspace Footer CTA */}
          <div className="mt-7 flex flex-col gap-3 border-t border-rule pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-ink-muted">
              Sample workspace modeled on our real client governance cadence. Every engagement gets
              dedicated access from Week 1.
            </p>
            <Button href={demoBriefHref} className="shrink-0">
              <span>Request a live walkthrough</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
