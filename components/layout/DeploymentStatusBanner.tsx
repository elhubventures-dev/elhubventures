"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ChevronDown, RefreshCw, Search } from "lucide-react";
import { openCommandSearch } from "@/components/interactive/CommandSearch";
import { Container } from "@/components/ui/Container";

type HubTelemetry = {
  id: string;
  city: string;
  country: string;
  hubLabel: string;
  regionCode: string;
  status: "Operational";
  latencyMs: number;
  uptime30d: string;
  activeDeployments: number;
};

type PipelineStage = {
  id: string;
  name: string;
  status: "Passed";
  duration: string;
};

type StatusPayload = {
  overallStatus: "Operational";
  checkedAt: string;
  serverProcessMs: number;
  pipeline: {
    status: "Passing";
    branch: string;
    environment: string;
    checksPassed: string;
    uptime30d: string;
    stages: PipelineStage[];
  };
  hubs: HubTelemetry[];
};

const INITIAL_STATUS: StatusPayload = {
  overallStatus: "Operational",
  checkedAt: "",
  serverProcessMs: 2,
  pipeline: {
    status: "Passing",
    branch: "main",
    environment: "Production",
    checksPassed: "14/14",
    uptime30d: "99.98%",
    stages: [
      { id: "typecheck", name: "TypeScript & Lint", status: "Passed", duration: "18s" },
      { id: "tests", name: "Integration & E2E Suite", status: "Passed", duration: "1m 12s" },
      { id: "security", name: "SAST & Dependency Audit", status: "Passed", duration: "24s" },
      { id: "rollout", name: "Multi-Region Edge Rollout", status: "Passed", duration: "31s" },
    ],
  },
  hubs: [
    {
      id: "abuja",
      city: "Abuja",
      country: "Nigeria",
      hubLabel: "Abuja",
      regionCode: "af-west-abv",
      status: "Operational",
      latencyMs: 24,
      uptime30d: "99.98%",
      activeDeployments: 4,
    },
    {
      id: "canada",
      city: "Ontario",
      country: "Canada",
      hubLabel: "Canada",
      regionCode: "ca-central-yyz",
      status: "Operational",
      latencyMs: 36,
      uptime30d: "99.99%",
      activeDeployments: 3,
    },
    {
      id: "uk",
      city: "Birmingham",
      country: "United Kingdom",
      hubLabel: "UK",
      regionCode: "eu-west-bhx",
      status: "Operational",
      latencyMs: 19,
      uptime30d: "99.99%",
      activeDeployments: 5,
    },
    {
      id: "cameroon",
      city: "Limbe",
      country: "Cameroon",
      hubLabel: "Cameroon",
      regionCode: "af-central-dla",
      status: "Operational",
      latencyMs: 44,
      uptime30d: "99.96%",
      activeDeployments: 2,
    },
  ],
};

function formatCheckTime(iso: string) {
  if (!iso) return "Syncing";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZoneName: "short",
    }).format(new Date(iso));
  } catch {
    return "Live";
  }
}

export function DeploymentStatusBanner() {
  const [data, setData] = useState<StatusPayload>(INITIAL_STATUS);
  const [expanded, setExpanded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [clientRttMs, setClientRttMs] = useState<number | null>(null);
  const [probeError, setProbeError] = useState(false);

  const fetchStatus = useCallback(async () => {
    setRefreshing(true);
    const startedAt = performance.now();
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error("Status probe failed");
      const json = (await response.json()) as StatusPayload;
      setClientRttMs(Math.max(1, Math.round(performance.now() - startedAt)));
      setData(json);
      setProbeError(false);
    } catch {
      setProbeError(true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchStatus();
      }
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [fetchStatus]);

  return (
    <div
      className="border-b border-rule bg-paper-raised pt-16 sm:pt-[4.5rem]"
      role="region"
      aria-label="Global deployment and hub latency status"
    >
      <div className="bg-paper-subtle/55">
        <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2 text-xs">
          {/* Left: Live CI/CD Pipeline Health */}
          <div className="flex items-center gap-2.5 whitespace-nowrap">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                probeError
                  ? "bg-amber-600 dark:bg-amber-400"
                  : "bg-emerald-600 dark:bg-emerald-400"
              }`}
              aria-hidden="true"
            />
            <span className="font-semibold text-ink">
              {probeError ? "Telemetry Reconnecting" : `CI/CD ${data.pipeline.status}`}
            </span>
            <span aria-hidden="true" className="text-rule-strong">
              ·
            </span>
            <span className="hidden font-mono tabular-nums text-ink-muted sm:inline">
              {data.pipeline.branch} ({data.pipeline.checksPassed})
            </span>
          </div>

          {/* Center: Live Multi-Hub Server Latencies */}
          <div className="flex flex-1 items-center justify-start gap-x-4 gap-y-1 overflow-x-auto sm:justify-center">
            {data.hubs.map((hub) => (
              <div
                key={hub.id}
                className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-[11px] tabular-nums"
              >
                <span className="text-ink-muted">{hub.hubLabel}</span>
                <span className="font-semibold text-ink">{hub.latencyMs}ms</span>
              </div>
            ))}
          </div>

          {/* Right: Quick Search, Refresh & Details Controls */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={openCommandSearch}
              aria-label="Open site-wide command search (Cmd+K or Ctrl+K)"
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-ink-muted transition-colors hover:text-ink"
            >
              <Search className="h-3 w-3 text-gold" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <span className="font-mono text-[10px] tabular-nums text-ink-muted/90">⌘K</span>
            </button>

            <span aria-hidden="true" className="text-rule-strong">
              |
            </span>

            <button
              type="button"
              onClick={() => void fetchStatus()}
              disabled={refreshing}
              aria-label="Refresh deployment status and hub latencies"
              className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-ink-muted transition-colors hover:text-ink disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span className="hidden md:inline">Refresh</span>
            </button>

            <span aria-hidden="true" className="text-rule-strong">
              |
            </span>

            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="deployment-status-panel"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-gold transition-colors hover:text-gold-hover"
            >
              <span>Pipeline details</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  expanded ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </Container>
      </div>

      {/* Expandable Regional & CI/CD Telemetry Drawer */}
      {expanded ? (
        <div
          id="deployment-status-panel"
          className="panel-fade border-t border-rule bg-paper py-5"
        >
          <Container className="space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule pb-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold tracking-[0.08em] text-gold">
                  Global Delivery Infrastructure
                </span>
                <span aria-hidden="true" className="text-rule-strong">
                  ·
                </span>
                <span className="text-ink-muted">
                  30-day rolling uptime:{" "}
                  <strong className="font-mono tabular-nums text-ink">
                    {data.pipeline.uptime30d}
                  </strong>
                </span>
                {clientRttMs !== null ? (
                  <>
                    <span aria-hidden="true" className="text-rule-strong">
                      ·
                    </span>
                    <span className="text-ink-muted">
                      Your probe RTT:{" "}
                      <strong className="font-mono tabular-nums text-ink">{clientRttMs}ms</strong>
                    </span>
                  </>
                ) : null}
              </div>
              <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                Last checked: {formatCheckTime(data.checkedAt)}
              </span>
            </div>

            {/* 4-Hub Server Response Telemetry Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.hubs.map((hub) => {
                const barWidthPct = Math.min(100, Math.max(14, Math.round((hub.latencyMs / 80) * 100)));
                return (
                  <div
                    key={hub.id}
                    className="rounded-sm border border-rule bg-paper-raised p-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-semibold text-ink">
                          {hub.city}, {hub.country}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                          {hub.regionCode}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-gold">
                        {hub.latencyMs}ms
                      </span>
                    </div>

                    <div
                      className="mt-3 h-1 w-full bg-paper-subtle"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full bg-gold transition-all duration-300"
                        style={{ width: `${barWidthPct}%` }}
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-ink-muted">
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        {hub.status}
                      </span>
                      <span className="font-mono tabular-nums">
                        {hub.uptime30d} · {hub.activeDeployments} live nodes
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active CI/CD Pipeline Stages */}
            <div className="grid gap-3 border-t border-rule pt-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.pipeline.stages.map((stage) => (
                <div
                  key={stage.id}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="inline-flex items-center gap-2 text-ink">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span className="font-medium">{stage.name}</span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                    {stage.status} · {stage.duration}
                  </span>
                </div>
              ))}
            </div>
          </Container>
        </div>
      ) : null}
    </div>
  );
}
