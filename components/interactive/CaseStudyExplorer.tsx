"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Layers, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  CASE_STUDIES,
  CASE_STUDY_CATEGORIES,
  type CaseStudy,
  type CaseStudyCategory,
} from "@/content/case-studies";

export function CaseStudyExplorer({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [activeCategory, setActiveCategory] = useState<"All" | CaseStudyCategory>("All");
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [comparisonMode, setComparisonMode] = useState<"after" | "before">("after");

  const cardNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const hasInteractedRef = useRef(false);

  const tabContainerRef = useRef<HTMLDivElement>(null);
  const tabNodesRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const filteredStudies = useMemo(() => {
    if (activeCategory === "All") return CASE_STUDIES;
    return CASE_STUDIES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const setCardRef = useCallback((slug: string) => {
    return (node: HTMLElement | null) => {
      if (node) {
        cardNodesRef.current.set(slug, node);
      } else {
        cardNodesRef.current.delete(slug);
      }
    };
  }, []);

  const setTabRef = useCallback((category: string) => {
    return (node: HTMLButtonElement | null) => {
      if (node) {
        tabNodesRef.current.set(category, node);
      } else {
        tabNodesRef.current.delete(category);
      }
    };
  }, []);

  // Measure and animate the sliding active category indicator
  useLayoutEffect(() => {
    const updateIndicator = () => {
      const container = tabContainerRef.current;
      const activeButton = tabNodesRef.current.get(activeCategory);
      if (!container || !activeButton) return;
      const containerRect = container.getBoundingClientRect();
      const buttonRect = activeButton.getBoundingClientRect();
      setIndicator({
        left: buttonRect.left - containerRect.left,
        width: buttonRect.width,
        ready: true,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [activeCategory]);

  // Capture First rects before updating category state
  const handleCategoryChange = (nextCategory: "All" | CaseStudyCategory) => {
    if (nextCategory === activeCategory) return;

    const rects = new Map<string, DOMRect>();
    cardNodesRef.current.forEach((node, slug) => {
      rects.set(slug, node.getBoundingClientRect());
    });
    prevRectsRef.current = rects;
    hasInteractedRef.current = true;
    setActiveCategory(nextCategory);
  };

  // Run FLIP repositioning for persisted cards + staggered entrance for newly appearing cards
  useLayoutEffect(() => {
    if (!hasInteractedRef.current) return;
    if (typeof window === "undefined") return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      prevRectsRef.current.clear();
      return;
    }

    const prevRects = prevRectsRef.current;
    const cleanups: (() => void)[] = [];
    let enteringIndex = 0;

    filteredStudies.forEach((study) => {
      const node = cardNodesRef.current.get(study.slug);
      if (!node) return;

      const prevRect = prevRects.get(study.slug);

      if (prevRect) {
        // FLIP: card persisted across filter change — glide smoothly from old position to new
        const nextRect = node.getBoundingClientRect();
        const dx = prevRect.left - nextRect.left;
        const dy = prevRect.top - nextRect.top;

        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          node.style.transition = "none";
          node.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          node.style.willChange = "transform";

          let timerId = 0;
          const cleanup = () => {
            node.style.transition = "";
            node.style.transform = "";
            node.style.willChange = "";
            window.clearTimeout(timerId);
          };

          const rafId = window.requestAnimationFrame(() => {
            node.getBoundingClientRect();
            node.style.transition = "transform 360ms cubic-bezier(0.16, 1, 0.3, 1)";
            node.style.transform = "translate3d(0, 0, 0)";
            timerId = window.setTimeout(cleanup, 400);
          });

          cleanups.push(() => {
            window.cancelAnimationFrame(rafId);
            cleanup();
          });
        }
      } else {
        // Staggered entrance for cards entering the filtered view
        const delayMs = enteringIndex * 55;
        enteringIndex += 1;

        node.style.transition = "none";
        node.style.opacity = "0";
        node.style.transform = "translate3d(0, 14px, 0) scale(0.985)";
        node.style.willChange = "transform, opacity";

        let timerId = 0;
        const cleanup = () => {
          node.style.transition = "";
          node.style.opacity = "";
          node.style.transform = "";
          node.style.willChange = "";
          window.clearTimeout(timerId);
        };

        const rafId = window.requestAnimationFrame(() => {
          node.getBoundingClientRect();
          node.style.transition = `transform 320ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, opacity 280ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`;
          node.style.opacity = "1";
          node.style.transform = "translate3d(0, 0, 0) scale(1)";
          timerId = window.setTimeout(cleanup, 380 + delayMs);
        });

        cleanups.push(() => {
          window.cancelAnimationFrame(rafId);
          cleanup();
        });
      }
    });

    prevRectsRef.current = new Map();

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [activeCategory, filteredStudies]);

  useEffect(() => {
    if (!selectedStudy) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedStudy(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedStudy]);

  const openStudy = (study: CaseStudy) => {
    setComparisonMode("after");
    setSelectedStudy(study);
  };

  return (
    <>
      {/* Interactive Filter Tabs with Sliding Active Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div
          ref={tabContainerRef}
          className="relative flex flex-wrap items-center gap-1 bg-paper-subtle p-1"
          role="tablist"
          aria-label="Filter delivery examples by discipline"
        >
          {indicator.ready ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-0 hidden bg-ink transition-[transform,width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] sm:block"
              style={{
                width: `${indicator.width}px`,
                transform: `translate3d(${indicator.left}px, 0, 0)`,
              }}
            />
          ) : null}

          {CASE_STUDY_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                ref={setTabRef(category)}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(category)}
                className={`relative z-10 whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? "bg-ink text-paper sm:bg-transparent"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs tabular-nums text-ink-muted">
          Showing {filteredStudies.length} of {CASE_STUDIES.length} delivery examples
        </p>
      </div>

      {/* Filtered Showcase Grid with FLIP + Stagger Transitions */}
      <div className={`mt-8 grid gap-6 ${compact ? "md:grid-cols-2" : "lg:grid-cols-2"}`}>
        {filteredStudies.map((study, index) => (
          <article
            key={study.slug}
            ref={setCardRef(study.slug)}
            className="card-surface group flex flex-col overflow-hidden"
          >
            <button
              type="button"
              onClick={() => openStudy(study)}
              className="img-zoom relative block aspect-[16/10] w-full overflow-hidden border-b border-rule bg-paper-subtle text-left"
              aria-label={`Inspect ${study.brand} case study dossier`}
            >
              <Image
                src={study.image}
                alt={`${study.brand} — ${study.title}`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12151c]/55 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-5 font-mono text-xs tabular-nums text-[#f6f3ec]">
                {String(index + 1).padStart(2, "0")} · {study.timeline}
              </span>
            </button>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span className="font-semibold text-gold">{study.brand}</span>
                  <span aria-hidden="true">·</span>
                  <span>{study.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{study.sector}</span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-medium leading-snug text-ink">
                  <button
                    type="button"
                    onClick={() => openStudy(study)}
                    className="text-left transition-colors hover:text-gold"
                  >
                    {study.title}
                  </button>
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{study.impact}</p>

                {/* Quantified Metrics Row */}
                <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-rule py-4">
                  {study.afterMetrics.map((metric) => (
                    <div key={metric.label}>
                      <dt className="text-[11px] leading-tight text-ink-muted">{metric.label}</dt>
                      <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-ink sm:text-base">
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                <p className="truncate text-xs text-ink-muted">
                  {study.stackItems.slice(0, 4).join(" · ")}
                </p>
                <button
                  type="button"
                  onClick={() => openStudy(study)}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors group-hover:text-gold"
                >
                  <span>Inspect dossier</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Editorial Slide-Over Case Study Drawer */}
      {selectedStudy ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedStudy.brand} case study details`}
        >
          <button
            type="button"
            className="absolute inset-0 bg-[#12151c]/65 backdrop-blur-[2px]"
            aria-label="Close case study drawer"
            onClick={() => setSelectedStudy(null)}
          />

          <div className="panel-fade relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-rule bg-paper shadow-[0_24px_80px_rgba(18,21,28,0.35)]">
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-rule bg-paper/95 px-6 py-4 backdrop-blur-md sm:px-8">
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span className="font-semibold text-gold">{selectedStudy.brand}</span>
                <span aria-hidden="true">/</span>
                <span>{selectedStudy.category}</span>
                <span aria-hidden="true">/</span>
                <span className="font-mono tabular-nums">{selectedStudy.timeline}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudy(null)}
                aria-label="Close dossier"
                className="flex h-9 w-9 items-center justify-center border border-rule text-ink-muted transition-colors hover:border-gold hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[16/9] w-full shrink-0 border-b border-rule bg-paper-subtle">
              <Image
                src={selectedStudy.image}
                alt={`${selectedStudy.brand} architectural overview`}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-cover"
              />
            </div>

            <div className="flex-1 space-y-8 p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.1em] text-gold">
                  {selectedStudy.sector}
                </p>
                <h3 className="mt-2 font-display text-3xl font-medium text-ink">
                  {selectedStudy.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-ink-muted">
                  {selectedStudy.impact}
                </p>
              </div>

              {/* Interactive Before / After State Comparison */}
              <div className="border border-rule bg-paper-raised p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
                  <p className="text-xs font-semibold tracking-[0.08em] text-gold">
                    Measured Outcome Toggle
                  </p>
                  <div
                    className="inline-flex border border-rule bg-paper p-0.5"
                    role="group"
                    aria-label="Compare before and after metrics"
                  >
                    <button
                      type="button"
                      aria-pressed={comparisonMode === "before"}
                      onClick={() => setComparisonMode("before")}
                      className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                        comparisonMode === "before"
                          ? "bg-ink text-paper"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      Before
                    </button>
                    <button
                      type="button"
                      aria-pressed={comparisonMode === "after"}
                      onClick={() => setComparisonMode("after")}
                      className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                        comparisonMode === "after"
                          ? "bg-gold text-[#fffcf7] dark:text-[#12151c]"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      After delivery
                    </button>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-ink">
                  {comparisonMode === "after" ? selectedStudy.after : selectedStudy.before}
                </p>

                <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-rule pt-5">
                  {(comparisonMode === "after"
                    ? selectedStudy.afterMetrics
                    : selectedStudy.beforeMetrics
                  ).map((metric) => (
                    <div key={metric.label}>
                      <dt className="text-xs text-ink-muted">{metric.label}</dt>
                      <dd
                        className={`mt-1 font-mono text-lg font-medium tabular-nums ${
                          comparisonMode === "after" ? "text-gold" : "text-ink"
                        }`}
                      >
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-4 border-t border-rule pt-6">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-gold">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Architecture &amp; Stack</span>
                </div>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {selectedStudy.architectureSummary}
                </p>
                <p className="font-mono text-xs text-ink">
                  {selectedStudy.stackItems.join(" · ")}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
                <Button
                  href={`/contact?service=${selectedStudy.serviceKey}&brief=${encodeURIComponent(
                    `Interested in a build similar to ${selectedStudy.brand} (${selectedStudy.title}).`
                  )}`}
                  onClick={() => setSelectedStudy(null)}
                >
                  <span>Brief a similar build</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <button
                  type="button"
                  onClick={() => setSelectedStudy(null)}
                  className="text-sm font-medium text-ink-muted hover:text-ink"
                >
                  Return to showcase
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
