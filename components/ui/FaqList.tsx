"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Minus, Plus, Search, X } from "lucide-react";
import { FAQS } from "@/lib/site";

type FaqItem = { question: string; answer: string };

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightText({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${terms.map(escapeRegex).join("|")})`, "gi");
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = terms.some((term) => term.toLowerCase() === part.toLowerCase());
        return isMatch ? (
          <mark
            key={`${part}-${index}`}
            className="bg-gold-soft px-0.5 text-ink"
          >
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        );
      })}
    </>
  );
}

export function FaqList({
  items = FAQS,
  searchable = true,
  searchPlaceholder = "Search questions and answers...",
}: {
  items?: readonly FaqItem[];
  searchable?: boolean;
  searchPlaceholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [openQuestions, setOpenQuestions] = useState<string[]>(() =>
    items[0] ? [items[0].question] : []
  );

  const searchTerms = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter((term) => term.length > 0),
    [query]
  );

  const filteredItems = useMemo(() => {
    if (searchTerms.length === 0) return items;
    return items.filter((item) => {
      const haystack = `${item.question} ${item.answer}`.toLowerCase();
      return searchTerms.every((term) => haystack.includes(term));
    });
  }, [items, searchTerms]);

  const isSearching = searchTerms.length > 0;

  const isItemOpen = (question: string, index: number) => {
    if (isSearching && filteredItems.length <= 5) {
      return !openQuestions.includes(`__closed:${question}`);
    }
    if (isSearching) {
      return index === 0 || openQuestions.includes(question);
    }
    return openQuestions.includes(question);
  };

  const toggleItem = (question: string, currentlyOpen: boolean) => {
    setOpenQuestions((prev) => {
      if (isSearching && filteredItems.length <= 5) {
        const closedMarker = `__closed:${question}`;
        if (currentlyOpen) {
          return prev.includes(closedMarker) ? prev : [...prev, closedMarker];
        }
        return prev.filter((entry) => entry !== closedMarker);
      }
      if (currentlyOpen) {
        return prev.filter((entry) => entry !== question);
      }
      return [...prev, question];
    });
  };

  const allOpen =
    filteredItems.length > 0 &&
    filteredItems.every((item, index) => isItemOpen(item.question, index));

  const toggleAll = () => {
    if (allOpen) {
      if (isSearching && filteredItems.length <= 5) {
        setOpenQuestions(filteredItems.map((item) => `__closed:${item.question}`));
      } else {
        setOpenQuestions([]);
      }
      return;
    }
    setOpenQuestions(filteredItems.map((item) => item.question));
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setOpenQuestions(items[0] ? [items[0].question] : []);
  };

  return (
    <div>
      {searchable ? (
        <div className="mb-8 space-y-3 border border-rule bg-paper-raised p-4 sm:p-5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) {
                  event.preventDefault();
                  handleQueryChange("");
                }
              }}
              placeholder={searchPlaceholder}
              aria-label="Search frequently asked questions"
              className="w-full border border-rule bg-paper py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted transition-colors focus-visible:border-gold focus-visible:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                aria-label="Clear FAQ search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted transition-colors hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="font-mono tabular-nums text-ink-muted" aria-live="polite">
              {isSearching
                ? `Showing ${filteredItems.length} of ${items.length} matching questions`
                : `${items.length} questions indexed`}
            </p>
            {filteredItems.length > 1 ? (
              <button
                type="button"
                onClick={toggleAll}
                className="font-semibold text-ink transition-colors hover:text-gold"
              >
                {allOpen ? "Collapse all" : "Expand all"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {filteredItems.length === 0 ? (
        <div className="border border-rule bg-paper-raised p-8 text-center">
          <p className="font-display text-2xl font-medium text-ink">
            No answers match “{query.trim()}”
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Try a broader term such as SEO, mobile, pricing, timeline, or Abuja — or ask our team
            directly.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm">
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              className="border border-rule-strong px-4 py-2 font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              Reset search
            </button>
            <Link
              href={`/contact?brief=${encodeURIComponent(`Question from FAQ hub: ${query.trim()}`)}`}
              className="inline-flex items-center gap-1.5 font-semibold text-gold hover:underline underline-offset-4"
            >
              <span>Ask our team directly</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-rule border-y border-rule">
          {filteredItems.map((item, index) => {
            const isOpen = isItemOpen(item.question, index);
            return (
              <div key={item.question}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-gold"
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(item.question, isOpen)}
                >
                  <span className="font-display text-lg font-medium text-ink sm:text-xl">
                    <HighlightText text={item.question} terms={searchTerms} />
                  </span>
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center border border-rule text-gold"
                    aria-hidden="true"
                  >
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>
                {isOpen ? (
                  <p className="faq-answer max-w-2xl pb-6 text-sm leading-relaxed text-ink-muted sm:text-base">
                    <HighlightText text={item.answer} terms={searchTerms} />
                  </p>
                ) : (
                  <p className="sr-only">{item.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
