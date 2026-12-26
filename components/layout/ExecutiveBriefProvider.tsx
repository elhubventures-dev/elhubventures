"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type ContactServiceKey = "web" | "mobile" | "uiux" | "cloud" | "seo" | "strategy";
export type BudgetBucket = "under-5k" | "5k-15k" | "15k-40k" | "40k-plus";
export type TimelineBucket = "asap" | "1-2-months" | "3-6-months" | "flexible";
export type ScopeTier = "mvp" | "growth" | "enterprise";
export type ScopePace = "standard" | "accelerated";
export type SeoGrowthPace = "steady" | "compounding" | "aggressive";

export type BriefScopeState = {
  selectedIds: string[];
  disciplines: string[];
  tier: ScopeTier;
  tierLabel: string;
  pace: ScopePace;
  includeRetainer: boolean;
  minCostUsd: number;
  maxCostUsd: number;
  retainerUsd: number;
  minWeeks: number;
  maxWeeks: number;
  sprints: number;
  recommendedModel: string;
  primaryService: ContactServiceKey;
  budgetBucket: BudgetBucket;
  timelineBucket: TimelineBucket;
  customized: boolean;
};

export type BriefTechItem = {
  id: string;
  name: string;
  category: string;
  performance: string;
  performanceNote: string;
  security: string;
  securityControls: string;
  primaryHosting: string;
  deliveryWeeks: string;
  idealFor: string;
  contactService: ContactServiceKey;
};

export type BriefTechStackState = {
  pinnedIds: string[];
  pinnedItems: BriefTechItem[];
  filters: {
    performance: string;
    security: string;
    hosting: string;
  };
  customized: boolean;
};

export type BriefSeoState = {
  activePreset: string;
  industryLabel: string;
  monthlyVisitors: number;
  visitorToLeadRate: number;
  leadToCustomerRate: number;
  averageDealValueUsd: number;
  pace: SeoGrowthPace;
  paceLabel: string;
  monthlyRetainerUsd: number;
  includeCroUplift: boolean;
  month12Visitors: number;
  trafficLiftPct: number;
  totalIncrementalVisitors: number;
  totalIncrementalLeads: number;
  baselineRevenuePerMonthUsd: number;
  month12RevenueUsd: number;
  cumulativeIncrementalRevenueUsd: number;
  roiMultiple: number;
  customized: boolean;
};

export type BriefMetaState = {
  preparedFor: string;
  projectTitle: string;
  preparedBy: string;
  targetWindow: string;
  notes: string;
  includeScope: boolean;
  includeTechStack: boolean;
  includeSeo: boolean;
};

export type ExecutiveBriefState = {
  scope: BriefScopeState;
  techStack: BriefTechStackState;
  seo: BriefSeoState;
  meta: BriefMetaState;
  updatedAt: string | null;
};

const STORAGE_KEY = "elhub-executive-brief-v1";

export const DEFAULT_BRIEF_STATE: ExecutiveBriefState = {
  scope: {
    selectedIds: ["web", "uiux"],
    disciplines: ["Web Application", "UI/UX Design System"],
    tier: "growth",
    tierLabel: "Growth Platform",
    pace: "standard",
    includeRetainer: false,
    minCostUsd: 16740,
    maxCostUsd: 20925,
    retainerUsd: 1500,
    minWeeks: 7,
    maxWeeks: 9,
    sprints: 4,
    recommendedModel: "Fixed-scope project",
    primaryService: "web",
    budgetBucket: "15k-40k",
    timelineBucket: "1-2-months",
    customized: false,
  },
  techStack: {
    pinnedIds: ["nextjs", "postgres-redis"],
    pinnedItems: [
      {
        id: "nextjs",
        name: "Next.js (App Router)",
        category: "Web & SSR",
        performance: "Ultra-Low Latency",
        performanceNote: "<50ms edge TTFB · SSR & streaming",
        security: "Enterprise / SOC2",
        securityControls: "Strict CSP, server-only secrets, OIDC middleware",
        primaryHosting: "Edge / Serverless",
        deliveryWeeks: "4–8 wks",
        idealFor:
          "SEO-critical marketing platforms, B2B SaaS portals, and high-conversion storefronts.",
        contactService: "web",
      },
      {
        id: "postgres-redis",
        name: "PostgreSQL + Redis",
        category: "Data Architecture",
        performance: "Ultra-Low Latency",
        performanceNote: "Sub-10ms indexed reads & cached rollups",
        security: "Regulated Fintech",
        securityControls: "Row-level security, AES-256 at rest, point-in-time recovery",
        primaryHosting: "Managed Cloud / VPC",
        deliveryWeeks: "2–4 wks",
        idealFor:
          "Transactional ledgers, multi-tenant SaaS isolation, and high-concurrency inventory systems.",
        contactService: "cloud",
      },
    ],
    filters: {
      performance: "All",
      security: "All",
      hosting: "All",
    },
    customized: false,
  },
  seo: {
    activePreset: "saas",
    industryLabel: "B2B SaaS",
    monthlyVisitors: 4500,
    visitorToLeadRate: 2.4,
    leadToCustomerRate: 18,
    averageDealValueUsd: 3200,
    pace: "compounding",
    paceLabel: "Compounding",
    monthlyRetainerUsd: 2500,
    includeCroUplift: true,
    month12Visitors: 13050,
    trafficLiftPct: 190,
    totalIncrementalVisitors: 55710,
    totalIncrementalLeads: 1558,
    baselineRevenuePerMonthUsd: 62208,
    month12RevenueUsd: 207464,
    cumulativeIncrementalRevenueUsd: 897408,
    roiMultiple: 29.9,
    customized: false,
  },
  meta: {
    preparedFor: "",
    projectTitle: "",
    preparedBy: "",
    targetWindow: "Next 30–60 days",
    notes: "",
    includeScope: true,
    includeTechStack: true,
    includeSeo: true,
  },
  updatedAt: null,
};

type ExecutiveBriefContextValue = {
  brief: ExecutiveBriefState;
  hydrated: boolean;
  customizedModuleCount: number;
  updateScope: (next: BriefScopeState) => void;
  updateTechStack: (next: BriefTechStackState) => void;
  updateSeo: (next: BriefSeoState) => void;
  updateMeta: (patch: Partial<BriefMetaState>) => void;
  resetAll: () => void;
};

const ExecutiveBriefContext = createContext<ExecutiveBriefContextValue | null>(null);

function persistBrief(state: ExecutiveBriefState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or iframe sandbox errors
  }
}

export function ExecutiveBriefProvider({ children }: { children: React.ReactNode }) {
  const [brief, setBrief] = useState<ExecutiveBriefState>(DEFAULT_BRIEF_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ExecutiveBriefState>;
        setBrief((prev) => ({
          scope: parsed.scope ? { ...prev.scope, ...parsed.scope } : prev.scope,
          techStack: parsed.techStack
            ? {
                ...prev.techStack,
                ...parsed.techStack,
                filters: {
                  ...prev.techStack.filters,
                  ...(parsed.techStack.filters ?? {}),
                },
              }
            : prev.techStack,
          seo: parsed.seo ? { ...prev.seo, ...parsed.seo } : prev.seo,
          meta: parsed.meta ? { ...prev.meta, ...parsed.meta } : prev.meta,
          updatedAt: parsed.updatedAt ?? prev.updatedAt,
        }));
      }
    } catch {
      // Ignore malformed stored payloads
    } finally {
      setHydrated(true);
    }
  }, []);

  const updateScope = useCallback((next: BriefScopeState) => {
    setBrief((prev) => {
      const updated: ExecutiveBriefState = {
        ...prev,
        scope: next,
        updatedAt: new Date().toISOString(),
      };
      persistBrief(updated);
      return updated;
    });
  }, []);

  const updateTechStack = useCallback((next: BriefTechStackState) => {
    setBrief((prev) => {
      const updated: ExecutiveBriefState = {
        ...prev,
        techStack: next,
        updatedAt: new Date().toISOString(),
      };
      persistBrief(updated);
      return updated;
    });
  }, []);

  const updateSeo = useCallback((next: BriefSeoState) => {
    setBrief((prev) => {
      const updated: ExecutiveBriefState = {
        ...prev,
        seo: next,
        updatedAt: new Date().toISOString(),
      };
      persistBrief(updated);
      return updated;
    });
  }, []);

  const updateMeta = useCallback((patch: Partial<BriefMetaState>) => {
    setBrief((prev) => {
      const updated: ExecutiveBriefState = {
        ...prev,
        meta: { ...prev.meta, ...patch },
        updatedAt: new Date().toISOString(),
      };
      persistBrief(updated);
      return updated;
    });
  }, []);

  const resetAll = useCallback(() => {
    const fresh: ExecutiveBriefState = {
      ...DEFAULT_BRIEF_STATE,
      updatedAt: null,
    };
    setBrief(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const customizedModuleCount = useMemo(() => {
    let count = 0;
    if (brief.scope.customized) count += 1;
    if (brief.techStack.customized) count += 1;
    if (brief.seo.customized) count += 1;
    return count;
  }, [brief.scope.customized, brief.techStack.customized, brief.seo.customized]);

  const value = useMemo<ExecutiveBriefContextValue>(
    () => ({
      brief,
      hydrated,
      customizedModuleCount,
      updateScope,
      updateTechStack,
      updateSeo,
      updateMeta,
      resetAll,
    }),
    [brief, hydrated, customizedModuleCount, updateScope, updateTechStack, updateSeo, updateMeta, resetAll],
  );

  return (
    <ExecutiveBriefContext.Provider value={value}>{children}</ExecutiveBriefContext.Provider>
  );
}

export function useExecutiveBrief() {
  const context = useContext(ExecutiveBriefContext);
  if (!context) {
    return {
      brief: DEFAULT_BRIEF_STATE,
      hydrated: false,
      customizedModuleCount: 0,
      updateScope: () => {},
      updateTechStack: () => {},
      updateSeo: () => {},
      updateMeta: () => {},
      resetAll: () => {},
    };
  }
  return context;
}
