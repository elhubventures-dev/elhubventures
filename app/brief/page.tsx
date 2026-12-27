import type { Metadata } from "next";
import { ExecutiveBriefExporter } from "@/components/interactive/ExecutiveBriefExporter";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { breadcrumbJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Executive Brief Exporter (Print / PDF)",
  description:
    "Combine your Scope Estimator budget, pinned Tech Stack Matrix architecture, and 12-month SEO growth targets into one clean, printable executive PDF brief.",
  path: "/brief",
});

export default function ExecutiveBriefPage() {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Executive Brief Exporter", href: "/brief" },
  ];

  return (
    <>
      <div className="print:hidden">
        <Breadcrumbs items={crumbs} />
        <PageHero
          eyebrow="Unified Executive Brief"
          title="One printable dossier for stakeholders and discovery calls."
          pullQuote="Every adjustment you make in our Scope Estimator, Tech Stack Matrix, and SEO Growth Calculator syncs here automatically. Personalize the masthead, export to Print / PDF, or attach directly to a discovery call."
        />
        <AnswerCapsule>
          The EL-HUB VENTURES Executive Brief Exporter consolidates multi-currency Scope Estimator budgets,
          pinned Tech Stack Matrix frameworks, and 12-month SEO growth projections into a single printable A4 PDF
          summary for engineering leadership and procurement teams.
        </AnswerCapsule>
      </div>

      <section className="py-14 sm:py-20 print:py-0">
        <Container className="print:max-w-none print:px-0">
          <ExecutiveBriefExporter />
        </Container>
      </section>

      <div className="print:hidden">
        <TopicMeshSection path="/brief" surface="raised" />
        <CtaBand
          title="Ready to turn this brief into a fixed milestone plan?"
          description="Attach your unified brief to a discovery call and our engineering leads will return a written architecture roadmap within 48 hours."
        />
      </div>

      <JsonLd
        data={webApplicationJsonLd({
          name: "Executive Brief Exporter — EL-HUB VENTURES",
          description:
            "Combine your Scope Estimator budget, pinned Tech Stack Matrix architecture, and 12-month SEO growth targets into one clean, printable executive PDF brief.",
          path: "/brief",
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}
