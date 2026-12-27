import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TrustComplianceExplorer } from "@/components/interactive/TrustComplianceExplorer";
import { CertificateButton } from "@/components/layout/CertificateButton";
import { ProtectedDocLink } from "@/components/layout/ProtectedDocLink";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqList } from "@/components/ui/FaqList";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Security, IP & Compliance Trust Center",
  description:
    "Explore EL-HUB VENTURES engineering security controls, 100% client IP ownership, mutual NDA workflows, OWASP cloud hardening, and NDPR, GDPR, and PIPEDA compliance.",
  path: "/trust",
});

const TRUST_GUARANTEES = [
  {
    value: "100%",
    label: "Client IP & repository ownership upon settlement",
  },
  {
    value: "< 24h",
    label: "Mutual NDA turnaround before technical discovery",
  },
  {
    value: "OWASP L2",
    label: "Application, API & CI/CD security hardening baseline",
  },
  {
    value: "NDPR · GDPR · PIPEDA",
    label: "Multi-region data residency & governance alignment",
  },
] as const;

const IP_NDA_WORKFLOW = [
  {
    step: "01.",
    title: "Mutual NDA before technical discovery",
    summary:
      "We sign our standard mutual NDA—or review your legal counsel's paper—within 24 hours before accessing proprietary briefs, staging credentials, or repositories.",
    artifact: "Countersigned Mutual NDA PDF",
  },
  {
    step: "02.",
    title: "Client-owned Git & cloud accounts from Sprint 1",
    summary:
      "Source code, CI/CD pipelines, cloud infrastructure, and Figma libraries are provisioned directly inside your corporate accounts so you retain uninterrupted control.",
    artifact: "Client-Administered Org & VPC",
  },
  {
    step: "03.",
    title: "Automated license hygiene & SBOM reporting",
    summary:
      "Every pull request runs software composition analysis (SCA) to prevent unapproved copyleft dependencies or high-severity CVEs from entering production releases.",
    artifact: "Release SBOM & Audit Check",
  },
  {
    step: "04.",
    title: "Complete handover, credential rotation & SLA",
    summary:
      "At launch or engagement closeout, we deliver Terraform IaC, architecture runbooks, engineer access revocation logs, and optional 1h/4h support SLA coverage.",
    artifact: "Runbooks + Offboarding Sign-Off",
  },
] as const;

const TRUST_FAQS = [
  {
    question: "Who owns the source code, design files, and cloud infrastructure?",
    answer:
      "You do. Under our Master Services Agreement, 100% of custom source code, Figma design systems, Terraform modules, and technical documentation assign unconditionally to the client upon milestone settlement, with zero proprietary runtime lock-in.",
  },
  {
    question: "Will EL-HUB VENTURES sign our company's NDA before we share details?",
    answer:
      "Yes. We routinely countersign client-provided NDAs or issue our standard balanced mutual NDA within one business day prior to technical discovery, architecture reviews, or code audits.",
  },
  {
    question: "How do you handle regional data residency for Nigeria, the UK, and Canada?",
    answer:
      "We pin databases, object storage, and encrypted backups to your required cloud region—such as AWS Cape Town (af-south-1) for NDPR, London/Frankfurt (eu-west-2 / eu-central-1) for UK & EU GDPR, or Montréal (ca-central-1) for PIPEDA—inside private VPC subnets.",
  },
  {
    question: "Can EL-HUB complete our enterprise vendor security questionnaire?",
    answer:
      "Yes. Our security and cloud principals complete standard SIG Lite, CAIQ, and custom enterprise procurement questionnaires during vendor onboarding.",
  },
] as const;

export default function TrustCenterPage() {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Trust Center", href: "/trust" },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHero
        eyebrow="Security, IP & Compliance"
        title="Full code ownership. Auditable cloud security."
        pullQuote="How EL-HUB VENTURES protects client intellectual property, hardens production software to OWASP standards, and aligns with NDPR, GDPR, and PIPEDA across our four hubs."
        meta="Abuja HQ · Ontario · Birmingham · Limbe · Verified Nigerian Corporate Registration"
      />
      <AnswerCapsule>
        EL-HUB VENTURES delivers 100% client-owned codebases, countersigns mutual NDAs within 24 hours,
        enforces OWASP ASVS L2 and encrypted private-VPC cloud architectures, and aligns production systems
        with NDPR (Nigeria), UK/EU GDPR, and PIPEDA (Canada) data residency standards.
      </AnswerCapsule>

      {/* 4-Column Executive Guarantee Strip */}
      <section className="border-b border-rule bg-paper-raised" aria-label="Core security guarantees">
        <Container className="grid grid-cols-1 divide-y divide-rule sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {TRUST_GUARANTEES.map((item) => (
            <div key={item.label} className="py-7 sm:px-6 lg:first:pl-0 lg:last:pr-0">
              <p className="font-mono text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">{item.label}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* Interactive Regional Compliance & Security Control Matrix */}
      <section className="py-20">
        <Container>
          <SectionHeader
            eyebrow="Compliance & Architecture Controls"
            title="Inspect regional compliance posture and security controls."
            description="Switch between regional regulatory frameworks or filter our engineering control ledger to verify safeguards for legal and security procurement."
          />
          <div className="mt-10">
            <TrustComplianceExplorer />
          </div>
        </Container>
      </section>

      {/* IP Ownership & NDA Governance Lifecycle */}
      <section className="border-y border-rule bg-paper-raised py-20">
        <Container>
          <SectionHeader
            eyebrow="IP & Confidentiality Workflow"
            title="Zero vendor lock-in from discovery through handover."
            description="Every engagement follows a written legal and engineering governance chain ensuring your organization holds uninterrupted ownership of its technology assets."
          />

          <ol className="mt-12 divide-y divide-rule border-y border-rule">
            {IP_NDA_WORKFLOW.map((item) => (
              <li
                key={item.step}
                className="grid gap-4 py-8 sm:grid-cols-[4.5rem_1fr_14rem] sm:items-start"
              >
                <p className="font-mono text-xs font-semibold tabular-nums text-gold">
                  {item.step}
                </p>
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                    {item.summary}
                  </p>
                </div>
                <p className="font-mono text-xs text-ink sm:text-right">{item.artifact}</p>
              </li>
            ))}
          </ol>

          {/* Corporate Registration & Legal Artifacts Bar */}
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            <div className="rounded-sm border border-rule bg-paper p-6">
              <p className="text-xs font-semibold tracking-[0.08em] text-gold">
                Corporate Verification
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                CAC Registration Certificate
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                Verify EL-HUB VENTURES legal entity registration with the Corporate Affairs
                Commission of Nigeria.
              </p>
              <div className="mt-4 text-xs">
                <CertificateButton label="Open CAC registration modal" />
              </div>
            </div>

            <div className="rounded-sm border border-rule bg-paper p-6">
              <p className="text-xs font-semibold tracking-[0.08em] text-gold">
                Governance Documentation
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                Structured Investment Terms
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                Authorized partners can unlock our governed investment partnership framework with
                their assigned access code.
              </p>
              <div className="mt-4 text-xs">
                <ProtectedDocLink
                  href="/assets/docs/ElHub_Investment_Agreement.pdf"
                  className="font-semibold text-gold hover:underline underline-offset-4"
                >
                  Access Investment Agreement (PDF)
                </ProtectedDocLink>
              </div>
            </div>

            <div className="rounded-sm border border-rule bg-paper p-6">
              <p className="text-xs font-semibold tracking-[0.08em] text-gold">
                Published Policies
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                Privacy &amp; Service Terms
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                Review our public data handling notices, cookie controls, and standard website terms
                of service.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold">
                <Link
                  href="/privacy"
                  className="inline-flex items-center gap-1 text-ink hover:text-gold"
                >
                  <span>Privacy Policy</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/terms"
                  className="inline-flex items-center gap-1 text-ink hover:text-gold"
                >
                  <span>Terms of Service</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Procurement & Security FAQs */}
      <section id="faq" className="py-20">
        <Container className="max-w-3xl">
          <SectionHeader
            eyebrow="Procurement Questions"
            title="Security, NDA, and IP ownership FAQs."
          />
          <div className="mt-10">
            <FaqList
              items={TRUST_FAQS}
              searchPlaceholder="Search NDA, IP ownership, GDPR, NDPR, or security..."
            />
          </div>
        </Container>
      </section>

      <TopicMeshSection path="/trust" surface="raised" />
      <CtaBand
        title="Need a mutual NDA or vendor security questionnaire completed?"
        description="Send your procurement checklist or NDA draft. Our leadership and cloud security principals respond within one business day."
      />
      <JsonLd
        data={webPageJsonLd({
          name: "Security, IP & Compliance Trust Center | EL-HUB VENTURES",
          description:
            "Explore EL-HUB VENTURES engineering security controls, 100% client IP ownership, mutual NDA workflows, OWASP cloud hardening, and NDPR, GDPR, and PIPEDA compliance.",
          path: "/trust",
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
      <JsonLd data={faqJsonLd(TRUST_FAQS)} />
    </>
  );
}
