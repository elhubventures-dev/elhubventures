import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { InsightPost } from "@/lib/posts";

export function InsightCard({ post }: { post: InsightPost }) {
  return (
    <article className="card-surface group flex h-full flex-col justify-between p-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="font-mono tabular-nums">{post.publishDate}</span>
          {post.keyword ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate text-gold">{post.keyword}</span>
            </>
          ) : null}
        </div>
        <h3 className="mt-3.5 font-display text-xl font-medium leading-snug text-ink">
          <Link href={`/insights/${post.slug}`} className="transition-colors hover:text-gold">
            {post.topic}
          </Link>
        </h3>
      </div>

      <Link
        href={`/insights/${post.slug}`}
        className="mt-6 inline-flex items-center gap-1.5 border-t border-rule pt-4 text-sm font-semibold text-ink transition-colors group-hover:text-gold"
      >
        <span>Read insight</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </Link>
    </article>
  );
}
