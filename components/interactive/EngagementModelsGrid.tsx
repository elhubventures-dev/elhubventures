"use client";

import { useCurrency } from "@/components/layout/CurrencyProvider";
import { CurrencyToggle } from "@/components/layout/CurrencyToggle";
import { ENGAGEMENT_MODELS } from "@/lib/site";

export function EngagementModelsGrid({
  variant = "cards",
  showToggle = false,
}: {
  variant?: "cards" | "list";
  showToggle?: boolean;
}) {
  const { currency, config, formatFromUsd } = useCurrency();

  const formatModelPrice = (basePriceUsd: number, period: "project" | "month") => {
    const formatted = formatFromUsd(basePriceUsd, { rounded: true });
    return period === "month" ? `From ${formatted} / month` : `From ${formatted}`;
  };

  if (variant === "list") {
    return (
      <div>
        {showToggle ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <CurrencyToggle showLabel />
            {currency !== "USD" ? (
              <p className="font-mono text-[11px] tabular-nums text-ink-muted">
                Indicative conversion · 1 USD ≈ {config.symbol}
                {config.rateFromUsd.toLocaleString("en-US")}
              </p>
            ) : null}
          </div>
        ) : null}

        <ol className="divide-y divide-rule border-y border-rule">
          {ENGAGEMENT_MODELS.map((model, index) => (
            <li
              key={model.title}
              className="grid gap-4 py-8 sm:grid-cols-[4rem_1fr_auto]"
            >
              <p className="font-mono text-xs font-medium tabular-nums text-gold">
                {String(index + 1).padStart(2, "0")}.
              </p>
              <div>
                <h3 className="font-display text-2xl font-medium text-ink">{model.title}</h3>
                <p className="mt-2.5 max-w-2xl text-base text-ink-muted">{model.body}</p>
                <p className="mt-2 font-mono text-xs text-ink-muted">{model.cadence}</p>
              </div>
              <p className="font-mono text-base font-medium tabular-nums text-ink sm:text-right">
                {formatModelPrice(model.basePriceUsd, model.period)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div className="mt-10 border-t border-rule pt-10">
      {showToggle ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold tracking-[0.1em] text-gold">Commercial Models</p>
          <CurrencyToggle />
        </div>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-3">
        {ENGAGEMENT_MODELS.map((model) => (
          <div key={model.title} className="rounded-sm border border-rule bg-paper-raised p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="font-display text-xl font-medium text-ink">{model.title}</h3>
              <span className="font-mono text-sm font-medium tabular-nums text-gold">
                {formatModelPrice(model.basePriceUsd, model.period)}
              </span>
            </div>
            <p className="mt-2.5 text-sm text-ink-muted">{model.body}</p>
            <p className="mt-4 border-t border-rule pt-3 font-mono text-xs text-ink-muted">
              {model.cadence}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
