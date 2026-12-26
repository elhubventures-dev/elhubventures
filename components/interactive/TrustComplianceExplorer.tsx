"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Copy, Search, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

type FrameworkId = "ndpr" | "gdpr" | "pipeda" | "soc2";
type ControlDomain = "All" | "Application & OWASP" | "Cloud & Network" | "Identity & Secrets" | "IP & Legal";

type ComplianceFramework = {
  id: FrameworkId;
  code: string;
  title: string;
  jurisdiction: string;
  residencyRegions: string;
  breachSla: string;
  summary: string;
  guarantees: string[];
  recommendedCloud: string;
};

type SecurityControl = {
  id: string;
  controlId: string;
  title: string;
  domain: Exclude<ControlDomain, "All">;
  standard: string;
  implementation: string;
  verification: string;
};

const FRAMEWORKS: readonly ComplianceFramework[] = [
  {
    id: "ndpr",
    code: "NDPR / NDPA",
    title: "Nigeria Data Protection Act & Regulation",
    jurisdiction: "Nigeria & West Africa (Abuja HQ)",
    residencyRegions: "AWS af-south-1 / Regional Cloud VPC",
    breachSla: "72-hour regulatory notice readiness",
    summary:
      "Production systems built for Nigerian fintech, commerce, and enterprise operators follow NDPA lawful-basis consent logging, data minimization, and explicit audit trails.",
    guarantees: [
      "Explicit consent capture, retention schedules, and auditable deletion workflows.",
      "Encrypted PII columns (AES-256 at rest, TLS 1.3 in transit) with role-scoped access.",
      "Sub-processor register and cross-border transfer safeguards documented before launch.",
    ],
    recommendedCloud: "AWS Cape Town (af-south-1) or London (eu-west-2) with VPC peering",
  },
  {
    id: "gdpr",
    code: "UK & EU GDPR",
    title: "General Data Protection Regulation",
    jurisdiction: "United Kingdom & European Union (Birmingham Hub)",
    residencyRegions: "AWS eu-west-2 (London) / eu-central-1 (Frankfurt)",
    breachSla: "72-hour ICO / supervisory notice support",
    summary:
      "Architectures serving UK and European residents enforce strict regional storage pinning, Data Processing Addendum (DPA) alignment, and verifiable Subject Access Request tooling.",
    guarantees: [
      "Data pinned to London or Frankfurt regions with zero unintended cross-region replication.",
      "Right-to-erasure, data portability export (JSON/CSV), and granular cookie consent controls.",
      "Pseudonymized telemetry logs ensuring zero raw PII enters third-party observability tools.",
    ],
    recommendedCloud: "AWS London (eu-west-2) / Frankfurt (eu-central-1) · KMS customer keys",
  },
  {
    id: "pipeda",
    code: "PIPEDA",
    title: "Personal Information Protection & Electronic Documents Act",
    jurisdiction: "Canada & North America (Ontario Hub)",
    residencyRegions: "AWS ca-central-1 (Montréal) / ca-west-1 (Calgary)",
    breachSla: "Real-risk-of-significant-harm breach log & notice",
    summary:
      "Canadian commercial builds adhere to PIPEDA's ten fair information principles, keeping sensitive customer records within Canadian cloud zones with transparent access governance.",
    guarantees: [
      "Canadian data residency in AWS ca-central-1 with encrypted automated snapshots.",
      "Documented breach record-keeping logs and automated security alerting pipelines.",
      "Accountability mapping assigning clear technical owners across client and EL-HUB teams.",
    ],
    recommendedCloud: "AWS Canada Central (ca-central-1) · Private subnet database isolation",
  },
  {
    id: "soc2",
    code: "SOC 2 Aligned",
    title: "Trust Services Criteria Engineering Hygiene",
    jurisdiction: "Global Enterprise & SaaS Procurement",
    residencyRegions: "Client-owned AWS / GCP / Azure accounts",
    breachSla: "1-hour Critical / 4-hour High incident response SLA",
    summary:
      "Our delivery lifecycle aligns with SOC 2 Security, Availability, and Confidentiality controls so clients pursuing audits inherit clean change-management and access evidence.",
    guarantees: [
      "Mandatory pull-request peer review, signed commits, and protected main branches.",
      "Automated CI/CD SAST, dependency vulnerability scanning, and reproducible Terraform IaC.",
      "Least-privilege IAM roles, time-bound staging credentials, and full offboarding revocation.",
    ],
    recommendedCloud: "Multi-AZ AWS / GCP with CloudTrail / Audit Logs & immutable backups",
  },
] as const;

const SECURITY_CONTROLS: readonly SecurityControl[] = [
  {
    id: "ctrl-owasp",
    controlId: "APP-01",
    title: "OWASP Top 10 & ASVS Hardening",
    domain: "Application & OWASP",
    standard: "OWASP ASVS L2",
    implementation:
      "Parameterized queries, strict Zod input validation, output encoding, CSRF origin checks, and rate-limited authentication endpoints.",
    verification: "Automated CI lint/SAST + manual pre-release security checklist",
  },
  {
    id: "ctrl-headers",
    controlId: "APP-02",
    title: "Transport & Browser Security Headers",
    domain: "Application & OWASP",
    standard: "TLS 1.3 · HSTS · CSP",
    implementation:
      "Enforced HTTPS/TLS 1.3, Content-Security-Policy, X-Frame-Options, Referrer-Policy, and HttpOnly/SameSite cookie flags.",
    verification: "Staging header audit & continuous synthetic checks",
  },
  {
    id: "ctrl-sbom",
    controlId: "APP-03",
    title: "Dependency & License Auditing (SBOM)",
    domain: "Application & OWASP",
    standard: "SCA · SPDX",
    implementation:
      "Automated npm/pip/pub vulnerability scanning and license filtering blocking copyleft contamination in proprietary builds.",
    verification: "Zero critical/high CVEs gate before production deployment",
  },
  {
    id: "ctrl-vpc",
    controlId: "CLD-01",
    title: "Zero-Trust Network & Database Isolation",
    domain: "Cloud & Network",
    standard: "AWS Well-Architected",
    implementation:
      "Databases and internal workers run inside private VPC subnets with zero public internet ingress and strict security groups.",
    verification: "Terraform plan review + infrastructure drift alerts",
  },
  {
    id: "ctrl-enc",
    controlId: "CLD-02",
    title: "Encryption at Rest & Automated Backups",
    domain: "Cloud & Network",
    standard: "AES-256 · KMS",
    implementation:
      "KMS-managed AES-256 encryption on PostgreSQL volumes, object storage, and snapshots with point-in-time recovery (PITR).",
    verification: "Quarterly backup restore drill & checksum verification",
  },
  {
    id: "ctrl-iam",
    controlId: "IAM-01",
    title: "Least-Privilege IAM & Secret Rotation",
    domain: "Identity & Secrets",
    standard: "RBAC · OIDC",
    implementation:
      "Zero hardcoded secrets; runtime credentials stored in AWS Secrets Manager / Vault with short-lived CI/CD OIDC federation.",
    verification: "Pre-commit secret scanning + quarterly access audit",
  },
  {
    id: "ctrl-mfa",
    controlId: "IAM-02",
    title: "MFA & Engineer Offboarding Protocol",
    domain: "Identity & Secrets",
    standard: "SSO · Hardware MFA",
    implementation:
      "Mandatory multi-factor authentication across Git, cloud consoles, and issue trackers with same-day access revocation upon handover.",
    verification: "Signed handover revocation log delivered at closeout",
  },
  {
    id: "ctrl-ip",
    controlId: "LEG-01",
    title: "100% Client IP & Repository Ownership",
    domain: "IP & Legal",
    standard: "Work-Made-for-Hire",
    implementation:
      "All bespoke source code, Figma design systems, Terraform modules, and documentation assign unconditionally to the client upon payment.",
    verification: "Written MSA IP assignment clause + client-owned Git org",
  },
  {
    id: "ctrl-nda",
    controlId: "LEG-02",
    title: "Pre-Discovery Mutual NDA & Confidentiality",
    domain: "IP & Legal",
    standard: "Mutual NDA (<24h)",
    implementation:
      "Standard mutual NDA executed prior to reviewing sensitive product briefs, legacy repositories, or commercial metrics.",
    verification: "Countersigned PDF archived before discovery kickoff",
  },
] as const;

const DOMAINS: readonly ControlDomain[] = [
  "All",
  "Application & OWASP",
  "Cloud & Network",
  "Identity & Secrets",
  "IP & Legal",
];

export function TrustComplianceExplorer() {
  const [activeFrameworkId, setActiveFrameworkId] = useState<FrameworkId>("ndpr");
  const [domainFilter, setDomainFilter] = useState<ControlDomain>("All");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const framework =
    FRAMEWORKS.find((item) => item.id === activeFrameworkId) ?? FRAMEWORKS[0];

  const filteredControls = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SECURITY_CONTROLS.filter((ctrl) => {
      if (domainFilter !== "All" && ctrl.domain !== domainFilter) return false;
      if (!q) return true;
      const haystack = `${ctrl.controlId} ${ctrl.title} ${ctrl.domain} ${ctrl.standard} ${ctrl.implementation} ${ctrl.verification}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [domainFilter, query]);

  const handleCopySummary = async () => {
    const summaryText = [
      `EL-HUB VENTURES — Security, IP & Compliance Procurement Summary`,
      `Selected Framework: ${framework.code} (${framework.title})`,
      `Jurisdiction: ${framework.jurisdiction}`,
      `Data Residency: ${framework.residencyRegions}`,
      `Breach / Incident SLA: ${framework.breachSla}`,
      `IP Ownership: 100% client-owned Git repositories, cloud accounts, and Figma systems upon milestone settlement.`,
      `NDA Workflow: Mutual NDA countersigned within 24 hours prior to technical discovery.`,
      `Engineering Controls: OWASP ASVS L2, TLS 1.3, AES-256 at rest, zero hardcoded secrets, automated CI/CD SAST & SBOM checks.`,
      `Contact: contact@elhubventures.com | https://www.elhubventures.com/trust`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const ndaRequestHref = useMemo(() => {
    const params = new URLSearchParams({
      service: "strategy",
      brief: `Requesting EL-HUB VENTURES Mutual NDA and Security Procurement Pack. Primary compliance alignment needed: ${framework.code} (${framework.jurisdiction}).`,
    });
    return `/contact?${params.toString()}`;
  }, [framework]);

  return (
    <div className="space-y-12">
      {/* Regional Compliance & Residency Interactive Selector */}
      <div className="rounded-md border border-rule bg-paper-raised">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule px-6 py-4 sm:px-8">
          <div
            className="flex flex-wrap items-center gap-1 border border-rule bg-paper p-1"
            role="tablist"
            aria-label="Regional data compliance frameworks"
          >
            {FRAMEWORKS.map((item) => {
              const active = item.id === framework.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFrameworkId(item.id)}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                    active
                      ? "bg-gold text-[#ffffff] dark:text-[#070b14]"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {item.code}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border border-rule-strong bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-gold hover:text-gold"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Procurement summary copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy procurement summary</span>
              </>
            )}
          </button>
        </div>

        <div className="panel-fade grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium text-gold">{framework.jurisdiction}</p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
              {framework.title}
            </h3>
            <p className="mt-3.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              {framework.summary}
            </p>

            <ul className="mt-6 space-y-3 border-t border-rule pt-5">
              {framework.guarantees.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm text-ink">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="flex flex-col justify-between rounded-sm border border-rule bg-paper p-5 sm:p-6 lg:col-span-5">
            <dl className="space-y-4 text-xs">
              <div>
                <dt className="text-ink-muted">Primary data residency</dt>
                <dd className="mt-1 font-mono font-semibold text-ink">
                  {framework.residencyRegions}
                </dd>
              </div>
              <div className="border-t border-rule pt-4">
                <dt className="text-ink-muted">Incident &amp; notice commitment</dt>
                <dd className="mt-1 font-mono font-semibold text-ink">{framework.breachSla}</dd>
              </div>
              <div className="border-t border-rule pt-4">
                <dt className="text-ink-muted">Recommended deployment topology</dt>
                <dd className="mt-1 leading-relaxed text-ink">{framework.recommendedCloud}</dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-rule pt-5">
              <Button href={ndaRequestHref} className="w-full">
                <span>Request mutual NDA &amp; security pack</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </aside>
        </div>
      </div>

      {/* Interactive Security & OWASP Control Matrix */}
      <div className="rounded-md border border-rule bg-paper-raised">
        <div className="flex flex-col gap-4 border-b border-rule p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">
              Security Control Verification
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
              OWASP, Cloud &amp; IP Safeguard Ledger
            </h3>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter controls (e.g. OWASP, KMS, NDA)..."
              aria-label="Filter security controls"
              className="w-full rounded-sm border border-rule bg-paper py-2 pl-9 pr-8 text-xs text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear control search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper px-6 py-3 sm:px-8">
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter controls by security domain"
          >
            {DOMAINS.map((domain) => {
              const active = domainFilter === domain;
              return (
                <button
                  key={domain}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDomainFilter(domain)}
                  className={`whitespace-nowrap rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-rule bg-paper-raised text-ink-muted hover:border-rule-strong hover:text-ink"
                  }`}
                >
                  {domain}
                </button>
              );
            })}
          </div>
          <p className="font-mono text-[11px] tabular-nums text-ink-muted">
            {filteredControls.length} of {SECURITY_CONTROLS.length} controls
          </p>
        </div>

        {filteredControls.length === 0 ? (
          <div className="px-6 py-12 text-center sm:px-8">
            <p className="text-sm font-medium text-ink">
              No security controls matched &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setDomainFilter("All");
                setQuery("");
              }}
              className="mt-3 text-xs font-semibold text-gold hover:underline underline-offset-4"
            >
              Reset security filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead className="border-b border-rule bg-paper-subtle/60 text-ink-muted">
                <tr>
                  <th className="w-24 px-5 py-3 font-medium">ID</th>
                  <th className="px-5 py-3 font-medium">Control &amp; Standard</th>
                  <th className="px-5 py-3 font-medium">Engineering Implementation</th>
                  <th className="px-5 py-3 font-medium">Verification Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {filteredControls.map((ctrl) => (
                  <tr key={ctrl.id} className="hover:bg-paper/60">
                    <td className="px-5 py-4 align-top font-mono font-semibold tabular-nums text-gold">
                      {ctrl.controlId}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="font-display text-sm font-semibold text-ink">{ctrl.title}</p>
                      <p className="mt-1 font-mono text-[11px] text-ink-muted">
                        {ctrl.domain} · {ctrl.standard}
                      </p>
                    </td>
                    <td className="max-w-md px-5 py-4 align-top leading-relaxed text-ink-muted">
                      {ctrl.implementation}
                    </td>
                    <td className="px-5 py-4 align-top font-medium text-ink">
                      {ctrl.verification}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
