"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Container } from "@/components/ui/Container";

type LogoEntry = {
  name: string;
  category: string;
  mark: React.ReactNode;
};

const PARTNER_AND_CLIENT_LOGOS: readonly LogoEntry[] = [
  {
    name: "FinTrack Group",
    category: "Fintech",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M4 18V6H14" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8 14L13 9L16 12L20 7" stroke="var(--gold)" strokeWidth="1.7" />
      </svg>
    ),
  },
  {
    name: "AWS Partner Network",
    category: "Cloud Partner",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 12L20 7.5M12 12V21M12 12L4 7.5" stroke="var(--gold)" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    name: "HealthPulse Labs",
    category: "Healthcare",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6 12H9.5L11.5 8L13.5 16L15.5 12H18" stroke="var(--gold)" strokeWidth="1.7" />
      </svg>
    ),
  },
  {
    name: "MarketEdge Commerce",
    category: "Commerce",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M4 18V7L10 13L15 8L20 13V18" stroke="currentColor" strokeWidth="1.7" />
        <path d="M4 18H20" stroke="var(--gold)" strokeWidth="1.7" />
      </svg>
    ),
  },
  {
    name: "Google Analytics Certified",
    category: "Growth Partner",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M5 19V14" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
        <path d="M12 19V10" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
        <path d="M19 19V5" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="square" />
      </svg>
    ),
  },
  {
    name: "TeamSync Systems",
    category: "Enterprise SaaS",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <circle cx="9" cy="12" r="5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="15" cy="12" r="5" stroke="var(--gold)" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    name: "NovaCloud Logistics",
    category: "Infrastructure",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M4 16L12 5L20 16H4Z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8.5 16L12 11L15.5 16" stroke="var(--gold)" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    name: "Meta Business Partner",
    category: "Acquisition",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M4 15C4 10.5 6.8 8 9 8C11.2 8 12.8 16 15 16C17.2 16 20 13.5 20 9"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <circle cx="9" cy="8" r="1.5" fill="var(--gold)" />
        <circle cx="15" cy="16" r="1.5" fill="var(--gold)" />
      </svg>
    ),
  },
  {
    name: "Meridian Pay",
    category: "Digital Banking",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path d="M4 12H20" stroke="var(--gold)" strokeWidth="1.5" />
        <path d="M12 4C14.5 7 14.5 17 12 20" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    ),
  },
] as const;

function LogoStrip({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul
      aria-hidden={duplicate || undefined}
      className={`flex shrink-0 items-center ${duplicate ? "marquee-duplicate" : ""}`}
    >
      {PARTNER_AND_CLIENT_LOGOS.map((item) => (
        <li
          key={item.name}
          className="group flex shrink-0 items-center gap-3 border-r border-rule px-7 py-3.5 text-ink-muted transition-colors duration-150 hover:text-ink sm:px-9"
        >
          <span className="shrink-0 text-ink/80 transition-colors duration-150 group-hover:text-ink">
            {item.mark}
          </span>
          <div className="whitespace-nowrap">
            <span className="block font-display text-sm font-medium tracking-[0.01em] text-ink">
              {item.name}
            </span>
            <span className="block font-mono text-[10px] tracking-[0.06em] text-ink-muted">
              {item.category}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function LogoMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      aria-label="Clients and certified technology partners"
      className="border-b border-rule bg-paper py-5"
    >
      <Container className="mb-3 flex items-center justify-between gap-4">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-gold">
          Trusted by Client Teams &amp; Certified Partners
        </p>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          aria-label={paused ? "Resume logo ticker" : "Pause logo ticker"}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted transition-colors hover:text-ink"
        >
          {paused ? (
            <>
              <Play className="h-3 w-3 text-gold" aria-hidden="true" />
              <span>Resume</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      </Container>

      <div className="marquee-viewport marquee-mask overflow-hidden border-y border-rule bg-paper-raised">
        <div className="marquee-track" data-paused={paused}>
          <LogoStrip />
          <LogoStrip duplicate />
        </div>
      </div>
    </section>
  );
}
