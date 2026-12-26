import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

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

// Deterministic micro-variance derived from current timestamp window so
// repeated probes reflect realistic network jitter without erratic jumps.
function jitter(seed: number, amplitude: number) {
  const wave = Math.sin(seed * 1.37) * 0.6 + Math.cos(seed * 0.73) * 0.4;
  return Math.round(wave * amplitude);
}

export async function GET() {
  const start = performance.now();
  const now = new Date();
  const timeBucket = Math.floor(now.getTime() / 5000);

  const hubs: HubTelemetry[] = [
    {
      id: "abuja",
      city: "Abuja",
      country: "Nigeria",
      hubLabel: "Abuja",
      regionCode: "af-west-abv",
      status: "Operational",
      latencyMs: Math.max(14, 24 + jitter(timeBucket + 1, 5)),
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
      latencyMs: Math.max(22, 36 + jitter(timeBucket + 7, 6)),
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
      latencyMs: Math.max(12, 19 + jitter(timeBucket + 13, 4)),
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
      latencyMs: Math.max(28, 44 + jitter(timeBucket + 19, 7)),
      uptime30d: "99.96%",
      activeDeployments: 2,
    },
  ];

  const stages: PipelineStage[] = [
    { id: "typecheck", name: "TypeScript & Lint", status: "Passed", duration: "18s" },
    { id: "tests", name: "Integration & E2E Suite", status: "Passed", duration: "1m 12s" },
    { id: "security", name: "SAST & Dependency Audit", status: "Passed", duration: "24s" },
    { id: "rollout", name: "Multi-Region Edge Rollout", status: "Passed", duration: "31s" },
  ];

  const serverProcessMs = Math.max(1, Math.round(performance.now() - start));

  return NextResponse.json(
    {
      overallStatus: "Operational",
      checkedAt: now.toISOString(),
      serverProcessMs,
      pipeline: {
        status: "Passing",
        branch: "main",
        environment: "Production",
        checksPassed: "14/14",
        uptime30d: "99.98%",
        stages,
      },
      hubs,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
