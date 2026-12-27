import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { enhanceMarkdownHtml } from "@/lib/link-engine";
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

  const rawHtml = await getPostHtml(slug);
  if (!rawHtml) notFound();

  const currentPath = `/insights/${post.slug}`;
  const { html, alreadyLinkedTargets } = enhanceMarkdownHtml(rawHtml, currentPath);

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
    path: currentPath,
    datePublished: publishedISO,
    dateModified: modifiedISO,
    keywords: post.keyword,
    wordCount: post.wordCount,
  });

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Insights", href: "/resources" },
    { name: post.topic, href: currentPath },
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
          <div className="mt-14 max-w-[44rem] border-t border-rule pt-8">
            <Button href="/contact">Start a project</Button>
          </div>
        </Container>
      </article>
      <TopicMeshSection
        path={currentPath}
        excludeInternalTargets={[...alreadyLinkedTargets, "/about", "/contact"]}
        surface="raised"
      />
      <CtaBand />
      <JsonLd data={articleLd} />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}
