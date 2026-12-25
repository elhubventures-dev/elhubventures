"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  CLIENT_REVIEWS,
  REVIEW_DISCIPLINES,
  REVIEW_INDUSTRIES,
  type ReviewDiscipline,
  type ReviewIndustry,
} from "@/lib/site";

export function TestimonialReviewModal({
  initialIndustry = "All",
  initialDiscipline = "All",
  triggerLabel = "Filter all client reviews",
  triggerVariant = "secondary",
  showPreviewQuotes = false,
}: {
  initialIndustry?: "All" | ReviewIndustry;
  initialDiscipline?: "All" | ReviewDiscipline;
  triggerLabel?: string;
  triggerVariant?: "primary" | "secondary" | "ghost";
  showPreviewQuotes?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [industry, setIndustry] = useState<"All" | ReviewIndustry>(initialIndustry);
  const [discipline, setDiscipline] = useState<"All" | ReviewDiscipline>(initialDiscipline);

  const openWithFilters = (
    nextIndustry: "All" | ReviewIndustry = initialIndustry,
    nextDiscipline: "All" | ReviewDiscipline = initialDiscipline
  ) => {
    setIndustry(nextIndustry);
    setDiscipline(nextDiscipline);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filteredReviews = useMemo(() => {
    return CLIENT_REVIEWS.filter((review) => {
      const industryMatch = industry === "All" || review.industry === industry;
      const disciplineMatch = discipline === "All" || review.discipline === discipline;
      return industryMatch && disciplineMatch;
    });
  }, [industry, discipline]);

  const hasActiveFilter = industry !== "All" || discipline !== "All";

  const resetFilters = () => {
    setIndustry("All");
    setDiscipline("All");
  };

  const featuredPreview = CLIENT_REVIEWS.slice(0, 3);

  return (
    <>
      {showPreviewQuotes ? (
        <div className="space-y-4 border-t border-rule pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold tracking-[0.1em] text-gold">
              Executive Perspectives
            </p>
            <button
              type="button"
              onClick={() => openWithFilters("All", "All")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition-colors hover:text-gold"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>Filter all {CLIENT_REVIEWS.length} reviews</span>
            </button>
          </div>

          <div className="divide-y divide-rule border-y border-rule">
            {featuredPreview.map((item) => (
              <blockquote key={item.id} className="py-4">
                <p className="font-display text-base leading-relaxed text-ink">
                  “{item.quote}”
                </p>
                <footer className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>
                    <strong className="font-semibold text-ink">{item.name}</strong> · {item.role},{" "}
                    {item.organization}
                  </span>
                  <button
                    type="button"
                    onClick={() => openWithFilters(item.industry, "All")}
                    className="font-mono text-[11px] text-gold transition-colors hover:underline underline-offset-4"
                  >
                    {item.industry} · {item.discipline}
                  </button>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant={triggerVariant}
          onClick={() => openWithFilters(initialIndustry, initialDiscipline)}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>{triggerLabel}</span>
        </Button>
      )}

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Client testimonial review directory"
        >
          <button
            type="button"
            className="absolute inset-0 bg-[#070b14]/70 backdrop-blur-[2px]"
            aria-label="Close reviews modal"
            onClick={() => setOpen(false)}
          />

          <div className="panel-fade relative z-10 flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-md border border-rule bg-paper shadow-[0_28px_80px_rgba(7,11,20,0.42)]">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-rule bg-paper-raised px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.12em] text-gold">
                  Verified Client Feedback
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-medium text-ink sm:text-3xl">
                  Client Reviews by Industry &amp; Practice
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close reviews modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-rule text-ink-muted transition-colors hover:border-gold hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Dual Filter Controls */}
            <div className="space-y-4 border-b border-rule bg-paper-raised/70 px-6 py-5 sm:px-8">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-muted">
                  Industry
                </p>
                <div
                  className="flex flex-wrap gap-1.5"
                  role="tablist"
                  aria-label="Filter reviews by industry"
                >
                  {REVIEW_INDUSTRIES.map((item) => {
                    const active = industry === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setIndustry(item)}
                        className={`whitespace-nowrap border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                          active
                            ? "border-ink bg-ink text-paper"
                            : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
                        }`}
                      >
                        {item === "All" ? "All Industries" : item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-muted">
                  Service Discipline
                </p>
                <div
                  className="flex flex-wrap gap-1.5"
                  role="tablist"
                  aria-label="Filter reviews by service discipline"
                >
                  {REVIEW_DISCIPLINES.map((item) => {
                    const active = discipline === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setDiscipline(item)}
                        className={`whitespace-nowrap border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                          active
                            ? "border-gold bg-gold text-[#ffffff] dark:text-[#070b14]"
                            : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
                        }`}
                      >
                        {item === "All" ? "All Disciplines" : item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <p className="font-mono tabular-nums text-ink-muted">
                  Showing <strong className="text-ink">{filteredReviews.length}</strong> of{" "}
                  {CLIENT_REVIEWS.length} client reviews
                </p>
                {hasActiveFilter ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 font-semibold text-gold hover:underline underline-offset-4"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset filters</span>
                  </button>
                ) : null}
              </div>
            </div>

            {/* Scrollable Review Ledger */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              {filteredReviews.length === 0 ? (
                <div className="border border-rule bg-paper-raised p-10 text-center">
                  <p className="font-display text-2xl text-ink">
                    No reviews match this exact combination
                  </p>
                  <p className="mt-2 text-sm text-ink-muted">
                    No published review pairs {industry} with {discipline} yet. Reset or widen one
                    filter to inspect related delivery feedback.
                  </p>
                  <div className="mt-5">
                    <Button type="button" variant="secondary" onClick={resetFilters}>
                      Show all {CLIENT_REVIEWS.length} reviews
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {filteredReviews.map((review) => (
                    <article
                      key={review.id}
                      className="flex flex-col justify-between border border-rule bg-paper-raised p-6"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                          <span className="font-semibold text-gold">{review.industry}</span>
                          <span aria-hidden="true">·</span>
                          <span>{review.discipline}</span>
                          <span aria-hidden="true">·</span>
                          <span>{review.location}</span>
                        </div>

                        <blockquote className="mt-4 font-display text-lg leading-relaxed text-ink">
                          “{review.quote}”
                        </blockquote>

                        <p className="mt-4 border-t border-rule pt-3 font-mono text-xs tabular-nums text-ink">
                          Outcome: <span className="text-gold">{review.outcomeMetric}</span>
                        </p>
                      </div>

                      <div className="mt-5 flex items-end justify-between gap-3 border-t border-rule pt-4">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center border border-rule bg-paper font-mono text-xs font-semibold text-gold"
                            aria-hidden="true"
                          >
                            {review.initials}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-ink">{review.name}</p>
                            <p className="text-xs text-ink-muted">
                              {review.role}, {review.organization}
                            </p>
                            <p className="mt-0.5 text-[11px] text-ink-muted">{review.engagement}</p>
                          </div>
                        </div>

                        <Button
                          href={`/contact?service=${review.serviceKey}&brief=${encodeURIComponent(
                            `Interested in ${review.discipline} work in ${review.industry} (similar to ${review.organization}).`
                          )}`}
                          variant="ghost"
                          className="text-xs"
                          onClick={() => setOpen(false)}
                        >
                          <span>Brief similar</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Quiet Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule bg-paper-raised px-6 py-4 sm:px-8">
              <p className="text-xs text-ink-muted">
                Every engagement ships with 100% client code ownership and documented SLAs.
              </p>
              <Button href="/contact" onClick={() => setOpen(false)}>
                <span>Start a project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
