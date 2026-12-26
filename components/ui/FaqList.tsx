"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { ArrowUpRight, Minus, Plus, Search, X } from "lucide-react";
import { FAQS, type FaqCategory } from "@/lib/site";

type FaqItem = {
  question: string;
  answer: string;
  category?: FaqCategory;
};

type CategoryTabId = "all" | FaqCategory;

const CATEGORY_META: readonly { id: FaqCategory; label: string }[] = [
  { id: "pricing", label: "Pricing" },
  { id: "engagement", label: "Engagement" },
  { id: "security", label: "Security" },
  { id: "timeline", label: "Timeline" },
] as const;

const CATEGORY_LABEL_MAP: Record<FaqCategory, string> = {
  pricing: "Pricing",
  engagement: "Engagement",
  security: "Security",
  timeline: "Timeline",
};

const TAB_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 35,
  mass: 0.65,
};

function inferFaqCategory(item: FaqItem): FaqCategory {
  if (item.category) return item.category;
  const text = `${item.question} ${item.answer}`.toLowerCase();

  if (
    /\b(nda|ip|intellectual property|ownership|security|owasp|gdpr|ndpr|pipeda|compliance|privacy|encrypt|audit|soc\s?2|residency)\b/.test(
      text,
    )
  ) {
    return "security";
  }
  if (
    /\b(price|pricing|cost|budget|currency|currencies|invoice|fee|rate|quote|billing|\$|ngn|gbp|cad|usd)\b/.test(
      text,
    )
  ) {
    return "pricing";
  }
  if (
    /\b(timeline|how long|weeks|months|days|kick\s?off|deadline|fast|schedule|launch|sprint|48 hours|turnaround|duration)\b/.test(
      text,
    )
  ) {
    return "timeline";
  }
  return "engagement";
}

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
          <mark key={`${part}-${index}`} className="bg-gold-soft px-0.5 text-ink">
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
  showCategoryTabs = true,
  searchPlaceholder = "Search questions and answers...",
}: {
  items?: readonly FaqItem[];
  searchable?: boolean;
  showCategoryTabs?: boolean;
  searchPlaceholder?: string;
}) {
  const instanceId = useId();
  const listAnchorRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryTabId>("all");
  const [openQuestions, setOpenQuestions] = useState<string[]>(() =>
    items[0] ? [items[0].question] : [],
  );

  const normalizedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        resolvedCategory: inferFaqCategory(item),
      })),
    [items],
  );

  const searchTerms = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter((term) => term.length > 0),
    [query],
  );

  // Items matched by search query (before category tab filtering, for live tab counts)
  const searchMatchedItems = useMemo(() => {
    if (searchTerms.length === 0) return normalizedItems;
    return normalizedItems.filter((item) => {
      const haystack =
        `${item.question} ${item.answer} ${CATEGORY_LABEL_MAP[item.resolvedCategory]}`.toLowerCase();
      return searchTerms.every((term) => haystack.includes(term));
    });
  }, [normalizedItems, searchTerms]);

  const totalByCategory = useMemo(() => {
    const counts: Record<FaqCategory, number> = {
      pricing: 0,
      engagement: 0,
      security: 0,
      timeline: 0,
    };
    for (const item of normalizedItems) {
      counts[item.resolvedCategory] += 1;
    }
    return counts;
  }, [normalizedItems]);

  const matchedByCategory = useMemo(() => {
    const counts: Record<CategoryTabId, number> = {
      all: searchMatchedItems.length,
      pricing: 0,
      engagement: 0,
      security: 0,
      timeline: 0,
    };
    for (const item of searchMatchedItems) {
      counts[item.resolvedCategory] += 1;
    }
    return counts;
  }, [searchMatchedItems]);

  // Only show the sticky category tab bar when items span at least 2 categories
  const distinctCategoryCount = useMemo(
    () => CATEGORY_META.filter((cat) => totalByCategory[cat.id] > 0).length,
    [totalByCategory],
  );

  const shouldRenderTabs = showCategoryTabs && distinctCategoryCount >= 2;

  const visibleTabs = useMemo(() => {
    const available = CATEGORY_META.filter((cat) => totalByCategory[cat.id] > 0);
    return [{ id: "all" as const, label: "All" }, ...available];
  }, [totalByCategory]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return searchMatchedItems;
    return searchMatchedItems.filter((item) => item.resolvedCategory === activeCategory);
  }, [searchMatchedItems, activeCategory]);

  const isSearching = searchTerms.length > 0;
  const isFiltered = isSearching || activeCategory !== "all";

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
    const first = filteredItems[0] ?? normalizedItems[0];
    setOpenQuestions(first ? [first.question] : []);
  };

  const handleCategorySelect = (tabId: CategoryTabId) => {
    setActiveCategory(tabId);
    const nextMatching =
      tabId === "all"
        ? searchMatchedItems
        : searchMatchedItems.filter((item) => item.resolvedCategory === tabId);
    setOpenQuestions(nextMatching[0] ? [nextMatching[0].question] : []);

    // Quick-jump back to top of FAQ list if user clicked while scrolled below the anchor
    const anchor = listAnchorRef.current;
    if (anchor) {
      const rect = anchor.getBoundingClientRect();
      if (rect.top < 72) {
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const targetTop = Math.max(0, window.scrollY + rect.top - 84);
        window.scrollTo({
          top: targetTop,
          behavior: prefersReduced ? "auto" : "smooth",
        });
      }
    }
  };

  const resetFilters = () => {
    setQuery("");
    setActiveCategory("all");
    setOpenQuestions(normalizedItems[0] ? [normalizedItems[0].question] : []);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={listAnchorRef} className="relative">
        {/* Quick-Jump Sticky Category Tab Bar */}
        {shouldRenderTabs ? (
          <div
            className="sticky top-[4.25rem] z-20 mb-5 rounded-sm border border-rule bg-paper/95 p-1.5 shadow-[0_10px_28px_-18px_rgba(11,17,32,0.22)] backdrop-blur-md sm:top-[4.75rem] dark:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.55)]"
            role="navigation"
            aria-label="Quick-jump FAQ category filter"
          >
            <div className="flex items-center justify-between gap-3">
              <div
                className="flex flex-1 items-center gap-1 overflow-x-auto"
                role="tablist"
                aria-label="Filter FAQ questions by topic"
              >
                {visibleTabs.map((tab) => {
                  const active = activeCategory === tab.id;
                  const count = matchedByCategory[tab.id];
                  return (
                    <button
                      key={tab.id}
                      id={`${instanceId}-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`${instanceId}-panel`}
                      onClick={() => handleCategorySelect(tab.id)}
                      className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-3 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:z-20 ${
                        active ? "text-paper" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId={`${instanceId}-active-faq-tab`}
                          transition={TAB_SPRING}
                          className="absolute inset-0 rounded-sm bg-ink"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="relative z-10">{tab.label}</span>
                      <span
                        className={`relative z-10 font-mono text-[10px] tabular-nums ${
                          active ? "opacity-80" : "text-ink-muted/80"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeCategory !== "all" ? (
                <button
                  type="button"
                  onClick={() => handleCategorySelect("all")}
                  className="hidden shrink-0 whitespace-nowrap pr-2 text-[11px] font-semibold text-gold transition-colors hover:text-gold-hover sm:inline-block"
                >
                  Show all
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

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
                {isFiltered
                  ? `Showing ${filteredItems.length} of ${normalizedItems.length} questions${
                      activeCategory !== "all"
                        ? ` in ${CATEGORY_LABEL_MAP[activeCategory]}`
                        : ""
                    }`
                  : `${normalizedItems.length} questions indexed`}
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

        <div
          id={`${instanceId}-panel`}
          role={shouldRenderTabs ? "tabpanel" : undefined}
          aria-labelledby={shouldRenderTabs ? `${instanceId}-tab-${activeCategory}` : undefined}
        >
          {filteredItems.length === 0 ? (
            <div className="border border-rule bg-paper-raised p-8 text-center">
              <p className="font-display text-2xl font-medium text-ink">
                {query.trim()
                  ? `No answers match “${query.trim()}”${
                      activeCategory !== "all"
                        ? ` in ${CATEGORY_LABEL_MAP[activeCategory]}`
                        : ""
                    }`
                  : `No questions listed under ${
                      activeCategory !== "all" ? CATEGORY_LABEL_MAP[activeCategory] : "this topic"
                    }`}
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                Try switching to All topics, broadening your search term, or asking our engineering
                team directly.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="border border-rule-strong px-4 py-2 font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  Reset filters
                </button>
                <Link
                  href={`/contact?brief=${encodeURIComponent(
                    `Question from FAQ hub: ${query.trim() || activeCategory}`,
                  )}`}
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
                      <div>
                        {shouldRenderTabs && activeCategory === "all" ? (
                          <span className="mb-1 block font-mono text-[11px] font-medium text-gold">
                            {CATEGORY_LABEL_MAP[item.resolvedCategory]}
                          </span>
                        ) : null}
                        <span className="font-display text-lg font-medium text-ink sm:text-xl">
                          <HighlightText text={item.question} terms={searchTerms} />
                        </span>
                      </div>
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center border border-rule text-gold"
                        aria-hidden="true"
                      >
                        {isOpen ? (
                          <Minus className="h-3.5 w-3.5" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" />
                        )}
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
      </div>
    </MotionConfig>
  );
}
