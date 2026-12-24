"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { PROCESS_STEPS } from "@/lib/site";

export function ProcessExplorer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = PROCESS_STEPS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? PROCESS_STEPS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === PROCESS_STEPS.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="border border-rule bg-paper-raised">
      {/* Interactive Stage Selector Bar */}
      <div
        className="grid grid-cols-2 border-b border-rule sm:grid-cols-4"
        role="tablist"
        aria-label="Delivery process stages"
      >
        {PROCESS_STEPS.map((step, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={step.number}
              type="button"
              role="tab"
              id={`process-tab-${step.number}`}
              aria-selected={isActive}
              aria-controls={`process-panel-${step.number}`}
              onClick={() => setActiveIndex(index)}
              className={`relative border-r border-rule px-5 py-5 text-left transition-colors duration-150 last:border-r-0 ${
                isActive
                  ? "bg-paper text-ink"
                  : "bg-transparent text-ink-muted hover:bg-paper/60 hover:text-ink"
              }`}
            >
              <span
                className={`block font-mono text-xs tabular-nums ${
                  isActive ? "font-semibold text-gold" : "text-ink-muted"
                }`}
              >
                {step.number} · {step.duration}
              </span>
              <span className="mt-1.5 block font-display text-lg font-medium text-ink sm:text-xl">
                {step.title}
              </span>
              {isActive ? (
                <span
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-gold"
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Active Stage Architectural Dossier */}
      <div
        key={current.number}
        id={`process-panel-${current.number}`}
        role="tabpanel"
        aria-labelledby={`process-tab-${current.number}`}
        className="panel-fade grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:p-10"
      >
        <div className="lg:col-span-6">
          <p className="font-mono text-xs tabular-nums text-gold">
            Stage {current.number} of 04 · {current.duration}
          </p>
          <h3 className="mt-3 font-display text-3xl font-medium text-ink">{current.title}</h3>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">{current.body}</p>

          <dl className="mt-7 space-y-4 border-t border-rule pt-6 text-sm">
            <div>
              <dt className="text-xs font-semibold tracking-[0.08em] text-gold">Client Cadence</dt>
              <dd className="mt-1 text-ink">{current.cadence}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-[0.08em] text-gold">Exit Criteria</dt>
              <dd className="mt-1 text-ink">{current.exitCriteria}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-between border border-rule bg-paper p-6 lg:col-span-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.08em] text-gold">
              Artifacts Delivered in {current.title}
            </p>
            <ul className="mt-4 divide-y divide-rule">
              {current.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3 py-3 text-sm text-ink">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-rule pt-4">
            <span className="font-mono text-xs tabular-nums text-ink-muted">
              Step {activeIndex + 1} / {PROCESS_STEPS.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous stage"
                className="flex h-9 w-9 items-center justify-center border border-rule text-ink transition-colors hover:border-gold hover:text-gold"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next stage"
                className="flex h-9 w-9 items-center justify-center border border-rule text-ink transition-colors hover:border-gold hover:text-gold"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
