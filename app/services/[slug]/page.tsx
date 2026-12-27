import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { ProcessExplorer } from "@/components/interactive/ProcessExplorer";
import { SeoGrowthCalculator } from "@/components/interactive/SeoGrowthCalculator";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqList } from "@/components/ui/FaqList";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getServiceSeo } from "@/content/serviceSeo";
import { SERVICES, getService } from "@/content/services";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  pageMetadata,
  serviceJsonLd,
  webPageJsonLd,
} from "@/lib/seo";

type Params = { slug: string };

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({
    title: service.seoTitle,
    description: service.seoDescription,
    path: `/services/${service.slug}`,
  });
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const seo = getServiceSeo(slug);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Services", href: "/services" },
    { name: service.title, href: `/services/${service.slug}` },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHero
        eyebrow={`Practice · ${service.group.charAt(0).toUpperCase() + service.group.slice(1)}`}
        title={service.title}
        pullQuote={service.outcome}
        meta={service.tags.join(" · ")}
      />
      {seo ? <AnswerCapsule>{seo.answer}</AnswerCapsule> : null}

      <div className="border-b border-rule bg-paper-raised">
        <Container className="py-10 sm:py-12">
          <div className="overflow-hidden border border-rule bg-paper">
            <Image
              src={service.image}
              alt={`${service.title} at EL-HUB VENTURES`}
              width={1200}
              height={640}
              priority
              className="h-auto w-full object-contain"
            />
          </div>
        </Container>
      </div>

      <section className="py-20">
        <Container>
          <SectionHeader
            eyebrow="Scope & Capabilities"
            title={`What does ${service.title.toLowerCase()} include?`}
            description={service.summary}
          />
          {seo ? (
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-ink-muted">
              {seo.longDescription}
            </p>
          ) : null}

          <ol className="mt-12 divide-y divide-rule border-y border-rule">
            {service.capabilities.map((capability, index) => (
              <li key={capability.title} className="grid gap-4 py-8 sm:grid-cols-[5rem_1fr]">
                <p className="font-mono text-xs font-medium tabular-nums text-gold">
                  {String(index + 1).padStart(2, "0")}.
                </p>
                <div>
                  <h3 className="font-display text-2xl font-medium text-ink">{capability.title}</h3>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
                    {capability.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-ink-muted">
            <span>Need to price this practice alongside other disciplines?</span>
            <Link
              href="/#scope-estimator"
              className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-gold"
            >
              <span>Open scope calculator</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>

      {service.slug === "seo-services" ? (
        <section id="seo-calculator" className="border-t border-rule bg-paper py-20">
          <Container>
            <SectionHeader
              eyebrow="12-Month Growth Projection"
              title="Estimate your organic traffic and revenue lift."
              description="Model how phased technical SEO, schema markup, and commercial content clusters compound inbound visitors and pipeline over 12 months."
            />
            <div className="mt-10">
              <SeoGrowthCalculator />
            </div>
          </Container>
        </section>
      ) : null}

      {seo?.definitions.length ? (
        <section id="definitions" className="border-t border-rule bg-paper-raised py-20">
          <Container>
            <SectionHeader
              eyebrow="Vocabulary"
              title="How do we define the core terms?"
            />
            <dl className="mt-10 divide-y divide-rule border-y border-rule">
              {seo.definitions.map((item) => (
                <div key={item.term} className="grid gap-3 py-6 sm:grid-cols-[15rem_1fr]">
                  <dt className="font-display text-xl font-medium text-ink">{item.term}</dt>
                  <dd className="text-base leading-relaxed text-ink-muted">{item.meaning}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>
      ) : null}

      <section className="border-y border-rule py-20">
        <Container>
          <SectionHeader
            eyebrow="Delivery Cadence"
            title="How does an engagement run?"
          />
          <div className="mt-10">
            <ProcessExplorer />
          </div>
        </Container>
      </section>

      {seo?.faqs.length ? (
        <section id="faq" className="bg-paper-raised py-20">
          <Container className="max-w-3xl">
            <SectionHeader
              eyebrow="Questions"
              title={`FAQs about ${service.title.toLowerCase()}`}
            />
            <div className="mt-10">
              <FaqList items={seo.faqs} />
            </div>
          </Container>
        </section>
      ) : null}

      <TopicMeshSection path={`/services/${service.slug}`} surface="paper" />
      <CtaBand
        title={`Ready to brief ${service.shortTitle.toLowerCase()} work?`}
        description="Share the problem, timeline, and constraints. We return a scoped proposal within 48 hours."
      />
      <JsonLd
        data={webPageJsonLd({
          name: `${service.title} | EL-HUB VENTURES`,
          description: service.seoDescription,
          path: `/services/${service.slug}`,
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
      <JsonLd
        data={serviceJsonLd({
          name: service.title,
          serviceType: service.title,
          description: service.seoDescription,
          path: `/services/${service.slug}`,
        })}
      />
      {seo ? <JsonLd data={faqJsonLd(seo.faqs)} /> : null}
    </>
  );
}
