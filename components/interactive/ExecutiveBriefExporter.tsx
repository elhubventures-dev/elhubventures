"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Printer,
  RotateCcw,
} from "lucide-react";
import { useCurrency } from "@/components/layout/CurrencyProvider";
import { CurrencyToggle } from "@/components/layout/CurrencyToggle";
import { useExecutiveBrief } from "@/components/layout/ExecutiveBriefProvider";
import { Button } from "@/components/ui/Button";
import { HUBS, SITE_EMAIL } from "@/lib/site";

const KICKOFF_WINDOWS = [
  "Immediate (2–3 weeks)",
  "Next 30–60 days",
  "Next Quarter",
  "Exploratory / Budgeting",
] as const;

const QUARTERLY_RAMP = [
  { label: "Q1 (Month 3)", weight: 0.18 },
  { label: "Q2 (Month 6)", weight: 0.53 },
  { label: "Q3 (Month 9)", weight: 0.86 },
  { label: "Q4 (Month 12)", weight: 1.0 },
] as const;

const SEO_PACE_MULTIPLIERS: Record<string, { m12: number; cro: number }> = {
  steady: { m12: 1.85, cro: 0.08 },
  compounding: { m12: 2.9, cro: 0.15 },
  aggressive: { m12: 4.2, cro: 0.22 },
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(value));
}

export function ExecutiveBriefExporter() {
  const { currency, config, formatFromUsd, formatCompactFromUsd } = useCurrency();
  const { brief, customizedModuleCount, updateMeta, resetAll } = useExecutiveBrief();
  const [copied, setCopied] = useState(false);

  const { scope, techStack, seo, meta } = brief;

  const includedCount =
    Number(meta.includeScope) + Number(meta.includeTechStack) + Number(meta.includeSeo);

  const formattedDate = useMemo(() => {
    const source = brief.updatedAt ? new Date(brief.updatedAt) : new Date();
    try {
      return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(source);
    } catch {
      return "2026";
    }
  }, [brief.updatedAt]);

  const briefReferenceId = useMemo(() => {
    const scopeCode = scope.tier.slice(0, 3).toUpperCase();
    const stackCount = techStack.pinnedItems.length;
    const seoCode = seo.pace.slice(0, 3).toUpperCase();
    return `EHV-${scopeCode}-${stackCount}STK-${seoCode}-${currency}`;
  }, [scope.tier, techStack.pinnedItems.length, seo.pace, currency]);

  const scopeRangeFormatted = `${formatFromUsd(scope.minCostUsd, { rounded: true })} – ${formatFromUsd(scope.maxCostUsd, { rounded: true })}`;
  const scopeRetainerFormatted = formatFromUsd(scope.retainerUsd, { rounded: true });

  const quarterlyProjections = useMemo(() => {
    const paceProfile = SEO_PACE_MULTIPLIERS[seo.pace] ?? SEO_PACE_MULTIPLIERS.compounding;
    const baseLeadDecimal = seo.visitorToLeadRate / 100;
    const closeDecimal = seo.leadToCustomerRate / 100;

    return QUARTERLY_RAMP.map((q) => {
      const multiplier = 1 + (paceProfile.m12 - 1) * q.weight;
      const visitors = Math.round(seo.monthlyVisitors * multiplier);
      const croFactor = seo.includeCroUplift ? 1 + paceProfile.cro * q.weight : 1;
      const leads = visitors * baseLeadDecimal * croFactor;
      const revenueUsd = leads * closeDecimal * seo.averageDealValueUsd;
      return {
        label: q.label,
        visitors,
        leads: Math.round(leads),
        revenueUsd,
      };
    });
  }, [seo]);

  const markdownSummary = useMemo(() => {
    const lines: string[] = [
      `# ${meta.projectTitle.trim() || "EL-HUB VENTURES — Unified Executive Brief"}`,
      `Reference: ${briefReferenceId} | Date: ${formattedDate} | Currency: ${currency} (${config.name})`,
      `Prepared for: ${meta.preparedFor.trim() || "Executive Stakeholders"} | Sponsor: ${meta.preparedBy.trim() || "Project Lead"} | Target kickoff: ${meta.targetWindow}`,
      "",
    ];

    if (meta.includeScope) {
      lines.push("## 01. Scope & Commercial Estimate");
      lines.push(`- Recommended Engagement Model: ${scope.recommendedModel}`);
      lines.push(`- Product Complexity Tier: ${scope.tierLabel}`);
      lines.push(
        `- Delivery Pace: ${scope.pace === "accelerated" ? "Accelerated Squad" : "Standard Cadence"}`,
      );
      lines.push(`- Selected Disciplines: ${scope.disciplines.join(", ")}`);
      lines.push(
        `- Indicative Investment (${currency}): ${scopeRangeFormatted} (${scope.minWeeks}–${scope.maxWeeks} weeks · ~${scope.sprints} two-week sprints)`,
      );
      if (scope.includeRetainer) {
        lines.push(`- Post-Launch Growth & SEO Retainer: +${scopeRetainerFormatted}/month`);
      }
      lines.push("");
    }

    if (meta.includeTechStack) {
      lines.push("## 02. Pinned Technology Stack Architecture");
      if (techStack.pinnedItems.length > 0) {
        techStack.pinnedItems.forEach((item, idx) => {
          lines.push(
            `${idx + 1}. ${item.name} (${item.category}) — ${item.performance} | ${item.security} | Primary Hosting: ${item.primaryHosting} (${item.deliveryWeeks})`,
          );
        });
      } else {
        lines.push("- No specific frameworks pinned (open architecture recommendation requested).");
      }
      const activeConstraints = [
        techStack.filters.performance !== "All"
          ? `Performance: ${techStack.filters.performance}`
          : "",
        techStack.filters.security !== "All" ? `Security: ${techStack.filters.security}` : "",
        techStack.filters.hosting !== "All" ? `Hosting: ${techStack.filters.hosting}` : "",
      ].filter(Boolean);
      if (activeConstraints.length > 0) {
        lines.push(`- Matrix Constraints: ${activeConstraints.join(" | ")}`);
      }
      lines.push("");
    }

    if (meta.includeSeo) {
      lines.push("## 03. 12-Month SEO & Inbound Growth Targets");
      lines.push(`- Industry Baseline: ${seo.industryLabel} | Program Cadence: ${seo.paceLabel}`);
      lines.push(
        `- Current Baseline: ${formatNumber(seo.monthlyVisitors)} organic visitors/mo (${seo.visitorToLeadRate.toFixed(1)}% lead rate, ${seo.leadToCustomerRate}% close rate, ${formatFromUsd(seo.averageDealValueUsd)} avg. customer value)`,
      );
      lines.push(
        `- Month-12 Target: ${formatNumber(seo.month12Visitors)} visitors/mo (+${seo.trafficLiftPct}% lift) | ${formatFromUsd(seo.month12RevenueUsd)}/mo projected organic revenue`,
      );
      lines.push(
        `- 12-Month Cumulative Added Revenue: +${formatFromUsd(seo.cumulativeIncrementalRevenueUsd)} (~${formatNumber(seo.totalIncrementalLeads)} incremental leads · ${seo.roiMultiple.toFixed(1)}x est. ROI vs. ${formatFromUsd(seo.monthlyRetainerUsd)}/mo benchmark)`,
      );
      lines.push("");
    }

    if (meta.notes.trim()) {
      lines.push("## 04. Stakeholder Notes & Discovery Agenda");
      lines.push(meta.notes.trim());
      lines.push("");
    }

    lines.push("---");
    lines.push(
      `EL-HUB VENTURES · ${SITE_EMAIL} · 100% Client IP Ownership · Mutual NDA · OWASP ASVS / NDPR / GDPR / PIPEDA Aligned`,
    );

    return lines.join("\n");
  }, [
    briefReferenceId,
    formattedDate,
    currency,
    config.name,
    meta,
    scope,
    scopeRangeFormatted,
    scopeRetainerFormatted,
    techStack,
    seo,
    formatFromUsd,
  ]);

  const contactBriefHref = useMemo(() => {
    const condensedParts: string[] = [
      `Unified Executive Brief (${briefReferenceId} · ${currency}):`,
    ];

    if (meta.projectTitle.trim()) {
      condensedParts.push(`Initiative: ${meta.projectTitle.trim()}.`);
    }
    if (meta.preparedFor.trim()) {
      condensedParts.push(`Organization: ${meta.preparedFor.trim()}.`);
    }
    if (meta.includeScope) {
      condensedParts.push(
        `Scope: ${scope.disciplines.join(", ")} (${scope.tierLabel}, ${scopeRangeFormatted}, ${scope.minWeeks}–${scope.maxWeeks} wks${scope.includeRetainer ? `, +${scopeRetainerFormatted}/mo retainer` : ""}).`,
      );
    }
    if (meta.includeTechStack && techStack.pinnedItems.length > 0) {
      condensedParts.push(
        `Pinned Stack: ${techStack.pinnedItems.map((i) => i.name).join(" + ")}.`,
      );
    }
    if (meta.includeSeo) {
      condensedParts.push(
        `SEO 12-Mo Target (${seo.paceLabel}): ${formatNumber(seo.monthlyVisitors)} -> ${formatNumber(seo.month12Visitors)} visits/mo (+${seo.trafficLiftPct}%), +${formatFromUsd(seo.cumulativeIncrementalRevenueUsd)} projected added revenue.`,
      );
    }
    if (meta.notes.trim()) {
      condensedParts.push(`Notes: ${meta.notes.trim()}`);
    }

    const primaryService = meta.includeScope
      ? scope.primaryService
      : meta.includeTechStack && techStack.pinnedItems[0]
        ? techStack.pinnedItems[0].contactService
        : "seo";

    const params = new URLSearchParams({
      service: primaryService,
      budget: scope.budgetBucket,
      timeline: scope.timelineBucket,
      brief: condensedParts.join(" "),
    });

    return `/contact?${params.toString()}`;
  }, [
    briefReferenceId,
    currency,
    meta,
    scope,
    scopeRangeFormatted,
    scopeRetainerFormatted,
    techStack,
    seo,
    formatFromUsd,
  ]);

  const handlePrint = useCallback(() => {
    if (typeof window !== "undefined") {
      window.print();
    }
  }, []);

  const handleCopySummary = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(markdownSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback copy for restricted environments
      const area = document.createElement("textarea");
      area.value = markdownSummary;
      area.setAttribute("readonly", "");
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2600);
      } finally {
        document.body.removeChild(area);
      }
    }
  }, [markdownSummary]);

  const handleDownloadMarkdown = useCallback(() => {
    const slug = (meta.projectTitle.trim() || "elhub-executive-brief")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `${slug || "elhub-executive-brief"}-${dateStamp}.md`;

    const blob = new Blob([markdownSummary], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [markdownSummary, meta.projectTitle]);

  return (
    <div className="space-y-6">
      {/* Top Export & Currency Action Bar (Hidden in Print) */}
      <div className="flex flex-col gap-4 rounded-md border border-rule bg-paper-raised p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <CurrencyToggle showLabel />
          <span className="hidden h-4 w-px bg-rule sm:inline-block" aria-hidden="true" />
          <p className="font-mono text-xs tabular-nums text-ink-muted">
            {includedCount}/3 sections active
            <span aria-hidden="true"> · </span>
            {customizedModuleCount > 0
              ? `${customizedModuleCount} customized in session`
              : "baseline defaults loaded"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" onClick={handlePrint}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print / Save as PDF</span>
          </Button>
          <Button type="button" variant="secondary" onClick={handleCopySummary}>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? "Copied summary" : "Copy summary"}</span>
          </Button>
          <Button type="button" variant="secondary" onClick={handleDownloadMarkdown}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .md</span>
          </Button>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset all</span>
          </button>
        </div>
      </div>

      {/* Main Split: Configuration Sidebar (Screen Only) + Printable Dossier Sheet */}
      <div className="grid gap-8 lg:grid-cols-12 print:block">
        {/* Left Customization Controls */}
        <aside className="space-y-6 lg:col-span-4 print:hidden">
          {/* Stakeholder Metadata Card */}
          <div className="rounded-md border border-rule bg-paper-raised p-6">
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">
              01. Stakeholder details
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Personalize the masthead before printing to PDF or sharing with internal decision-makers.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="brief-project-title" className="block text-xs font-medium text-ink">
                  Initiative or project title
                </label>
                <input
                  id="brief-project-title"
                  type="text"
                  value={meta.projectTitle}
                  onChange={(e) => updateMeta({ projectTitle: e.target.value })}
                  placeholder="e.g. Regional Payments & Customer Portal"
                  className="mt-1.5 w-full rounded-sm border border-rule bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-prepared-for" className="block text-xs font-medium text-ink">
                  Prepared for (Organization)
                </label>
                <input
                  id="brief-prepared-for"
                  type="text"
                  value={meta.preparedFor}
                  onChange={(e) => updateMeta({ preparedFor: e.target.value })}
                  placeholder="e.g. Meridian Financial Group"
                  className="mt-1.5 w-full rounded-sm border border-rule bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-prepared-by" className="block text-xs font-medium text-ink">
                  Prepared by (Name &amp; role)
                </label>
                <input
                  id="brief-prepared-by"
                  type="text"
                  value={meta.preparedBy}
                  onChange={(e) => updateMeta({ preparedBy: e.target.value })}
                  placeholder="e.g. Adaobi Nwosu, VP Engineering"
                  className="mt-1.5 w-full rounded-sm border border-rule bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-target-window" className="block text-xs font-medium text-ink">
                  Target kickoff window
                </label>
                <select
                  id="brief-target-window"
                  value={meta.targetWindow}
                  onChange={(e) => updateMeta({ targetWindow: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-gold focus:outline-none"
                >
                  {KICKOFF_WINDOWS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="brief-notes" className="block text-xs font-medium text-ink">
                  Executive notes &amp; call agenda
                </label>
                <textarea
                  id="brief-notes"
                  rows={3}
                  value={meta.notes}
                  onChange={(e) => updateMeta({ notes: e.target.value })}
                  placeholder="Add regulatory constraints (NDPR, GDPR, PIPEDA), legacy integrations, or questions for the discovery call..."
                  className="mt-1.5 w-full rounded-sm border border-rule bg-paper px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Module Selector & Direct Edit Links */}
          <div className="rounded-md border border-rule bg-paper-raised p-6">
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">
              02. Included calculator modules
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Toggle sections on or off for your PDF, or jump back into any tool to adjust inputs.
            </p>

            <div className="mt-5 divide-y divide-rule border-t border-rule">
              {/* Scope Module */}
              <div className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    aria-pressed={meta.includeScope}
                    onClick={() => updateMeta({ includeScope: !meta.includeScope })}
                    className="flex items-start gap-3 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                        meta.includeScope
                          ? "border-gold bg-gold text-[#ffffff] dark:text-[#070b14]"
                          : "border-rule-strong bg-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      {meta.includeScope ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <div>
                      <span className="block text-xs font-semibold text-ink">
                        Scope &amp; Commercial Estimate
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] tabular-nums text-ink-muted">
                        {scope.tierLabel} · {scope.disciplines.length} tracks ·{" "}
                        {scope.customized ? "Customized" : "Baseline"}
                      </span>
                    </div>
                  </button>
                </div>
                <Link
                  href="/#scope-estimator"
                  className="mt-2.5 ml-7 inline-flex items-center gap-1 text-[11px] font-semibold text-gold hover:underline underline-offset-4"
                >
                  <span>Edit in Scope Estimator</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              {/* Tech Stack Module */}
              <div className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    aria-pressed={meta.includeTechStack}
                    onClick={() => updateMeta({ includeTechStack: !meta.includeTechStack })}
                    className="flex items-start gap-3 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                        meta.includeTechStack
                          ? "border-gold bg-gold text-[#ffffff] dark:text-[#070b14]"
                          : "border-rule-strong bg-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      {meta.includeTechStack ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <div>
                      <span className="block text-xs font-semibold text-ink">
                        Pinned Tech Stack Blueprint
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] tabular-nums text-ink-muted">
                        {techStack.pinnedItems.length}/3 stacks pinned ·{" "}
                        {techStack.customized ? "Customized" : "Baseline"}
                      </span>
                    </div>
                  </button>
                </div>
                <Link
                  href="/services#tech-stack-matrix"
                  className="mt-2.5 ml-7 inline-flex items-center gap-1 text-[11px] font-semibold text-gold hover:underline underline-offset-4"
                >
                  <span>Edit in Tech Stack Matrix</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              {/* SEO Module */}
              <div className="pt-4">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    aria-pressed={meta.includeSeo}
                    onClick={() => updateMeta({ includeSeo: !meta.includeSeo })}
                    className="flex items-start gap-3 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                        meta.includeSeo
                          ? "border-gold bg-gold text-[#ffffff] dark:text-[#070b14]"
                          : "border-rule-strong bg-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      {meta.includeSeo ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <div>
                      <span className="block text-xs font-semibold text-ink">
                        12-Month SEO Growth Model
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] tabular-nums text-ink-muted">
                        {seo.industryLabel} · {seo.paceLabel} ·{" "}
                        {seo.customized ? "Customized" : "Baseline"}
                      </span>
                    </div>
                  </button>
                </div>
                <Link
                  href="/#seo-calculator"
                  className="mt-2.5 ml-7 inline-flex items-center gap-1 text-[11px] font-semibold text-gold hover:underline underline-offset-4"
                >
                  <span>Edit in SEO Growth Calculator</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Direct Discovery Call Attachment Card */}
          <div className="rounded-md border border-rule bg-paper-raised p-6">
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">
              03. Attach to discovery call
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Send this combined brief directly into our project inquiry form and book a live
              architecture call with our engineering leads.
            </p>
            <div className="mt-4">
              <Button href={contactBriefHref} className="w-full">
                <span>Attach brief &amp; book call</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </aside>

        {/* Right Live Printable Executive Brief Document Sheet */}
        <article
          aria-label="Unified Executive Brief Preview"
          className="executive-brief-sheet rounded-md border border-rule bg-paper-raised p-6 sm:p-10 lg:col-span-8 print:col-span-12 print:rounded-none print:border-0 print:p-0"
        >
          {/* Document Masthead */}
          <header className="flex flex-col justify-between gap-6 border-b border-rule pb-7 sm:flex-row sm:items-start">
            <div>
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 36 36"
                  className="h-7 w-7 shrink-0"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6.5 1.5H29.5L34.5 6.5V29.5L29.5 34.5H6.5L1.5 29.5V6.5L6.5 1.5Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    className="text-rule-strong"
                  />
                  <path
                    d="M15.5 10.5H8.5V25.5H15.5M8.5 18H14"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="square"
                    className="text-ink"
                  />
                  <path
                    d="M19.5 10.5V25.5M27.5 10.5V25.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="square"
                    className="text-ink"
                  />
                  <path
                    d="M14 18H27.5"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="square"
                    className="text-gold"
                  />
                </svg>
                <span className="font-display text-sm font-semibold tracking-[0.06em] text-ink">
                  EL-HUB VENTURES
                </span>
              </div>

              <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
                {meta.projectTitle.trim() || "Unified Engineering & Growth Executive Brief"}
              </h2>

              <p className="mt-2 text-xs text-ink-muted">
                <span>
                  Prepared for{" "}
                  <strong className="font-semibold text-ink">
                    {meta.preparedFor.trim() || "Executive Stakeholders"}
                  </strong>
                </span>
                {meta.preparedBy.trim() ? (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>Sponsor: {meta.preparedBy.trim()}</span>
                  </>
                ) : null}
                <span aria-hidden="true"> · </span>
                <span>Target kickoff: {meta.targetWindow}</span>
              </p>
            </div>

            <div className="shrink-0 text-left font-mono text-[11px] tabular-nums text-ink-muted sm:text-right">
              <p className="font-semibold text-gold">{briefReferenceId}</p>
              <p className="mt-1">Issued: {formattedDate}</p>
              <p className="mt-0.5">
                Currency: {currency} ({config.name})
              </p>
              <p className="mt-0.5">Abuja HQ · Canada · UK · Cameroon</p>
            </div>
          </header>

          {/* 4-Metric Executive Summary Strip */}
          <section
            aria-label="Executive summary metrics"
            className="mt-6 grid grid-cols-2 divide-y divide-rule border-b border-rule pb-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          >
            <div className="pb-4 pr-3 sm:pb-0">
              <p className="text-[11px] text-ink-muted">Indicative investment</p>
              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-ink">
                {meta.includeScope ? scopeRangeFormatted : "Excluded"}
              </p>
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                {meta.includeScope ? scope.tierLabel : "Scope section off"}
              </p>
            </div>

            <div className="pb-4 pl-3 sm:px-4 sm:pb-0">
              <p className="text-[11px] text-ink-muted">Estimated cadence</p>
              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-ink">
                {meta.includeScope ? `${scope.minWeeks}–${scope.maxWeeks} wks` : "—"}
              </p>
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                {meta.includeScope ? `~${scope.sprints} two-week sprints` : "Scope section off"}
              </p>
            </div>

            <div className="pt-4 pr-3 sm:px-4 sm:pt-0">
              <p className="text-[11px] text-ink-muted">Pinned architecture</p>
              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-ink">
                {meta.includeTechStack ? `${techStack.pinnedItems.length} core stacks` : "Excluded"}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                {meta.includeTechStack && techStack.pinnedItems.length > 0
                  ? techStack.pinnedItems.map((i) => i.name.split(" ")[0]).join(" · ")
                  : "Open advisory"}
              </p>
            </div>

            <div className="pl-3 pt-4 sm:pl-4 sm:pt-0">
              <p className="text-[11px] text-ink-muted">12-mo SEO revenue lift</p>
              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-gold">
                {meta.includeSeo
                  ? `+${formatCompactFromUsd(seo.cumulativeIncrementalRevenueUsd)}`
                  : "Excluded"}
              </p>
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                {meta.includeSeo ? `+${seo.trafficLiftPct}% M12 traffic` : "SEO section off"}
              </p>
            </div>
          </section>

          {includedCount === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-lg font-medium text-ink">
                No brief sections are currently selected.
              </p>
              <p className="mt-2 text-xs text-ink-muted">
                Enable at least one module in the left panel to populate your executive brief.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-9">
              {/* SECTION 01: SCOPE & COMMERCIAL INVESTMENT */}
              {meta.includeScope ? (
                <section className="print-section-avoid">
                  <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-2.5">
                    <h3 className="font-display text-lg font-semibold text-ink">
                      01. Scope &amp; Commercial Estimate
                    </h3>
                    <span className="font-mono text-[11px] tabular-nums text-gold">
                      {scope.recommendedModel}
                    </span>
                  </div>

                  <dl className="mt-4 grid gap-x-6 gap-y-4 text-xs sm:grid-cols-3">
                    <div>
                      <dt className="text-ink-muted">Complexity tier</dt>
                      <dd className="mt-1 font-semibold text-ink">{scope.tierLabel}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Delivery pace</dt>
                      <dd className="mt-1 font-semibold text-ink">
                        {scope.pace === "accelerated" ? "Accelerated Squad" : "Standard Cadence"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Timeline &amp; sprint cadence</dt>
                      <dd className="mt-1 font-mono font-semibold tabular-nums text-ink">
                        {scope.minWeeks}–{scope.maxWeeks} weeks (~{scope.sprints} sprints)
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-ink-muted">Included engineering disciplines</dt>
                      <dd className="mt-1 font-medium text-ink">
                        {scope.disciplines.join(" · ")}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Indicative investment ({currency})</dt>
                      <dd className="mt-1 font-mono font-semibold tabular-nums text-gold">
                        {scopeRangeFormatted}
                      </dd>
                      {scope.includeRetainer ? (
                        <dd className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                          + {scopeRetainerFormatted}/mo Growth &amp; SLA retainer
                        </dd>
                      ) : null}
                    </div>
                  </dl>

                  {currency !== "USD" ? (
                    <p className="mt-4 font-mono text-[11px] tabular-nums text-ink-muted">
                      Currency conversion reference: 1 USD ≈ {config.symbol}
                      {config.rateFromUsd.toLocaleString("en-US")} ({config.name}). Final milestone
                      invoicing is confirmed in writing within 48 hours.
                    </p>
                  ) : null}
                </section>
              ) : null}

              {/* SECTION 02: PINNED TECHNOLOGY STACK BLUEPRINT */}
              {meta.includeTechStack ? (
                <section className="print-section-avoid">
                  <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-2.5">
                    <h3 className="font-display text-lg font-semibold text-ink">
                      02. Pinned Technology Stack Blueprint
                    </h3>
                    <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                      {techStack.pinnedItems.length} of 3 slots selected
                    </span>
                  </div>

                  {techStack.pinnedItems.length > 0 ? (
                    <div className="mt-4 overflow-x-auto border border-rule">
                      <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                        <thead className="border-b border-rule bg-paper text-ink-muted">
                          <tr>
                            <th className="px-3.5 py-2.5 font-semibold text-ink">Framework</th>
                            <th className="px-3.5 py-2.5 font-semibold text-ink">Performance</th>
                            <th className="px-3.5 py-2.5 font-semibold text-ink">Security Rating</th>
                            <th className="px-3.5 py-2.5 font-semibold text-ink">Hosting</th>
                            <th className="px-3.5 py-2.5 text-right font-semibold text-ink">Build</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-rule">
                          {techStack.pinnedItems.map((item) => (
                            <tr key={item.id}>
                              <td className="px-3.5 py-3 align-top">
                                <p className="font-semibold text-ink">{item.name}</p>
                                <p className="mt-0.5 text-[11px] text-ink-muted">{item.category}</p>
                              </td>
                              <td className="px-3.5 py-3 align-top">
                                <p className="font-medium text-ink">{item.performance}</p>
                                <p className="mt-0.5 text-[11px] text-ink-muted">
                                  {item.performanceNote}
                                </p>
                              </td>
                              <td className="px-3.5 py-3 align-top">
                                <p className="font-medium text-ink">{item.security}</p>
                                <p className="mt-0.5 text-[11px] text-ink-muted">
                                  {item.securityControls}
                                </p>
                              </td>
                              <td className="px-3.5 py-3 align-top text-ink">
                                {item.primaryHosting}
                              </td>
                              <td className="px-3.5 py-3 text-right align-top font-mono tabular-nums text-ink-muted">
                                {item.deliveryWeeks}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs leading-relaxed text-ink-muted">
                      No specific stacks are pinned. EL-HUB architects will propose an optimal
                      production stack aligned to your scope tier and compliance requirements.
                    </p>
                  )}

                  {techStack.filters.performance !== "All" ||
                  techStack.filters.security !== "All" ||
                  techStack.filters.hosting !== "All" ? (
                    <p className="mt-3 text-[11px] text-ink-muted">
                      <strong className="font-semibold text-ink">Active matrix constraints:</strong>{" "}
                      {[
                        techStack.filters.performance !== "All"
                          ? `Performance: ${techStack.filters.performance}`
                          : "",
                        techStack.filters.security !== "All"
                          ? `Security: ${techStack.filters.security}`
                          : "",
                        techStack.filters.hosting !== "All"
                          ? `Hosting: ${techStack.filters.hosting}`
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}
                </section>
              ) : null}

              {/* SECTION 03: 12-MONTH SEO & INBOUND GROWTH MODEL */}
              {meta.includeSeo ? (
                <section className="print-section-avoid">
                  <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-2.5">
                    <h3 className="font-display text-lg font-semibold text-ink">
                      03. 12-Month SEO &amp; Traffic Growth Projection
                    </h3>
                    <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                      {seo.industryLabel} · {seo.paceLabel} Program
                    </span>
                  </div>

                  {/* Funnel Inputs & Headline Forecast */}
                  <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-4">
                    <div>
                      <dt className="text-ink-muted">Baseline monthly traffic</dt>
                      <dd className="mt-1 font-mono font-semibold tabular-nums text-ink">
                        {formatNumber(seo.monthlyVisitors)} / mo
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Month-12 traffic target</dt>
                      <dd className="mt-1 font-mono font-semibold tabular-nums text-gold">
                        {formatNumber(seo.month12Visitors)} / mo (+{seo.trafficLiftPct}%)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Funnel unit economics</dt>
                      <dd className="mt-1 font-mono font-medium tabular-nums text-ink">
                        {seo.visitorToLeadRate.toFixed(1)}% lead · {seo.leadToCustomerRate}% close
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Avg. customer value</dt>
                      <dd className="mt-1 font-mono font-semibold tabular-nums text-ink">
                        {formatFromUsd(seo.averageDealValueUsd)}
                      </dd>
                    </div>
                  </dl>

                  {/* Quarterly Compounding Trajectory Table */}
                  <div className="mt-4 overflow-x-auto border border-rule">
                    <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                      <thead className="border-b border-rule bg-paper text-ink-muted">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold text-ink">Milestone</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold text-ink">
                            Monthly Visitors
                          </th>
                          <th className="px-3.5 py-2.5 text-right font-semibold text-ink">
                            Monthly Leads
                          </th>
                          <th className="px-3.5 py-2.5 text-right font-semibold text-ink">
                            Projected Monthly Revenue
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-rule font-mono tabular-nums">
                        {quarterlyProjections.map((row) => (
                          <tr key={row.label}>
                            <td className="px-3.5 py-2.5 font-sans font-medium text-ink">
                              {row.label}
                            </td>
                            <td className="px-3.5 py-2.5 text-right text-ink">
                              {formatNumber(row.visitors)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right text-ink-muted">
                              {formatNumber(row.leads)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-semibold text-ink">
                              {formatFromUsd(row.revenueUsd)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>
                      Program benchmark:{" "}
                      <strong className="font-mono font-semibold tabular-nums text-ink">
                        {formatFromUsd(seo.monthlyRetainerUsd)}/mo
                      </strong>{" "}
                      ({seo.includeCroUplift ? "with intent-aligned CRO uplift" : "traffic lift only"})
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-gold">
                      12-mo added revenue: +{formatFromUsd(seo.cumulativeIncrementalRevenueUsd)} (
                      {seo.roiMultiple.toFixed(1)}x est. ROI)
                    </span>
                  </div>
                </section>
              ) : null}

              {/* SECTION 04: STAKEHOLDER NOTES & GOVERNANCE ASSURANCES */}
              <section className="print-section-avoid border-t border-rule pt-6">
                <h3 className="font-display text-lg font-semibold text-ink">
                  {meta.notes.trim()
                    ? "04. Stakeholder Notes & Commercial Governance"
                    : "04. Commercial Governance & Next Steps"}
                </h3>

                {meta.notes.trim() ? (
                  <div className="mt-3 border border-rule bg-paper p-4 text-xs leading-relaxed text-ink whitespace-pre-line">
                    {meta.notes.trim()}
                  </div>
                ) : null}

                <div className="mt-4 grid gap-4 text-xs text-ink-muted sm:grid-cols-3">
                  <div>
                    <p className="font-semibold text-ink">100% Client IP &amp; Mutual NDA</p>
                    <p className="mt-1 leading-relaxed">
                      Full source code, cloud infrastructure, and design assets assign to you on
                      milestone completion. Mutual NDA executed prior to discovery.
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-ink">Security &amp; Regional Compliance</p>
                    <p className="mt-1 leading-relaxed">
                      Engineered to OWASP ASVS standards with region-pinned cloud residency for
                      NDPR/NDPA, UK &amp; EU GDPR, and PIPEDA.
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-ink">48-Hour Architecture Proposal</p>
                    <p className="mt-1 leading-relaxed">
                      Share this PDF with stakeholders or attach it to a discovery call to receive a
                      fixed milestone schedule within 48 business hours.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* Document Footer */}
          <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-rule pt-5 text-[11px] text-ink-muted sm:flex-row sm:items-center">
            <p>
              <strong className="font-semibold text-ink">EL-HUB VENTURES</strong> · {SITE_EMAIL} ·{" "}
              {HUBS.map((h) => h.city).join(" / ")}
            </p>
            <p className="font-mono tabular-nums">
              Directional planning brief · elhubventures.com/brief
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
}
