import type { Metadata } from "next";
import { CaseStudyExplorer } from "@/components/interactive/CaseStudyExplorer";
import { ScopeEstimator } from "@/components/interactive/ScopeEstimator";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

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
        </Container>
      </section>

      <section className="border-t border-rule bg-paper-raised py-20">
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

      <CtaBand />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}
