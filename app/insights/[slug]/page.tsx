import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { getPost, getPostHtml } from "@/lib/posts";
import { articleJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const description = `${post.topic}. Engineering and strategy insight on ${post.keyword} from ${SITE_NAME}.`.slice(
    0,
    160
  );
  return pageMetadata({
    title: post.topic,
    description,
    path: `/insights/${post.slug}`,
    type: "article",
    publishedTime: post.publishDate,
    modifiedTime: post.modifiedDate,
  });
}

export default async function InsightPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const html = await getPostHtml(slug);
  if (!html) notFound();

  const publishedISO = new Date(post.publishDate).toISOString().split("T")[0];
  const modifiedISO = new Date(post.modifiedDate).toISOString().split("T")[0];
  const description = `${post.topic}. Engineering and strategy insight on ${post.keyword} from ${SITE_NAME}.`.slice(
    0,
    160
  );
  const pullQuote = post.keyword
    ? `A practical take on ${post.keyword} for operators deciding how to staff, architect, or grow a digital product.`
    : "A practical take for operators deciding how to staff, architect, or grow a digital product.";

  const articleLd = articleJsonLd({
    headline: post.topic,
    description,
    path: `/insights/${post.slug}`,
    datePublished: publishedISO,
    dateModified: modifiedISO,
    keywords: post.keyword,
    wordCount: post.wordCount,
  });

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Insights", href: "/resources" },
    { name: post.topic, href: `/insights/${post.slug}` },
  ];

  const hasUpdatedDate = modifiedISO !== publishedISO;

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <article>
        <PageHero
          eyebrow="Technical Insight"
          title={post.topic}
          pullQuote={pullQuote}
          meta={`By ${SITE_NAME} Editorial Team · ${post.readingMinutes} min read${post.keyword ? ` · ${post.keyword}` : ""}`}
          narrow
        />
        <AnswerCapsule>
          {post.topic}. This {SITE_NAME} guide covers {post.keyword || "the topic"} for technical founders and
          product operators evaluating architecture, staffing, and organic growth.
        </AnswerCapsule>
        <Container className="py-16">
          <div className="mb-10 flex max-w-[44rem] flex-wrap items-center gap-x-5 gap-y-2 border-b border-rule pb-5 font-mono text-xs text-ink-muted">
            <span>
              Author:{" "}
              <Link href="/about" className="text-ink underline decoration-rule underline-offset-4 hover:text-gold">
                {SITE_NAME} Engineering &amp; SEO Team
              </Link>
            </span>
            <span>
              Published: <time dateTime={publishedISO}>{publishedISO}</time>
            </span>
            {hasUpdatedDate ? (
              <span>
                Last updated: <time dateTime={modifiedISO}>{modifiedISO}</time>
              </span>
            ) : null}
            <span>{post.readingMinutes} min read</span>
          </div>

          <div className="prose-insight" dangerouslySetInnerHTML={{ __html: html }} />
          <aside className="mt-16 max-w-[44rem] border-y border-rule py-8">
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">Continue Exploring</p>
            <h2 className="mt-2 font-display text-2xl font-medium text-ink">Related resources</h2>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-ink-muted">
              <li>
                <Link href="/case-studies" className="inline-flex items-center gap-1 text-ink hover:text-gold">
                  <span>Delivery examples</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link href="/services" className="inline-flex items-center gap-1 text-ink hover:text-gold">
                  <span>Practices</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link href="/trust" className="inline-flex items-center gap-1 text-ink hover:text-gold">
                  <span>Security &amp; IP Trust Center</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link href="/brief" className="inline-flex items-center gap-1 text-ink hover:text-gold">
                  <span>Executive Brief Exporter</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link href="/resources" className="inline-flex items-center gap-1 text-ink hover:text-gold">
                  <span>Insights hub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
            <div className="mt-6">
              <Button href="/contact">Start a project</Button>
            </div>
          </aside>
        </Container>
      </article>
      <CtaBand />
      <JsonLd data={articleLd} />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}
