"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { InsightCard } from "@/components/ui/InsightCard";
import type { InsightPost } from "@/lib/posts";

export function InsightsDirectory({ posts }: { posts: InsightPost[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return posts;
    return posts.filter(
      (post) =>
        post.topic.toLowerCase().includes(trimmed) ||
        post.keyword.toLowerCase().includes(trimmed) ||
        post.publishDate.toLowerCase().includes(trimmed)
    );
  }, [posts, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-rule pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter insights by topic, stack, or market..."
            aria-label="Filter insights"
            className="w-full border border-rule bg-paper-raised py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-ink-muted focus-visible:border-gold focus-visible:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <p className="font-mono text-xs tabular-nums text-ink-muted">
          {filtered.length} of {posts.length} articles
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-rule bg-paper-raised p-8 text-center">
          <p className="font-display text-xl text-ink">No articles match “{query}”</p>
          <p className="mt-2 text-sm text-ink-muted">
            Try searching for architecture, SEO, mobile, cloud, Nigeria, Canada, or UK.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-4 text-sm font-semibold text-gold hover:underline underline-offset-4"
          >
            Clear filter
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <InsightCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
