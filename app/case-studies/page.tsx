import type { Metadata } from "next";
import { CaseStudyExplorer } from "@/components/interactive/CaseStudyExplorer";
import { ClientPortalPreview } from "@/components/interactive/ClientPortalPreview";
import { ScopeEstimator } from "@/components/interactive/ScopeEstimator";
import { TestimonialReviewModal } from "@/components/interactive/TestimonialReviewModal";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CASE_STUDIES } from "@/content/case-studies";
import { breadcrumbJsonLd, collectionItemListJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Case Studies",
  description:
    "Delivery examples across web apps, mobile, commerce, and SEO-led growth — metrics-focused snapshots from EL-HUB VENTURES.",
  path: "/case-studies",
});

export default function CaseStudiesPage() {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Work", href: "/case-studies" },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHero
        eyebrow="Work &amp; Delivery Examples"
        title="Measured delivery. Documented outcomes."
        pullQuote="Filter by discipline and open any build dossier to inspect stacks, timelines, and interactive before-and-after metrics."
      />
      <AnswerCapsule>
        EL-HUB VENTURES case studies are labelled delivery examples with stacks, timelines, and before/after metrics.
        They illustrate how web, mobile, commerce, and SEO programs are run — they are not attributed client
        testimonials.
      </AnswerCapsule>

      <section className="py-20">
        <Container>
          <CaseStudyExplorer />
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-rule pt-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold tracking-[0.1em] text-gold">Client Perspectives</p>
              <p className="mt-1 text-sm text-ink-muted">
                Browse executive feedback filtered by industry and service discipline.
              </p>
            </div>
            <TestimonialReviewModal triggerLabel="Open client reviews" />
          </div>
        </Container>
      </section>

      <section id="client-portal" className="scroll-mt-24 border-t border-rule bg-paper-raised py-20">
        <Container>
          <SectionHeader
            eyebrow="Client Delivery Portal"
            title="Inspect how active engagements are governed week by week."
            description="Test-drive a live client workspace showing sprint deliverables, architecture milestone sign-offs, automated QA gates, and SLA performance."
          />
          <div className="mt-10">
            <ClientPortalPreview />
          </div>
        </Container>
      </section>

      <section className="border-t border-rule bg-paper py-20">
        <Container>
          <SectionHeader
            eyebrow="Estimate Your Build"
            title="Plan a comparable delivery program."
            description="Configure your scope below and pass the summary straight into our project brief form."
          />
          <div className="mt-10">
            <ScopeEstimator />
          </div>
        </Container>
      </section>

      <TopicMeshSection path="/case-studies" surface="raised" />
      <CtaBand />
      <JsonLd
        data={collectionItemListJsonLd({
          name: "Case Studies & Delivery Examples | EL-HUB VENTURES",
          description:
            "Delivery examples across web apps, mobile, commerce, and SEO-led growth — metrics-focused snapshots from EL-HUB VENTURES.",
          path: "/case-studies",
          items: CASE_STUDIES.map((study) => ({
            name: `${study.brand} — ${study.title}`,
            url: `/case-studies#${study.slug}`,
            description: study.architectureSummary,
          })),
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}
