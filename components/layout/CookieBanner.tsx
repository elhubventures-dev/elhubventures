"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { GA_MEASUREMENT_ID } from "@/lib/site";

const AI_REFERRER_ENGINES: { match: RegExp; engine: string }[] = [
  { match: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/i, engine: "chatgpt" },
  { match: /(^|\.)perplexity\.ai$/i, engine: "perplexity" },
  { match: /(^|\.)gemini\.google\.com$/i, engine: "gemini" },
  { match: /(^|\.)copilot\.microsoft\.com$/i, engine: "copilot" },
  { match: /(^|\.)claude\.ai$/i, engine: "claude" },
  { match: /(^|\.)you\.com$/i, engine: "you_com" },
  { match: /(^|\.)phind\.com$/i, engine: "phind" },
  { match: /(^|\.)meta\.ai$/i, engine: "meta_ai" },
  { match: /(^|\.)grok\.com$/i, engine: "grok" },
];

function detectAiReferral(): { engine: string; host: string } | null {
  try {
    if (document.referrer) {
      const refUrl = new URL(document.referrer);
      const host = refUrl.hostname.toLowerCase();
      for (const entry of AI_REFERRER_ENGINES) {
        if (entry.match.test(host)) {
          return { engine: entry.engine, host };
        }
      }
    }
    const utmSource = new URLSearchParams(window.location.search).get("utm_source")?.toLowerCase();
    if (utmSource) {
      if (utmSource.includes("chatgpt") || utmSource === "openai") {
        return { engine: "chatgpt", host: utmSource };
      }
      if (utmSource.includes("perplexity")) {
        return { engine: "perplexity", host: utmSource };
      }
      if (utmSource.includes("claude")) {
        return { engine: "claude", host: utmSource };
      }
      if (utmSource.includes("gemini")) {
        return { engine: "gemini", host: utmSource };
      }
      if (utmSource.includes("copilot")) {
        return { engine: "copilot", host: utmSource };
      }
    }
  } catch {
    return null;
  }
  return null;
}

function loadGoogleAnalytics() {
  if (document.getElementById("ga4-script") || !GA_MEASUREMENT_ID) return;
  window.dataLayer = window.dataLayer || [];
  function gtag(...args: unknown[]) {
    window.dataLayer.push(args);
  }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID);

  // Track AI search/answer engine referrals once per session (strictly post-consent)
  const aiRef = detectAiReferral();
  if (aiRef && !window.sessionStorage.getItem("elhub_ai_ref_tracked")) {
    window.sessionStorage.setItem("elhub_ai_ref_tracked", aiRef.engine);
    gtag("set", "user_properties", { ai_referral_source: aiRef.engine });
    gtag("event", "ai_referral_session", {
      ai_engine: aiRef.engine,
      referrer_host: aiRef.host,
      landing_path: window.location.pathname,
    });
  }

  const script = document.createElement("script");
  script.id = "ga4-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = window.localStorage.getItem("cookieConsentAccepted") === "yes";
    if (accepted) {
      loadGoogleAnalytics();
      return;
    }
    setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper p-4"
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">
          We use analytics cookies to improve performance and user experience. See our{" "}
          <a href="/privacy" className="text-ink underline underline-offset-2">
            Privacy Policy
          </a>
          .
        </p>
        <Button
          onClick={() => {
            window.localStorage.setItem("cookieConsentAccepted", "yes");
            setVisible(false);
            loadGoogleAnalytics();
          }}
        >
          Accept
        </Button>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    Calendly?: { initPopupWidget: (options: { url: string }) => void };
  }
}
