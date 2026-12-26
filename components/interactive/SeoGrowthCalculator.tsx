"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowUpRight, BarChart3, FileText, RotateCcw, Table2 } from "lucide-react";
import { useCurrency } from "@/components/layout/CurrencyProvider";
import { CurrencyToggle } from "@/components/layout/CurrencyToggle";
import {
  type BriefSeoState,
  useExecutiveBrief,
} from "@/components/layout/ExecutiveBriefProvider";
import { Button } from "@/components/ui/Button";

type GrowthPace = "steady" | "compounding" | "aggressive";
type ChartMetric = "visitors" | "revenue";
type DisplayMode = "chart" | "table";

type IndustryPreset = {
  id: string;
  label: string;
  monthlyVisitors: number;
  visitorToLeadRate: number;
  leadToCustomerRate: number;
  averageDealValue: number;
};

type PaceConfig = {
  id: GrowthPace;
  label: string;
  summary: string;
  month12Multiplier: number;
  croUplift: number;
  monthlyRetainer: number;
  budgetBucket: "under-5k" | "5k-15k" | "15k-40k" | "40k-plus";
};

type MonthlyProjection = {
  month: number;
  label: string;
  baselineVisitors: number;
  projectedVisitors: number;
  incrementalVisitors: number;
  effectiveConversionRate: number;
  projectedLeads: number;
  incrementalLeads: number;
  projectedCustomers: number;
  baselineRevenue: number;
  projectedRevenue: number;
  incrementalRevenue: number;
  cumulativeIncrementalRevenue: number;
};

const INDUSTRY_PRESETS: readonly IndustryPreset[] = [
  {
    id: "saas",
    label: "B2B SaaS",
    monthlyVisitors: 4500,
    visitorToLeadRate: 2.4,
    leadToCustomerRate: 18,
    averageDealValue: 3200,
  },
  {
    id: "ecommerce",
    label: "E-Commerce",
    monthlyVisitors: 12000,
    visitorToLeadRate: 3.0,
    leadToCustomerRate: 45,
    averageDealValue: 260,
  },
  {
    id: "fintech",
    label: "Fintech & Enterprise",
    monthlyVisitors: 6000,
    visitorToLeadRate: 1.8,
    leadToCustomerRate: 15,
    averageDealValue: 6500,
  },
  {
    id: "services",
    label: "Advisory & Services",
    monthlyVisitors: 2500,
    visitorToLeadRate: 3.2,
    leadToCustomerRate: 22,
    averageDealValue: 2400,
  },
] as const;

const PACE_OPTIONS: readonly PaceConfig[] = [
  {
    id: "steady",
    label: "Steady",
    summary: "Technical fixes, schema, and core page optimization.",
    month12Multiplier: 1.85,
    croUplift: 0.08,
    monthlyRetainer: 1500,
    budgetBucket: "5k-15k",
  },
  {
    id: "compounding",
    label: "Compounding",
    summary: "Technical SEO, GEO clusters, and commercial landing pages.",
    month12Multiplier: 2.9,
    croUplift: 0.15,
    monthlyRetainer: 2500,
    budgetBucket: "15k-40k",
  },
  {
    id: "aggressive",
    label: "Multi-Market",
    summary: "Full technical architecture, regional SEO, and authority sprints.",
    month12Multiplier: 4.2,
    croUplift: 0.22,
    monthlyRetainer: 4500,
    budgetBucket: "40k-plus",
  },
] as const;

// Realistic SEO compounding curve: crawl & technical fixes in M1-M3,
// indexation & cluster traction in M4-M8, compounding authority in M9-M12.
const SEO_RAMP_WEIGHTS = [
  0.04, 0.1, 0.18, 0.28, 0.4, 0.53, 0.66, 0.77, 0.86, 0.93, 0.97, 1.0,
] as const;

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function formatCompactNumber(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 10_000) return `${Math.round(value / 1_000)}k`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return String(Math.round(value));
}

function clamp(value: number, min: number, max: number) {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function buildSeoSnapshot(
  input: {
    activePreset: string;
    monthlyVisitors: number;
    visitorToLeadRate: number;
    leadToCustomerRate: number;
    averageDealValueUsd: number;
    pace: GrowthPace;
    includeCroUplift: boolean;
  },
  customized: boolean,
): { snapshot: BriefSeoState; months: MonthlyProjection[]; paceConfig: PaceConfig } {
  const paceConfig = PACE_OPTIONS.find((item) => item.id === input.pace) ?? PACE_OPTIONS[1];
  const presetLabel =
    INDUSTRY_PRESETS.find((item) => item.id === input.activePreset)?.label ?? "Custom Funnel";

  const baseLeadDecimal = input.visitorToLeadRate / 100;
  const closeDecimal = input.leadToCustomerRate / 100;
  const baselineRevenuePerMonth =
    input.monthlyVisitors * baseLeadDecimal * closeDecimal * input.averageDealValueUsd;

  let cumulativeIncrementalRevenue = 0;
  let totalIncrementalVisitors = 0;
  let totalIncrementalLeads = 0;

  const months: MonthlyProjection[] = SEO_RAMP_WEIGHTS.map((weight, idx) => {
    const month = idx + 1;
    const multiplier = 1 + (paceConfig.month12Multiplier - 1) * weight;
    const projectedVisitors = Math.round(input.monthlyVisitors * multiplier);
    const incrementalVisitors = Math.max(0, projectedVisitors - input.monthlyVisitors);

    const croFactor = input.includeCroUplift ? 1 + paceConfig.croUplift * weight : 1;
    const effectiveLeadDecimal = baseLeadDecimal * croFactor;

    const baselineLeads = input.monthlyVisitors * baseLeadDecimal;
    const projectedLeads = projectedVisitors * effectiveLeadDecimal;
    const incrementalLeads = Math.max(0, projectedLeads - baselineLeads);

    const projectedCustomers = projectedLeads * closeDecimal;
    const projectedRevenue = projectedCustomers * input.averageDealValueUsd;
    const incrementalRevenue = Math.max(0, projectedRevenue - baselineRevenuePerMonth);

    cumulativeIncrementalRevenue += incrementalRevenue;
    totalIncrementalVisitors += incrementalVisitors;
    totalIncrementalLeads += incrementalLeads;

    return {
      month,
      label: `M${month}`,
      baselineVisitors: input.monthlyVisitors,
      projectedVisitors,
      incrementalVisitors,
      effectiveConversionRate: effectiveLeadDecimal * 100,
      projectedLeads,
      incrementalLeads,
      projectedCustomers,
      baselineRevenue: baselineRevenuePerMonth,
      projectedRevenue,
      incrementalRevenue,
      cumulativeIncrementalRevenue,
    };
  });

  const month12 = months[months.length - 1];
  const annualRetainerCost = paceConfig.monthlyRetainer * 12;
  const roiMultiple =
    annualRetainerCost > 0 ? cumulativeIncrementalRevenue / annualRetainerCost : 0;
  const trafficLiftPct =
    input.monthlyVisitors > 0
      ? Math.round(((month12.projectedVisitors - input.monthlyVisitors) / input.monthlyVisitors) * 100)
      : 0;

  return {
    paceConfig,
    months,
    snapshot: {
      activePreset: input.activePreset,
      industryLabel: presetLabel,
      monthlyVisitors: input.monthlyVisitors,
      visitorToLeadRate: input.visitorToLeadRate,
      leadToCustomerRate: input.leadToCustomerRate,
      averageDealValueUsd: input.averageDealValueUsd,
      pace: input.pace,
      paceLabel: paceConfig.label,
      monthlyRetainerUsd: paceConfig.monthlyRetainer,
      includeCroUplift: input.includeCroUplift,
      month12Visitors: month12.projectedVisitors,
      trafficLiftPct,
      totalIncrementalVisitors,
      totalIncrementalLeads,
      baselineRevenuePerMonthUsd: baselineRevenuePerMonth,
      month12RevenueUsd: month12.projectedRevenue,
      cumulativeIncrementalRevenueUsd: cumulativeIncrementalRevenue,
      roiMultiple,
      customized,
    },
  };
}

export function SeoGrowthCalculator({
  showServiceLink = false,
}: {
  showServiceLink?: boolean;
}) {
  const {
    currency,
    config,
    convertFromUsd,
    convertToUsd,
    formatFromUsd,
    formatCompactFromUsd,
  } = useCurrency();
  const { brief, updateSeo } = useExecutiveBrief();
  const defaultPreset = INDUSTRY_PRESETS[0];

  const {
    activePreset,
    monthlyVisitors,
    visitorToLeadRate,
    leadToCustomerRate,
    averageDealValueUsd: averageDealValue,
    pace,
    includeCroUplift,
  } = brief.seo;

  const [metric, setMetric] = useState<ChartMetric>("visitors");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("chart");
  const [selectedMonth, setSelectedMonth] = useState<number>(12);

  const commitSeo = useCallback(
    (
      patch: Partial<{
        activePreset: string;
        monthlyVisitors: number;
        visitorToLeadRate: number;
        leadToCustomerRate: number;
        averageDealValueUsd: number;
        pace: GrowthPace;
        includeCroUplift: boolean;
      }>,
      customized = true,
    ) => {
      const merged = {
        activePreset,
        monthlyVisitors,
        visitorToLeadRate,
        leadToCustomerRate,
        averageDealValueUsd: averageDealValue,
        pace,
        includeCroUplift,
        ...patch,
      };
      const { snapshot } = buildSeoSnapshot(merged, customized);
      updateSeo(snapshot);
    },
    [
      activePreset,
      monthlyVisitors,
      visitorToLeadRate,
      leadToCustomerRate,
      averageDealValue,
      pace,
      includeCroUplift,
      updateSeo,
    ],
  );

  const applyPreset = (preset: IndustryPreset) => {
    commitSeo(
      {
        activePreset: preset.id,
        monthlyVisitors: preset.monthlyVisitors,
        visitorToLeadRate: preset.visitorToLeadRate,
        leadToCustomerRate: preset.leadToCustomerRate,
        averageDealValueUsd: preset.averageDealValue,
      },
      true,
    );
  };

  const resetDefaults = () => {
    commitSeo(
      {
        activePreset: defaultPreset.id,
        monthlyVisitors: defaultPreset.monthlyVisitors,
        visitorToLeadRate: defaultPreset.visitorToLeadRate,
        leadToCustomerRate: defaultPreset.leadToCustomerRate,
        averageDealValueUsd: defaultPreset.averageDealValue,
        pace: "compounding",
        includeCroUplift: true,
      },
      false,
    );
    setMetric("visitors");
    setDisplayMode("chart");
    setSelectedMonth(12);
  };

  const projection = useMemo(() => {
    const { paceConfig, months, snapshot } = buildSeoSnapshot(
      {
        activePreset,
        monthlyVisitors,
        visitorToLeadRate,
        leadToCustomerRate,
        averageDealValueUsd: averageDealValue,
        pace,
        includeCroUplift,
      },
      brief.seo.customized,
    );
    const baselineRevenuePerMonth = snapshot.baselineRevenuePerMonthUsd;
    const cumulativeIncrementalRevenue = snapshot.cumulativeIncrementalRevenueUsd;
    const totalIncrementalVisitors = snapshot.totalIncrementalVisitors;
    const totalIncrementalLeads = snapshot.totalIncrementalLeads;
    const totalProjectedRevenue = months.reduce((sum, m) => sum + m.projectedRevenue, 0);
    const totalBaselineRevenue = baselineRevenuePerMonth * 12;

    const month12 = months[months.length - 1];
    const annualRetainerCost = paceConfig.monthlyRetainer * 12;
    const roiMultiple =
      annualRetainerCost > 0 ? cumulativeIncrementalRevenue / annualRetainerCost : 0;
    const trafficLiftPct =
      monthlyVisitors > 0
        ? Math.round(((month12.projectedVisitors - monthlyVisitors) / monthlyVisitors) * 100)
        : 0;

    const briefSummary = [
      `SEO & Traffic Growth Projection (12-Month Model · ${currency}):`,
      `Baseline: ${formatNumber(monthlyVisitors)} monthly organic visitors (${visitorToLeadRate.toFixed(1)}% lead rate, ${leadToCustomerRate}% close rate, ${formatFromUsd(averageDealValue)} avg. deal).`,
      `Selected program pace: ${paceConfig.label} (${formatFromUsd(paceConfig.monthlyRetainer)}/mo benchmark).`,
      `Target Month-12 traffic: ${formatNumber(month12.projectedVisitors)}/mo (+${trafficLiftPct}%).`,
      `Projected 12-month incremental revenue: ${formatFromUsd(cumulativeIncrementalRevenue)}.`,
    ].join(" ");

    const params = new URLSearchParams({
      service: "seo",
      budget: paceConfig.budgetBucket,
      timeline: "3-6-months",
      brief: briefSummary,
    });

    return {
      paceConfig,
      months,
      month12,
      baselineRevenuePerMonth,
      totalIncrementalVisitors,
      totalIncrementalLeads,
      totalProjectedRevenue,
      totalBaselineRevenue,
      cumulativeIncrementalRevenue,
      annualRetainerCost,
      roiMultiple,
      trafficLiftPct,
      contactHref: `/contact?${params.toString()}`,
    };
  }, [
    activePreset,
    monthlyVisitors,
    visitorToLeadRate,
    leadToCustomerRate,
    averageDealValue,
    pace,
    includeCroUplift,
    brief.seo.customized,
    currency,
    formatFromUsd,
  ]);

  const inspectedMonth =
    projection.months.find((m) => m.month === selectedMonth) ?? projection.month12;

  // Responsive SVG geometry for the 12-month projection chart
  const chart = useMemo(() => {
    const width = 680;
    const height = 276;
    const padLeft = 64;
    const padRight = 22;
    const padTop = 22;
    const padBottom = 38;
    const innerWidth = width - padLeft - padRight;
    const innerHeight = height - padTop - padBottom;

    const values = projection.months.map((m) =>
      metric === "visitors" ? m.projectedVisitors : m.projectedRevenue
    );
    const baselineValue =
      metric === "visitors" ? monthlyVisitors : projection.baselineRevenuePerMonth;

    const rawMax = Math.max(...values, baselineValue, 1);
    const yMax = rawMax * 1.12;

    const xForIndex = (idx: number) =>
      padLeft + (idx / Math.max(1, projection.months.length - 1)) * innerWidth;
    const yForValue = (val: number) =>
      padTop + innerHeight - clamp(val / yMax, 0, 1) * innerHeight;

    const points = projection.months.map((m, idx) => {
      const value = metric === "visitors" ? m.projectedVisitors : m.projectedRevenue;
      return {
        month: m.month,
        label: m.label,
        value,
        x: xForIndex(idx),
        y: yForValue(value),
      };
    });

    const linePath = points
      .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(" ");

    const baselineY = yForValue(baselineValue);
    const areaPath = [
      `M ${points[0].x.toFixed(1)} ${baselineY.toFixed(1)}`,
      ...points.map((pt) => `L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`),
      `L ${points[points.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)}`,
      "Z",
    ].join(" ");

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const val = yMax * ratio;
      return {
        val,
        y: yForValue(val),
        label:
          metric === "visitors" ? formatCompactNumber(val) : formatCompactFromUsd(val),
      };
    });

    const activePoint =
      points.find((pt) => pt.month === inspectedMonth.month) ?? points[points.length - 1];

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      innerHeight,
      baselineY,
      baselineValue,
      points,
      linePath,
      areaPath,
      yTicks,
      activePoint,
    };
  }, [projection, metric, monthlyVisitors, inspectedMonth.month, formatCompactFromUsd]);

  return (
    <div className="border border-rule bg-paper-raised">
      {/* Top Preset & Reset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule px-6 py-4 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold tracking-[0.08em] text-gold">
            Industry baseline
          </span>
          <div
            className="flex flex-wrap items-center gap-1 border border-rule bg-paper p-1"
            role="group"
            aria-label="Industry baseline presets"
          >
            {INDUSTRY_PRESETS.map((preset) => {
              const active = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => applyPreset(preset)}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? "bg-ink text-paper"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <CurrencyToggle />
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset model</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
        {/* Left Controls Column */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">
              01. Baseline funnel inputs
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Adjust your current monthly organic visits and unit economics to project 12-month
              compounding growth.
            </p>
          </div>

          {/* Monthly Organic Visitors */}
          <div className="space-y-2.5 border-t border-rule pt-5">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="seo-visitors-input" className="text-sm font-medium text-ink">
                Monthly organic visitors
              </label>
              <div className="flex items-center border border-rule bg-paper px-2.5 py-1">
                <input
                  id="seo-visitors-input"
                  type="number"
                  min={250}
                  max={250000}
                  step={250}
                  value={monthlyVisitors}
                  onChange={(e) => {
                    commitSeo({
                      activePreset: "custom",
                      monthlyVisitors: clamp(Number(e.target.value), 250, 250000),
                    });
                  }}
                  className="w-20 bg-transparent text-right font-mono text-sm font-medium tabular-nums text-ink focus:outline-none"
                />
                <span className="ml-1 font-mono text-xs text-ink-muted">/mo</span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Monthly organic visitors slider"
              min={500}
              max={100000}
              step={250}
              value={Math.min(100000, monthlyVisitors)}
              onChange={(e) => {
                commitSeo({
                  activePreset: "custom",
                  monthlyVisitors: Number(e.target.value),
                });
              }}
              className="editorial-range w-full"
            />
            <div className="flex justify-between font-mono text-[11px] tabular-nums text-ink-muted">
              <span>500</span>
              <span>50,000</span>
              <span>100,000+</span>
            </div>
          </div>

          {/* Visitor-to-Lead Conversion Rate */}
          <div className="space-y-2.5 border-t border-rule pt-5">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="seo-conv-input" className="text-sm font-medium text-ink">
                Visitor-to-lead rate
              </label>
              <div className="flex items-center border border-rule bg-paper px-2.5 py-1">
                <input
                  id="seo-conv-input"
                  type="number"
                  min={0.2}
                  max={15}
                  step={0.1}
                  value={visitorToLeadRate}
                  onChange={(e) => {
                    commitSeo({
                      activePreset: "custom",
                      visitorToLeadRate: clamp(Number(e.target.value), 0.2, 15),
                    });
                  }}
                  className="w-16 bg-transparent text-right font-mono text-sm font-medium tabular-nums text-ink focus:outline-none"
                />
                <span className="ml-1 font-mono text-xs text-ink-muted">%</span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Visitor-to-lead conversion rate slider"
              min={0.5}
              max={10}
              step={0.1}
              value={Math.min(10, visitorToLeadRate)}
              onChange={(e) => {
                commitSeo({
                  activePreset: "custom",
                  visitorToLeadRate: Number(e.target.value),
                });
              }}
              className="editorial-range w-full"
            />
          </div>

          {/* Lead-to-Customer Close Rate & Deal Value */}
          <div className="grid gap-5 border-t border-rule pt-5 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="seo-close-input" className="text-xs font-medium text-ink">
                  Lead-to-sale rate
                </label>
                <span className="font-mono text-xs font-medium tabular-nums text-gold">
                  {leadToCustomerRate}%
                </span>
              </div>
              <input
                id="seo-close-input"
                type="range"
                min={5}
                max={60}
                step={1}
                value={leadToCustomerRate}
                onChange={(e) => {
                  commitSeo({
                    activePreset: "custom",
                    leadToCustomerRate: Number(e.target.value),
                  });
                }}
                className="editorial-range w-full"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="seo-deal-input" className="text-xs font-medium text-ink">
                  Avg. customer value
                </label>
                <div className="flex items-center border border-rule bg-paper px-2 py-0.5">
                  <span className="font-mono text-xs text-ink-muted">{config.symbol}</span>
                  <input
                    id="seo-deal-input"
                    type="number"
                    min={Math.round(convertFromUsd(100))}
                    max={Math.round(convertFromUsd(100000))}
                    step={Math.max(50, Math.round(convertFromUsd(100)))}
                    value={Math.round(convertFromUsd(averageDealValue))}
                    onChange={(e) => {
                      const usdValue = convertToUsd(Number(e.target.value));
                      commitSeo({
                        activePreset: "custom",
                        averageDealValueUsd: clamp(usdValue, 100, 100000),
                      });
                    }}
                    className="w-24 bg-transparent text-right font-mono text-xs font-medium tabular-nums text-ink focus:outline-none"
                  />
                </div>
              </div>
              <input
                type="range"
                aria-label="Average customer value slider"
                min={100}
                max={15000}
                step={100}
                value={Math.min(15000, Math.round(averageDealValue))}
                onChange={(e) => {
                  commitSeo({
                    activePreset: "custom",
                    averageDealValueUsd: Number(e.target.value),
                  });
                }}
                className="editorial-range w-full"
              />
            </div>
          </div>

          {/* SEO Growth Intensity */}
          <div className="border-t border-rule pt-5">
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">
              02. SEO &amp; GEO program cadence
            </p>
            <div
              className="mt-3 grid grid-cols-3 border border-rule bg-paper p-1"
              role="radiogroup"
              aria-label="SEO program cadence"
            >
              {PACE_OPTIONS.map((option) => {
                const active = pace === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => commitSeo({ pace: option.id })}
                    className={`whitespace-nowrap px-2.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                      active
                        ? "bg-gold text-[#ffffff] dark:text-[#070b14]"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
              {projection.paceConfig.summary}{" "}
              <span className="font-mono tabular-nums text-ink">
                Benchmark: {formatFromUsd(projection.paceConfig.monthlyRetainer)}/mo.
              </span>
            </p>

            {/* Intent-aligned CRO Uplift Toggle */}
            <button
              type="button"
              aria-pressed={includeCroUplift}
              onClick={() => commitSeo({ includeCroUplift: !includeCroUplift })}
              className={`mt-4 flex w-full items-center justify-between gap-3 border px-3.5 py-2.5 text-left text-xs transition-colors duration-150 ${
                includeCroUplift
                  ? "border-gold bg-paper text-ink"
                  : "border-rule bg-transparent text-ink-muted hover:border-rule-strong hover:text-ink"
              }`}
            >
              <span className="font-medium">
                Include intent-aligned conversion uplift (+
                {Math.round(projection.paceConfig.croUplift * 100)}%)
              </span>
              <span className="shrink-0 font-mono text-[11px] font-semibold text-gold">
                {includeCroUplift ? "Active" : "Off"}
              </span>
            </button>
          </div>
        </div>

        {/* Right Visualization & Forecast Output Column */}
        <div className="flex flex-col justify-between border border-rule bg-paper p-5 sm:p-7 lg:col-span-7">
          <div>
            {/* 4-Metric Projection Headline Strip */}
            <div className="grid grid-cols-2 divide-y divide-rule border-b border-rule pb-5 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="pb-4 pr-3 sm:pb-0">
                <p className="text-[11px] text-ink-muted">Month 12 traffic</p>
                <p className="mt-1 font-mono text-xl font-medium tabular-nums text-ink sm:text-2xl">
                  {formatCompactNumber(projection.month12.projectedVisitors)}
                </p>
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-gold">
                  +{projection.trafficLiftPct}% vs. today
                </p>
              </div>
              <div className="pb-4 pl-3 sm:px-4 sm:pb-0">
                <p className="text-[11px] text-ink-muted">12-mo new visits</p>
                <p className="mt-1 font-mono text-xl font-medium tabular-nums text-ink sm:text-2xl">
                  +{formatCompactNumber(projection.totalIncrementalVisitors)}
                </p>
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                  ~{formatNumber(projection.totalIncrementalLeads)} new leads
                </p>
              </div>
              <div className="pt-4 pr-3 sm:px-4 sm:pt-0">
                <p className="text-[11px] text-ink-muted">12-mo added revenue</p>
                <p className="mt-1 font-mono text-xl font-medium tabular-nums text-gold sm:text-2xl">
                  +{formatCompactFromUsd(projection.cumulativeIncrementalRevenue)}
                </p>
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                  M12: {formatCompactFromUsd(projection.month12.projectedRevenue)}/mo
                </p>
              </div>
              <div className="pl-3 pt-4 sm:pl-4 sm:pt-0">
                <p className="text-[11px] text-ink-muted">Est. 12-mo ROI</p>
                <p className="mt-1 font-mono text-xl font-medium tabular-nums text-ink sm:text-2xl">
                  {projection.roiMultiple.toFixed(1)}x
                </p>
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                  vs. {formatCompactFromUsd(projection.annualRetainerCost)}/yr
                </p>
              </div>
            </div>

            {/* Chart / Table Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex items-center border border-rule bg-paper-raised p-1"
                role="tablist"
                aria-label="Projection chart metric"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={metric === "visitors"}
                  onClick={() => setMetric("visitors")}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                    metric === "visitors"
                      ? "bg-ink text-paper"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Organic Visitors
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={metric === "revenue"}
                  onClick={() => setMetric("revenue")}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                    metric === "revenue"
                      ? "bg-ink text-paper"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Monthly Revenue
                </button>
              </div>

              <div
                className="flex items-center border border-rule bg-paper-raised p-1"
                role="group"
                aria-label="Projection view mode"
              >
                <button
                  type="button"
                  aria-pressed={displayMode === "chart"}
                  onClick={() => setDisplayMode("chart")}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    displayMode === "chart"
                      ? "bg-paper text-ink"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Curve</span>
                </button>
                <button
                  type="button"
                  aria-pressed={displayMode === "table"}
                  onClick={() => setDisplayMode("table")}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    displayMode === "table"
                      ? "bg-paper text-ink"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>12-Mo Table</span>
                </button>
              </div>
            </div>

            {displayMode === "chart" ? (
              <div className="mt-5">
                {/* Active Month Inspector Readout */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-y border-rule py-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-ink-muted">
                    <strong className="font-mono font-semibold text-gold">
                      Month {inspectedMonth.month}
                    </strong>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatNumber(inspectedMonth.projectedVisitors)} visitors
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatNumber(inspectedMonth.projectedLeads)} leads
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatFromUsd(inspectedMonth.projectedRevenue)}/mo
                    </span>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-gold">
                    +{formatFromUsd(inspectedMonth.incrementalRevenue)} lift
                  </span>
                </div>

                {/* Interactive SVG Projection Curve */}
                <div className="mt-3 overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chart.width} ${chart.height}`}
                    className="h-auto w-full min-w-[460px] select-none"
                    role="img"
                    aria-label={`12-month projected ${
                      metric === "visitors" ? "organic visitor" : "monthly revenue"
                    } growth trajectory`}
                  >
                    <defs>
                      <linearGradient id="seoGrowthAreaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Y-Axis Gridlines & Labels */}
                    {chart.yTicks.map((tick) => (
                      <g key={tick.val}>
                        <line
                          x1={chart.padLeft}
                          y1={tick.y}
                          x2={chart.width - chart.padRight}
                          y2={tick.y}
                          stroke="var(--rule)"
                          strokeWidth="1"
                        />
                        <text
                          x={chart.padLeft - 10}
                          y={tick.y + 4}
                          textAnchor="end"
                          fill="var(--ink-muted)"
                          fontSize="11"
                          fontFamily="var(--font-mono)"
                          className="tabular-nums"
                        >
                          {tick.label}
                        </text>
                      </g>
                    ))}

                    {/* Shaded Incremental Area above Baseline */}
                    <path d={chart.areaPath} fill="url(#seoGrowthAreaFill)" />

                    {/* Current Flat Baseline Line */}
                    <line
                      x1={chart.padLeft}
                      y1={chart.baselineY}
                      x2={chart.width - chart.padRight}
                      y2={chart.baselineY}
                      stroke="var(--ink-muted)"
                      strokeWidth="1.25"
                      strokeDasharray="4 4"
                      strokeOpacity="0.7"
                    />

                    {/* Vertical Indicator for Inspected Month */}
                    <line
                      x1={chart.activePoint.x}
                      y1={chart.padTop}
                      x2={chart.activePoint.x}
                      y2={chart.padTop + chart.innerHeight}
                      stroke="var(--gold)"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                      strokeOpacity="0.75"
                    />

                    {/* Projected Growth Curve */}
                    <path
                      d={chart.linePath}
                      fill="none"
                      stroke="var(--gold)"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />

                    {/* Interactive Month Points & Invisible Hover Columns */}
                    {chart.points.map((pt, idx) => {
                      const active = pt.month === inspectedMonth.month;
                      const colWidth =
                        (chart.width - chart.padLeft - chart.padRight) /
                        Math.max(1, chart.points.length - 1);
                      const hitX = Math.max(chart.padLeft, pt.x - colWidth / 2);
                      const hitW =
                        idx === 0 || idx === chart.points.length - 1
                          ? colWidth / 2
                          : colWidth;

                      return (
                        <g key={pt.month}>
                          <rect
                            x={hitX}
                            y={chart.padTop}
                            width={hitW}
                            height={chart.innerHeight + 28}
                            fill="transparent"
                            role="button"
                            tabIndex={0}
                            aria-label={`Inspect Month ${pt.month}: ${
                              metric === "visitors"
                                ? `${formatNumber(pt.value)} projected organic visitors`
                                : `${formatFromUsd(pt.value)} projected monthly revenue`
                            }`}
                            className="cursor-pointer focus:outline-none"
                            onMouseEnter={() => setSelectedMonth(pt.month)}
                            onFocus={() => setSelectedMonth(pt.month)}
                            onClick={() => setSelectedMonth(pt.month)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedMonth(pt.month);
                              }
                            }}
                          />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={active ? 5.5 : 3}
                            fill={active ? "var(--gold)" : "var(--paper)"}
                            stroke="var(--gold)"
                            strokeWidth={active ? 2 : 1.75}
                            className="pointer-events-none transition-all duration-150"
                          />
                          <text
                            x={pt.x}
                            y={chart.height - 12}
                            textAnchor="middle"
                            fill={active ? "var(--ink)" : "var(--ink-muted)"}
                            fontSize="11"
                            fontWeight={active ? "600" : "400"}
                            fontFamily="var(--font-mono)"
                            className="pointer-events-none tabular-nums"
                          >
                            {pt.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Quiet Chart Legend */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] text-ink-muted">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-block h-0.5 w-4 bg-gold" aria-hidden="true" />
                      <span>Projected with EL-HUB SEO</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="inline-block h-0.5 w-4 border-t border-dashed border-ink-muted"
                        aria-hidden="true"
                      />
                      <span>
                        Current baseline (
                        {metric === "visitors"
                          ? `${formatNumber(monthlyVisitors)}/mo`
                          : `${formatFromUsd(projection.baselineRevenuePerMonth)}/mo`}
                        )
                      </span>
                    </span>
                  </div>
                  <span>Click or hover any month to inspect</span>
                </div>
              </div>
            ) : (
              /* 12-Month Tabular Ledger */
              <div className="mt-5 max-h-[308px] overflow-auto border border-rule bg-paper-raised">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 border-b border-rule bg-paper text-ink-muted">
                    <tr>
                      <th className="px-3 py-2.5 font-medium">Month</th>
                      <th className="px-3 py-2.5 text-right font-medium">Visitors</th>
                      <th className="px-3 py-2.5 text-right font-medium">Leads</th>
                      <th className="px-3 py-2.5 text-right font-medium">Monthly Rev.</th>
                      <th className="px-3 py-2.5 text-right font-medium">Cumulative Lift</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule font-mono tabular-nums">
                    {projection.months.map((row) => {
                      const active = row.month === inspectedMonth.month;
                      return (
                        <tr
                          key={row.month}
                          onClick={() => setSelectedMonth(row.month)}
                          className={`cursor-pointer transition-colors ${
                            active
                              ? "bg-paper text-ink"
                              : "text-ink-muted hover:bg-paper/60 hover:text-ink"
                          }`}
                        >
                          <td className="px-3 py-2 font-semibold text-ink">
                            Month {row.month}
                          </td>
                          <td className="px-3 py-2 text-right text-ink">
                            {formatNumber(row.projectedVisitors)}
                          </td>
                          <td className="px-3 py-2 text-right">
                            {formatNumber(row.projectedLeads)}
                          </td>
                          <td className="px-3 py-2 text-right text-ink">
                            {formatFromUsd(row.projectedRevenue)}
                          </td>
                          <td className="px-3 py-2 text-right text-gold">
                            +{formatFromUsd(row.cumulativeIncrementalRevenue)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Action Handoff Footer */}
          <div className="mt-7 flex flex-col gap-3 border-t border-rule pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Button href={projection.contactHref}>
                <span>Request SEO audit with these targets</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/brief" variant="secondary">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export unified brief</span>
              </Button>
              {showServiceLink ? (
                <Button href="/services/seo-services" variant="secondary">
                  Explore SEO practice
                </Button>
              ) : null}
            </div>
            <p className="text-[11px] leading-relaxed text-ink-muted sm:max-w-[200px] sm:text-right">
              Directional model based on phased crawl, schema, and cluster delivery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
