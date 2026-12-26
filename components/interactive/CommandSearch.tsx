"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calculator,
  Clock,
  CornerDownLeft,
  HelpCircle,
  Layers,
  Search,
  X,
} from "lucide-react";
import type { GlobalSearchItem, SearchCategory } from "@/lib/search-index";

export const COMMAND_SEARCH_EVENT = "elhub:open-command-search";
const RECENT_STORAGE_KEY = "elhub-cmd-recent-ids";

export function openCommandSearch() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(COMMAND_SEARCH_EVENT));
  }
}

type CategoryTab = {
  id: "all" | SearchCategory;
  label: string;
};

const CATEGORY_TABS: readonly CategoryTab[] = [
  { id: "all", label: "All" },
  { id: "calculators", label: "Calculators & Tools" },
  { id: "practices", label: "Practices" },
  { id: "case-studies", label: "Case Studies" },
  { id: "insights", label: "Insights" },
  { id: "faqs", label: "FAQs" },
] as const;

const CATEGORY_LABELS: Record<SearchCategory, string> = {
  calculators: "Calculators & Tools",
  practices: "Engineering Practices",
  "case-studies": "Case Studies",
  insights: "Insights & Guides",
  faqs: "FAQ Answers",
};

const PANEL_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 34,
  mass: 0.65,
};

function CategoryIcon({
  category,
  className = "h-4 w-4",
}: {
  category: SearchCategory;
  className?: string;
}) {
  switch (category) {
    case "calculators":
      return <Calculator className={className} aria-hidden="true" />;
    case "practices":
      return <Layers className={className} aria-hidden="true" />;
    case "case-studies":
      return <Briefcase className={className} aria-hidden="true" />;
    case "insights":
      return <BookOpen className={className} aria-hidden="true" />;
    case "faqs":
      return <HelpCircle className={className} aria-hidden="true" />;
  }
}

function scoreItem(item: GlobalSearchItem, tokens: string[]): number {
  const titleLower = item.title.toLowerCase();
  const metaLower = item.meta.toLowerCase();
  const subtitleLower = item.subtitle.toLowerCase();
  const keywordsLower = item.keywords.toLowerCase();

  let score = 0;
  for (const token of tokens) {
    let tokenScore = 0;
    if (titleLower === token) tokenScore = 120;
    else if (titleLower.startsWith(token)) tokenScore = 90;
    else if (titleLower.includes(token)) tokenScore = 65;
    else if (metaLower.includes(token)) tokenScore = 40;
    else if (subtitleLower.includes(token)) tokenScore = 28;
    else if (keywordsLower.includes(token)) tokenScore = 18;
    else return 0; // Require every search token to match somewhere
    score += tokenScore;
  }

  if (item.featured) score += 6;
  return score;
}

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const tokens = query
    .trim()
    .split(/\s+/)
    .filter((token) => token.length >= 2);

  if (tokens.length === 0) return <>{text}</>;

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = tokens.some((token) => part.toLowerCase() === token.toLowerCase());
        return isMatch ? (
          <mark
            key={index}
            className="rounded-[2px] bg-gold-soft px-0.5 font-semibold text-ink"
          >
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        );
      })}
    </>
  );
}

export function CommandSearch({ items }: { items: GlobalSearchItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | SearchCategory>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(RECENT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecentIds(parsed.filter((v): v is string => typeof v === "string").slice(0, 3));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const openPalette = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    setActiveIndex(0);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery("");
    setCategory("all");
    setActiveIndex(0);
    window.requestAnimationFrame(() => {
      previousFocusRef.current?.focus();
    });
  }, []);

  // Global keyboard shortcuts (Cmd+K, Ctrl+K, and "/" when not typing) + custom open event
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) closePalette();
        else openPalette();
        return;
      }

      if (event.key === "Escape" && open) {
        event.preventDefault();
        closePalette();
        return;
      }

      if (event.key === "/" && !open && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        const isEditable =
          tag === "input" ||
          tag === "textarea" ||
          tag === "select" ||
          target?.isContentEditable;
        if (!isEditable) {
          event.preventDefault();
          openPalette();
        }
      }
    };

    const onCustomOpen = () => openPalette();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(COMMAND_SEARCH_EVENT, onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(COMMAND_SEARCH_EVENT, onCustomOpen);
    };
  }, [open, openPalette, closePalette]);

  // Focus input & lock body scroll when open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Close when route changes
  useEffect(() => {
    if (open) {
      setOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const tokens = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [query],
  );

  // Ranked matches across all categories
  const matchedAll = useMemo(() => {
    if (tokens.length === 0) return items;
    return items
      .map((item) => ({ item, score: scoreItem(item, tokens) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [items, tokens]);

  // Category counts for tab badges
  const categoryCounts = useMemo(() => {
    const counts: Record<"all" | SearchCategory, number> = {
      all: matchedAll.length,
      calculators: 0,
      practices: 0,
      "case-studies": 0,
      insights: 0,
      faqs: 0,
    };
    for (const item of matchedAll) {
      counts[item.category] += 1;
    }
    return counts;
  }, [matchedAll]);

  const recentItems = useMemo(() => {
    if (tokens.length > 0 || category !== "all" || recentIds.length === 0) return [];
    return recentIds
      .map((id) => items.find((item) => item.id === id))
      .filter((item): item is GlobalSearchItem => Boolean(item));
  }, [items, recentIds, tokens.length, category]);

  const visibleItems = useMemo(() => {
    const scoped =
      category === "all"
        ? matchedAll
        : matchedAll.filter((item) => item.category === category);

    if (tokens.length > 0) {
      return scoped.slice(0, 28);
    }

    if (category === "all") {
      // Curated balanced overview when opening Cmd+K with an empty query
      const calculators = scoped.filter((i) => i.category === "calculators");
      const practices = scoped.filter((i) => i.category === "practices");
      const studies = scoped.filter((i) => i.category === "case-studies");
      const insights = scoped.filter((i) => i.category === "insights").slice(0, 4);
      const faqs = scoped.filter((i) => i.category === "faqs").slice(0, 4);
      const combined = [...calculators, ...practices, ...studies, ...insights, ...faqs];
      const recentSet = new Set(recentItems.map((i) => i.id));
      return [...recentItems, ...combined.filter((i) => !recentSet.has(i.id))];
    }

    return scoped;
  }, [matchedAll, category, tokens.length, recentItems]);

  // Clamp activeIndex whenever list length changes
  useEffect(() => {
    setActiveIndex((prev) => {
      if (visibleItems.length === 0) return 0;
      return Math.min(prev, visibleItems.length - 1);
    });
  }, [visibleItems.length]);

  // Keep active row scrolled into view
  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  const handleSelect = useCallback(
    (item: GlobalSearchItem) => {
      setRecentIds((prev) => {
        const next = [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 3);
        try {
          window.sessionStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });

      closePalette();

      // Smoothly handle same-page hash anchors (e.g. /#scope-estimator while on /)
      const [targetPath, hash] = item.href.split("#");
      const normalizedTarget = targetPath || "/";
      if (hash && pathname === normalizedTarget) {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
            window.history.replaceState(null, "", item.href);
            return;
          }
          router.push(item.href);
        });
        return;
      }

      router.push(item.href);
    },
    [closePalette, pathname, router],
  );

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (visibleItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % visibleItems.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (visibleItems.length > 0) {
        setActiveIndex((prev) => (prev - 1 + visibleItems.length) % visibleItems.length);
      }
    } else if (event.key === "Enter") {
      const target = visibleItems[activeIndex];
      if (target) {
        event.preventDefault();
        handleSelect(target);
      }
    }
  };

  // Group items visually when viewing "All" with an empty query for clean scannability
  const groupedSections = useMemo(() => {
    if (tokens.length > 0 || category !== "all") {
      return [{ label: null as string | null, items: visibleItems, startIndex: 0 }];
    }

    const sections: { label: string; items: GlobalSearchItem[]; startIndex: number }[] = [];
    let cursor = 0;

    if (recentItems.length > 0) {
      sections.push({ label: "Recent Jumps", items: recentItems, startIndex: cursor });
      cursor += recentItems.length;
    }

    const recentSet = new Set(recentItems.map((i) => i.id));
    const remaining = visibleItems.slice(recentItems.length);
    const order: SearchCategory[] = ["calculators", "practices", "case-studies", "insights", "faqs"];

    for (const cat of order) {
      const group = remaining.filter((item) => item.category === cat && !recentSet.has(item.id));
      if (group.length > 0) {
        sections.push({ label: CATEGORY_LABELS[cat], items: group, startIndex: cursor });
        cursor += group.length;
      }
    }

    return sections;
  }, [tokens.length, category, visibleItems, recentItems]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open ? (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center px-4 pb-8 pt-[10vh] sm:pt-[12vh] print:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Global command search"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              onClick={closePalette}
              className="fixed inset-0 bg-[#070b14]/55 backdrop-blur-[3px]"
              aria-hidden="true"
            />

            {/* Palette Surface */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.985, y: -6 }}
              transition={PANEL_SPRING}
              className="relative z-10 flex max-h-[76vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-rule-strong bg-paper-raised shadow-[0_28px_72px_-16px_rgba(7,11,20,0.42)]"
            >
              {/* Search Input Header */}
              <div className="flex items-center gap-3 border-b border-rule px-4 py-3.5 sm:px-5">
                <Search className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Jump to practices, case studies, insights, FAQs, or calculators..."
                  aria-label="Search across EL-HUB VENTURES"
                  aria-controls="command-search-results"
                  aria-activedescendant={
                    visibleItems[activeIndex]
                      ? `cmd-option-${visibleItems[activeIndex].id}`
                      : undefined
                  }
                  className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setActiveIndex(0);
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-paper-subtle hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={closePalette}
                  className="hidden shrink-0 rounded-sm border border-rule bg-paper px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-muted transition-colors hover:border-rule-strong hover:text-ink sm:inline-block"
                >
                  ESC
                </button>
              </div>

              {/* Category Filter Tabs */}
              <div
                className="flex items-center gap-1 overflow-x-auto border-b border-rule bg-paper px-3 py-2 sm:px-4"
                role="tablist"
                aria-label="Filter search categories"
              >
                {CATEGORY_TABS.map((tab) => {
                  const active = category === tab.id;
                  const count = categoryCounts[tab.id];
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setCategory(tab.id);
                        setActiveIndex(0);
                        inputRef.current?.focus();
                      }}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                        active
                          ? "bg-ink text-paper"
                          : "text-ink-muted hover:bg-paper-subtle hover:text-ink"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          active ? "opacity-80" : "text-ink-muted"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Results Scroll List */}
              <div
                id="command-search-results"
                role="listbox"
                aria-label="Search results"
                className="flex-1 overflow-y-auto px-2 py-2 sm:px-3"
              >
                {visibleItems.length === 0 ? (
                  <div className="px-4 py-12 text-center">
                    <p className="font-display text-base font-medium text-ink">
                      No matches for &ldquo;{query.trim()}&rdquo;
                    </p>
                    <p className="mx-auto mt-1.5 max-w-sm text-xs text-ink-muted">
                      Try searching for a stack (Next.js, Flutter, AWS), practice (SEO, Cloud, Mobile),
                      or calculator (Scope, ROI, PDF Brief).
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setCategory("all");
                        setActiveIndex(0);
                        inputRef.current?.focus();
                      }}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline underline-offset-4"
                    >
                      Reset search and browse all sections
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {groupedSections.map((section, sIdx) => (
                      <div key={section.label ?? `flat-${sIdx}`}>
                        {section.label ? (
                          <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold tracking-[0.08em] text-gold">
                            {section.label}
                          </p>
                        ) : null}

                        <div className="space-y-0.5">
                          {section.items.map((item, localIdx) => {
                            const flatIdx = section.startIndex + localIdx;
                            const isActive = flatIdx === activeIndex;
                            const isRecent = section.label === "Recent Jumps";

                            return (
                              <button
                                key={`${section.label ?? "r"}-${item.id}`}
                                id={`cmd-option-${item.id}`}
                                ref={(node) => {
                                  itemRefs.current[flatIdx] = node;
                                }}
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                onMouseEnter={() => setActiveIndex(flatIdx)}
                                onClick={() => handleSelect(item)}
                                className={`group flex w-full items-start gap-3 rounded-sm px-3 py-2.5 text-left transition-colors duration-100 ${
                                  isActive
                                    ? "bg-paper text-ink"
                                    : "bg-transparent text-ink hover:bg-paper/60"
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                                    isActive
                                      ? "border-gold bg-gold-soft text-gold"
                                      : "border-rule bg-paper-subtle text-ink-muted"
                                  }`}
                                >
                                  {isRecent ? (
                                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    <CategoryIcon category={item.category} className="h-3.5 w-3.5" />
                                  )}
                                </span>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-baseline justify-between gap-2">
                                    <p
                                      className={`truncate text-sm font-medium ${
                                        isActive ? "text-gold" : "text-ink"
                                      }`}
                                    >
                                      <HighlightedText text={item.title} query={query} />
                                    </p>
                                    <span className="hidden shrink-0 font-mono text-[10px] text-ink-muted sm:inline">
                                      {item.href}
                                    </span>
                                  </div>

                                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                                    <HighlightedText text={item.subtitle} query={query} />
                                  </p>

                                  <p className="mt-1 truncate text-[11px] text-ink-muted/85">
                                    {item.meta}
                                  </p>
                                </div>

                                <span
                                  className={`mt-1 shrink-0 transition-opacity ${
                                    isActive ? "opacity-100 text-gold" : "opacity-0"
                                  }`}
                                  aria-hidden="true"
                                >
                                  {isActive ? (
                                    <CornerDownLeft className="h-3.5 w-3.5" />
                                  ) : (
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer Keyboard Legend */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-paper px-4 py-2.5 font-mono text-[11px] tabular-nums text-ink-muted sm:px-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span>↑↓ Navigate</span>
                  <span aria-hidden="true">·</span>
                  <span>↵ Open</span>
                  <span aria-hidden="true">·</span>
                  <span>Esc Close</span>
                </div>
                <span aria-live="polite">
                  {matchedAll.length} {matchedAll.length === 1 ? "result" : "results"} indexed
                </span>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
