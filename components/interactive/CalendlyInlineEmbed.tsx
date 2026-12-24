"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { CALENDLY_URL } from "@/lib/site";

export function CalendlyInlineEmbed({
  prefillName,
  prefillEmail,
  height = 660,
  compactHeader = false,
}: {
  prefillName?: string;
  prefillEmail?: string;
  height?: number;
  compactHeader?: boolean;
}) {
  const { theme, mounted } = useTheme();
  const [loaded, setLoaded] = useState(false);

  const isDark = mounted && theme === "dark";

  const embedUrl = useMemo(() => {
    const params = new URLSearchParams({
      hide_gdpr_banner: "1",
      hide_event_type_details: compactHeader ? "1" : "0",
      background_color: isDark ? "1a1e28" : "fffcf7",
      text_color: isDark ? "f6f3ec" : "12151c",
      primary_color: isDark ? "d4b45a" : "8a6d14",
    });

    if (prefillName?.trim()) {
      params.set("name", prefillName.trim());
    }
    if (prefillEmail?.trim()) {
      params.set("email", prefillEmail.trim());
    }

    return `${CALENDLY_URL}?${params.toString()}`;
  }, [isDark, prefillName, prefillEmail, compactHeader]);

  return (
    <div className="border border-rule bg-paper-raised">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper px-5 py-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink">
          <span className="inline-flex items-center gap-1.5 font-semibold text-gold">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>30-Minute Discovery Call</span>
          </span>
          <span aria-hidden="true" className="text-rule-strong">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-ink-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Live availability in your local timezone</span>
          </span>
        </div>

        <a
          href={CALENDLY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-ink transition-colors hover:text-gold"
        >
          <span>Open in new tab</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="relative w-full overflow-hidden bg-paper-raised" style={{ height: `${height}px` }}>
        {!loaded ? (
          <div
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-paper-raised px-6 text-center"
            aria-live="polite"
          >
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-rule border-t-gold" />
            <p className="font-display text-lg text-ink">Loading live availability...</p>
            <p className="max-w-sm text-xs text-ink-muted">
              Connecting to the EL-HUB VENTURES scheduling calendar.
            </p>
          </div>
        ) : null}

        <iframe
          key={embedUrl}
          src={embedUrl}
          title="Schedule a 30-minute discovery call with EL-HUB VENTURES"
          className="h-full w-full border-0"
          loading="lazy"
          onLoad={() => setLoaded(true)}
        />
      </div>
    </div>
  );
}
