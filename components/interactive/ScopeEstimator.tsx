"use client";

import { useCallback, useMemo } from "react";
import { ArrowUpRight, Check, FileText, RotateCcw } from "lucide-react";
import { useCurrency } from "@/components/layout/CurrencyProvider";
import { CurrencyToggle } from "@/components/layout/CurrencyToggle";
import {
  type BriefScopeState,
  type BudgetBucket,
  type ContactServiceKey,
  type ScopePace,
  type ScopeTier,
  type TimelineBucket,
  useExecutiveBrief,
} from "@/components/layout/ExecutiveBriefProvider";
import { Button } from "@/components/ui/Button";

type CapabilityOption = {
  id: string;
  label: string;
  detail: string;
  contactService: ContactServiceKey;
  baseCost: number;
  baseWeeks: number;
};

const CAPABILITIES: readonly CapabilityOption[] = [
  {
    id: "web",
    label: "Web Application",
    detail: "Next.js, React, APIs & PostgreSQL",
    contactService: "web",
    baseCost: 8500,
    baseWeeks: 5,
  },
  {
    id: "mobile",
    label: "Mobile App (iOS & Android)",
    detail: "Flutter, React Native, or native",
    contactService: "mobile",
    baseCost: 11000,
    baseWeeks: 6,
  },
  {
    id: "uiux",
    label: "UI/UX Design System",
    detail: "Research, Figma prototype & tokens",
    contactService: "uiux",
    baseCost: 3500,
    baseWeeks: 2,
  },
  {
    id: "cloud",
    label: "Cloud & DevOps",
    detail: "AWS, CI/CD, containers & monitoring",
    contactService: "cloud",
    baseCost: 4200,
    baseWeeks: 2,
  },
  {
    id: "seo",
    label: "Technical SEO & GEO",
    detail: "Audit, schema, Core Web Vitals & content",
    contactService: "seo",
    baseCost: 2600,
    baseWeeks: 2,
  },
] as const;

const TIERS: readonly {
  id: ScopeTier;
  label: string;
  summary: string;
  costMultiplier: number;
  weekMultiplier: number;
}[] = [
  {
    id: "mvp",
    label: "Focused MVP",
    summary: "Core workflows ready for market validation and early revenue.",
    costMultiplier: 1,
    weekMultiplier: 1,
  },
  {
    id: "growth",
    label: "Growth Platform",
    summary: "Multi-role workflows, third-party billing, analytics, and scale readiness.",
    costMultiplier: 1.55,
    weekMultiplier: 1.35,
  },
  {
    id: "enterprise",
    label: "Enterprise System",
    summary: "High-availability architecture, compliance hardening, and legacy integrations.",
    costMultiplier: 2.3,
    weekMultiplier: 1.75,
  },
] as const;

function computeScopeSnapshot(
  selectedIds: string[],
  tier: ScopeTier,
  pace: ScopePace,
  includeRetainer: boolean,
  customized: boolean,
): BriefScopeState {
  const activeCaps = CAPABILITIES.filter((cap) => selectedIds.includes(cap.id));
  const safeCaps = activeCaps.length > 0 ? activeCaps : [CAPABILITIES[0]];
  const tierConfig = TIERS.find((item) => item.id === tier) ?? TIERS[1];

  const rawCost = safeCaps.reduce((sum, cap) => sum + cap.baseCost, 0);
  const rawWeeks = safeCaps.reduce((sum, cap) => sum + cap.baseWeeks, 0);

  const parallelFactor = safeCaps.length > 1 ? 0.78 : 1;
  const paceCostFactor = pace === "accelerated" ? 1.18 : 1;
  const paceWeekFactor = pace === "accelerated" ? 0.78 : 1;

  const minCostUsd = Math.max(5000, rawCost * tierConfig.costMultiplier * paceCostFactor * 0.9);
  const maxCostUsd = minCostUsd * 1.25;

  const minWeeks = Math.max(
    4,
    Math.round(rawWeeks * parallelFactor * tierConfig.weekMultiplier * paceWeekFactor),
  );
  const maxWeeks = minWeeks + Math.max(2, Math.round(minWeeks * 0.25));

  const recommendedModel =
    tier === "enterprise" || safeCaps.length >= 4
      ? "Dedicated delivery squad"
      : safeCaps.length === 1 && safeCaps[0].id === "seo"
        ? "Growth + SEO retainer"
        : "Fixed-scope project";

  const budgetBucket: BudgetBucket =
    maxCostUsd < 5500
      ? "under-5k"
      : maxCostUsd <= 16500
        ? "5k-15k"
        : maxCostUsd <= 42000
          ? "15k-40k"
          : "40k-plus";

  const timelineBucket: TimelineBucket =
    pace === "accelerated"
      ? "asap"
      : maxWeeks <= 9
        ? "1-2-months"
        : maxWeeks <= 24
          ? "3-6-months"
          : "flexible";

  return {
    selectedIds: safeCaps.map((c) => c.id),
    disciplines: safeCaps.map((c) => c.label),
    tier,
    tierLabel: tierConfig.label,
    pace,
    includeRetainer,
    minCostUsd,
    maxCostUsd,
    retainerUsd: 1500,
    minWeeks,
    maxWeeks,
    sprints: Math.max(2, Math.round(minWeeks / 2)),
    recommendedModel,
    primaryService: safeCaps[0]?.contactService ?? "web",
    budgetBucket,
    timelineBucket,
    customized,
  };
}

export function ScopeEstimator() {
  const { currency, config, formatFromUsd, formatCompactFromUsd } = useCurrency();
  const { brief, updateScope } = useExecutiveBrief();

  const { selectedIds, tier, pace, includeRetainer } = brief.scope;

  const commitScope = useCallback(
    (
      nextIds: string[],
      nextTier: ScopeTier,
      nextPace: ScopePace,
      nextRetainer: boolean,
      customized = true,
    ) => {
      updateScope(computeScopeSnapshot(nextIds, nextTier, nextPace, nextRetainer, customized));
    },
    [updateScope],
  );

  const toggleCapability = (id: string) => {
    const nextIds = selectedIds.includes(id)
      ? selectedIds.length > 1
        ? selectedIds.filter((item) => item !== id)
        : selectedIds
      : [...selectedIds, id];
    commitScope(nextIds, tier, pace, includeRetainer, true);
  };

  const setTier = (nextTier: ScopeTier) => {
    commitScope(selectedIds, nextTier, pace, includeRetainer, true);
  };

  const setPace = (nextPace: ScopePace) => {
    commitScope(selectedIds, tier, nextPace, includeRetainer, true);
  };

  const toggleRetainer = () => {
    commitScope(selectedIds, tier, pace, !includeRetainer, true);
  };

  const resetDefaults = () => {
    commitScope(["web", "uiux"], "growth", "standard", false, false);
  };

  const estimate = useMemo(() => {
    const snapshot = computeScopeSnapshot(
      selectedIds,
      tier,
      pace,
      includeRetainer,
      brief.scope.customized,
    );
    const activeCaps = CAPABILITIES.filter((cap) => snapshot.selectedIds.includes(cap.id));
    const formattedRange = `${formatFromUsd(snapshot.minCostUsd, { rounded: true })} – ${formatFromUsd(snapshot.maxCostUsd, { rounded: true })}`;
    const formattedRetainer = formatFromUsd(snapshot.retainerUsd, { rounded: true });
    const scopeSummary = [
      `Selected disciplines: ${snapshot.disciplines.join(", ")}.`,
      `Scope tier: ${snapshot.tierLabel}.`,
      `Delivery pace: ${snapshot.pace === "accelerated" ? "Accelerated squad" : "Standard cadence"}.`,
      `Estimated range (${currency}): ${formattedRange} (${snapshot.minWeeks}–${snapshot.maxWeeks} weeks).`,
      snapshot.includeRetainer
        ? `Interested in adding a post-launch Growth + SEO retainer (${formattedRetainer}+/mo).`
        : "",
    ]
      .filter(Boolean)
      .join(" ");

    const params = new URLSearchParams({
      service: snapshot.primaryService,
      budget: snapshot.budgetBucket,
      timeline: snapshot.timelineBucket,
      brief: scopeSummary,
    });

    return {
      activeCaps,
      tierLabel: snapshot.tierLabel,
      minCost: snapshot.minCostUsd,
      maxCost: snapshot.maxCostUsd,
      formattedRange,
      formattedRetainer,
      minWeeks: snapshot.minWeeks,
      maxWeeks: snapshot.maxWeeks,
      sprints: snapshot.sprints,
      recommendedModel: snapshot.recommendedModel,
      contactHref: `/contact?${params.toString()}`,
    };
  }, [selectedIds, tier, pace, includeRetainer, brief.scope.customized, currency, formatFromUsd]);

  return (
    <div className="rounded-md border border-rule bg-paper-raised">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule px-6 py-4 sm:px-8">
        <CurrencyToggle showLabel />
        <button
          type="button"
          onClick={resetDefaults}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset scope</span>
        </button>
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
        {/* Left Configuration Column */}
        <div className="space-y-8 lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">
              01. Select disciplines
            </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CAPABILITIES.map((cap) => {
              const active = selectedIds.includes(cap.id);
              return (
                <button
                  key={cap.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleCapability(cap.id)}
                  className={`flex items-start justify-between gap-3 border p-4 text-left transition-colors duration-150 ${
                    active
                      ? "border-gold bg-paper text-ink"
                      : "border-rule bg-transparent text-ink-muted hover:border-rule-strong hover:text-ink"
                  }`}
                >
                  <div>
                    <span className="block text-sm font-semibold text-ink">{cap.label}</span>
                    <span className="mt-1 block text-xs text-ink-muted">{cap.detail}</span>
                  </div>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-xs transition-colors ${
                      active
                        ? "border-gold bg-gold text-[#ffffff] dark:text-[#070b14]"
                        : "border-rule-strong"
                    }`}
                    aria-hidden="true"
                  >
                    {active ? <Check className="h-3.5 w-3.5" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-rule pt-7">
          <p className="text-xs font-semibold tracking-[0.1em] text-gold">02. Product complexity</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Product complexity">
            {TIERS.map((option) => {
              const active = tier === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTier(option.id)}
                  className={`border p-4 text-left transition-colors duration-150 ${
                    active
                      ? "border-gold bg-paper text-ink"
                      : "border-rule bg-transparent text-ink-muted hover:border-rule-strong"
                  }`}
                >
                  <span className="block text-sm font-semibold text-ink">{option.label}</span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-ink-muted">
                    {option.summary}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6 border-t border-rule pt-7 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">03. Delivery pace</p>
            <div className="mt-3 grid grid-cols-2 border border-rule bg-paper p-1">
              <button
                type="button"
                aria-pressed={pace === "standard"}
                onClick={() => setPace("standard")}
                className={`whitespace-nowrap px-3 py-2 text-xs font-semibold transition-colors ${
                  pace === "standard" ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                aria-pressed={pace === "accelerated"}
                onClick={() => setPace("accelerated")}
                className={`whitespace-nowrap px-3 py-2 text-xs font-semibold transition-colors ${
                  pace === "accelerated" ? "bg-gold text-[#ffffff] dark:text-[#070b14]" : "text-ink-muted hover:text-ink"
                }`}
              >
                Accelerated
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">04. Post-launch growth</p>
            <button
              type="button"
              aria-pressed={includeRetainer}
              onClick={toggleRetainer}
              className={`mt-3 flex w-full items-center justify-between border px-4 py-2.5 text-left text-xs font-semibold transition-colors ${
                includeRetainer
                  ? "border-gold bg-paper text-ink"
                  : "border-rule bg-transparent text-ink-muted hover:border-rule-strong hover:text-ink"
              }`}
            >
              <span>Add monthly SEO &amp; SLA retainer</span>
              <span className="font-mono tabular-nums text-gold">
                {includeRetainer ? "Included" : `+${formatCompactFromUsd(1500)}/mo`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Live Estimate Dossier */}
      <aside className="flex flex-col justify-between rounded-sm border border-rule bg-paper p-6 sm:p-7 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">Indicative Proposal</p>
            <span className="font-mono text-[11px] text-ink-muted">{currency}</span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-medium text-ink">
            {estimate.recommendedModel}
          </h3>

          <div className="mt-6 border-y border-rule py-5">
            <p className="text-xs text-ink-muted">Estimated investment range ({config.name})</p>
            <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink sm:text-3xl">
              {estimate.formattedRange}
            </p>
            {includeRetainer ? (
              <p className="mt-2 font-mono text-xs tabular-nums text-gold">
                + {estimate.formattedRetainer} / month post-launch Growth &amp; SEO retainer
              </p>
            ) : null}
            {currency !== "USD" ? (
              <p className="mt-2 font-mono text-[11px] tabular-nums text-ink-muted">
                Indicative rate · 1 USD ≈ {config.symbol}
                {config.rateFromUsd.toLocaleString("en-US")}
              </p>
            ) : null}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">Estimated timeline</dt>
              <dd className="mt-1 font-mono font-medium tabular-nums text-ink">
                {estimate.minWeeks}–{estimate.maxWeeks} weeks
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Sprint structure</dt>
              <dd className="mt-1 font-mono font-medium tabular-nums text-ink">
                ~{estimate.sprints} two-week sprints
              </dd>
            </div>
            <div className="col-span-2 border-t border-rule pt-4">
              <dt className="text-xs text-ink-muted">Included disciplines</dt>
              <dd className="mt-1.5 text-sm text-ink">
                {estimate.activeCaps.map((c) => c.label).join(" · ")}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 space-y-2.5 border-t border-rule pt-6">
          <Button href={estimate.contactHref} className="w-full">
            <span>Carry scope into project brief</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button href="/brief" variant="secondary" className="w-full">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export unified brief (Print / PDF)</span>
          </Button>
          <p className="pt-1 text-xs leading-relaxed text-ink-muted">
            Figures are directional planning estimates. We confirm exact milestones in a written
            proposal within 48 hours.
          </p>
        </div>
      </aside>
      </div>
    </div>
  );
}
