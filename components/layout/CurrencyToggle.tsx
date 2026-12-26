"use client";

import { CURRENCIES, useCurrency } from "@/components/layout/CurrencyProvider";

export function CurrencyToggle({
  showLabel = false,
  className = "",
}: {
  showLabel?: boolean;
  className?: string;
}) {
  const { currency, setCurrency } = useCurrency();

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {showLabel ? (
        <span className="text-xs font-semibold tracking-[0.08em] text-ink-muted">Currency</span>
      ) : null}
      <div
        className="inline-flex items-center border border-rule bg-paper p-0.5"
        role="group"
        aria-label="Display currency"
      >
        {CURRENCIES.map((item) => {
          const active = currency === item.code;
          return (
            <button
              key={item.code}
              type="button"
              aria-pressed={active}
              title={`${item.name} (${item.region})`}
              onClick={() => setCurrency(item.code)}
              className={`whitespace-nowrap px-2.5 py-1.5 font-mono text-[11px] font-semibold tabular-nums transition-colors duration-150 ${
                active
                  ? "bg-ink text-paper"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {item.code}
            </button>
          );
        })}
      </div>
    </div>
  );
}
