"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CurrencyCode = "USD" | "NGN" | "GBP" | "CAD";

export type CurrencyConfig = {
  code: CurrencyCode;
  symbol: string;
  name: string;
  region: string;
  locale: string;
  rateFromUsd: number;
  estimateRoundStep: number;
};

export const CURRENCIES: readonly CurrencyConfig[] = [
  {
    code: "USD",
    symbol: "$",
    name: "US Dollar",
    region: "Global",
    locale: "en-US",
    rateFromUsd: 1,
    estimateRoundStep: 500,
  },
  {
    code: "NGN",
    symbol: "₦",
    name: "Nigerian Naira",
    region: "Abuja HQ",
    locale: "en-NG",
    rateFromUsd: 1550,
    estimateRoundStep: 100_000,
  },
  {
    code: "GBP",
    symbol: "£",
    name: "British Pound",
    region: "UK Hub",
    locale: "en-GB",
    rateFromUsd: 0.79,
    estimateRoundStep: 250,
  },
  {
    code: "CAD",
    symbol: "C$",
    name: "Canadian Dollar",
    region: "Canada Hub",
    locale: "en-CA",
    rateFromUsd: 1.38,
    estimateRoundStep: 500,
  },
] as const;

const CURRENCY_MAP: Record<CurrencyCode, CurrencyConfig> = {
  USD: CURRENCIES[0],
  NGN: CURRENCIES[1],
  GBP: CURRENCIES[2],
  CAD: CURRENCIES[3],
};

const STORAGE_KEY = "elhub-currency";

function formatCompactValue(value: number, symbol: string) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}${symbol}${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) {
    const millions = abs / 1_000_000;
    return `${sign}${symbol}${millions >= 10 ? millions.toFixed(1) : millions.toFixed(2)}M`;
  }
  if (abs >= 10_000) return `${sign}${symbol}${Math.round(abs / 1_000)}k`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(1)}k`;
  return `${sign}${symbol}${Math.round(abs)}`;
}

type CurrencyContextValue = {
  currency: CurrencyCode;
  config: CurrencyConfig;
  setCurrency: (code: CurrencyCode) => void;
  convertFromUsd: (usdAmount: number) => number;
  convertToUsd: (localAmount: number) => number;
  formatFromUsd: (
    usdAmount: number,
    options?: { rounded?: boolean; compact?: boolean }
  ) => string;
  formatCompactFromUsd: (usdAmount: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
      if (stored && stored in CURRENCY_MAP) {
        setCurrencyState(stored);
      }
    } catch {
      // Ignore storage access errors in restricted iframes
    }
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo<CurrencyContextValue>(() => {
    const config = CURRENCY_MAP[currency];

    const convertFromUsd = (usdAmount: number) => usdAmount * config.rateFromUsd;
    const convertToUsd = (localAmount: number) =>
      config.rateFromUsd > 0 ? localAmount / config.rateFromUsd : localAmount;

    const formatFromUsd = (
      usdAmount: number,
      options?: { rounded?: boolean; compact?: boolean }
    ) => {
      const raw = usdAmount * config.rateFromUsd;
      const adjusted = options?.rounded
        ? Math.round(raw / config.estimateRoundStep) * config.estimateRoundStep
        : Math.round(raw);

      if (options?.compact) {
        return formatCompactValue(adjusted, config.symbol);
      }

      const formatted = new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 0,
      }).format(adjusted);
      return `${config.symbol}${formatted}`;
    };

    const formatCompactFromUsd = (usdAmount: number) =>
      formatCompactValue(usdAmount * config.rateFromUsd, config.symbol);

    return {
      currency,
      config,
      setCurrency,
      convertFromUsd,
      convertToUsd,
      formatFromUsd,
      formatCompactFromUsd,
    };
  }, [currency, setCurrency]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    const fallback = CURRENCY_MAP.USD;
    return {
      currency: "USD" as CurrencyCode,
      config: fallback,
      setCurrency: () => {},
      convertFromUsd: (usd: number) => usd,
      convertToUsd: (local: number) => local,
      formatFromUsd: (usd: number, options?: { rounded?: boolean; compact?: boolean }) => {
        const val = options?.rounded ? Math.round(usd / 500) * 500 : Math.round(usd);
        if (options?.compact) return formatCompactValue(val, "$");
        return `$${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(val)}`;
      },
      formatCompactFromUsd: (usd: number) => formatCompactValue(usd, "$"),
    };
  }
  return context;
}
