import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScopeEstimator } from "@/components/interactive/ScopeEstimator";
import { ServicesDirectory } from "@/components/interactive/ServicesDirectory";
import { TechStackMatrix } from "@/components/interactive/TechStackMatrix";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SERVICES } from "@/content/services";
import { breadcrumbJsonLd, collectionItemListJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Digital Services",
  description:
    "Explore EL-HUB VENTURES services: web development, mobile apps, UI/UX, SEO, cloud and DevOps, AI, e-commerce, SaaS, and corporate training.",
  path: "/services",
});

export default function ServicesIndexPage() {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Services", href: "/services" },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHero
        eyebrow="Practices"
        title="Product, experience, growth, and platform."
        pullQuote="End-to-end delivery from technical discovery through launch and retainers. Filter by practice below, or configure an estimate."
      />
      <AnswerCapsule>
        EL-HUB VENTURES services cover product (web, mobile, commerce, AI), experience (UI/UX), growth (SEO and
        strategy), and platform (cloud and DevOps). Each practice ships with a documented handover and optional retainer.
      </AnswerCapsule>

      <section className="py-20">
        <Container>
          <ServicesDirectory />
          <p className="mt-12 border-t border-rule pt-6 text-sm text-ink-muted">
            Looking for a custom multi-practice engagement?{" "}
            <Link
              href="/contact"
              className="inline-flex items-center gap-1 font-semibold text-ink hover:text-gold"
            >
              <span>Send a brief directly</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </p>
        </Container>
      </section>

      <section id="tech-stack-matrix" className="scroll-mt-24 border-t border-rule bg-paper-raised py-20">
        <Container>
          <SectionHeader
            eyebrow="Technology Stack Matrix"
            title="Match frameworks to performance, security, and hosting needs."
            description="Filter our vetted production stack by latency profile, compliance posture, and deployment topology. Pin up to three technologies to carry directly into your architecture brief."
          />
          <div className="mt-10">
            <TechStackMatrix />
          </div>
        </Container>
      </section>

      <section className="border-t border-rule bg-paper py-20">
        <Container>
          <SectionHeader
            eyebrow="Scope Calculator"
            title="Combine practices into a live estimate."
            description="Select one or more disciplines to see an indicative budget range and sprint timeline."
          />
          <div className="mt-10">
            <ScopeEstimator />
          </div>
        </Container>
      </section>

      <TopicMeshSection path="/services" surface="raised" />
      <CtaBand />
      <JsonLd
        data={collectionItemListJsonLd({
          name: "Digital Services | EL-HUB VENTURES",
          description:
            "Explore EL-HUB VENTURES services: web development, mobile apps, UI/UX, SEO, cloud and DevOps, AI, e-commerce, SaaS, and corporate training.",
          path: "/services",
          items: SERVICES.map((service) => ({
            name: service.title,
            url: `/services/${service.slug}`,
            description: service.summary,
          })),
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}
