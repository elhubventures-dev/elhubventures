import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { InsightsDirectory } from "@/components/interactive/InsightsDirectory";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { getLivePosts } from "@/lib/posts";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Resources & Technical Insights",
  description:
    "Technical insights on web architecture, mobile engineering, SEO, cloud DevOps, and digital strategy from EL-HUB VENTURES.",
  path: "/resources",
});

const SUB_HUBS = [
  { href: "/resources/glossary", label: "Engineering glossary" },
  { href: "/resources/faq", label: "FAQ hub" },
  { href: "/resources/react-vs-flutter", label: "React vs Flutter for MVPs" },
  { href: "/resources/statistics", label: "Nigeria digital statistics" },
  { href: "/resources/agency-vs-freelancer", label: "Agency vs freelancer" },
] as const;

export default function ResourcesPage() {
  const posts = getLivePosts();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Insights", href: "/resources" },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHero
        eyebrow="Insights &amp; Guides"
        title="Field notes from live delivery work."
        pullQuote="Architecture, SEO, cloud, and product guides drawn from engagements across Nigeria, North America, the UK, and Cameroon."
      />
      <AnswerCapsule>
        The EL-HUB VENTURES insights hub publishes technical articles on web architecture, mobile engineering, SEO,
        cloud DevOps, and digital strategy. Calendar-gated posts go live on their publish date. Supporting hubs include
        the glossary, FAQ, React vs Flutter comparison, public ICT statistics, and agency vs freelancer.
      </AnswerCapsule>

      <section className="border-b border-rule bg-paper-raised py-6">
        <Container className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm">
          <span className="text-xs font-semibold tracking-[0.08em] text-gold">Reference Guides</span>
          {SUB_HUBS.map((hub) => (
            <Link
              key={hub.href}
              href={hub.href}
              className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-ink transition-colors hover:text-gold"
            >
              <span>{hub.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            </Link>
          ))}
        </Container>
      </section>

      <section className="py-20">
        <Container>
          {posts.length === 0 ? (
            <p className="text-ink-muted">Check back soon for the latest technical insights.</p>
          ) : (
            <InsightsDirectory posts={posts} />
          )}
        </Container>
      </section>

      <TopicMeshSection path="/resources" surface="raised" />
      <CtaBand />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}
