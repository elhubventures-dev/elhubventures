"use client";

import Link from "next/link";
import { useCallback } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "@/content/services";

export function ServiceCard({
  service,
  index,
  featuredSpan = false,
}: {
  service: Service;
  index?: number;
  featuredSpan?: boolean;
}) {
  const indexLabel = typeof index === "number" ? `${String(index + 1).padStart(2, "0")}.` : null;

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }, []);

  return (
    <article
      onPointerMove={handlePointerMove}
      className={`service-card-glow group flex h-full flex-col justify-between p-6 sm:p-7 ${
        featuredSpan ? "lg:col-span-2" : ""
      }`}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-4 text-xs text-ink-muted">
          <span className="font-medium tracking-[0.06em] text-gold">
            {indexLabel ? (
              <span className="mr-1.5 font-mono tabular-nums">{indexLabel}</span>
            ) : null}
            {service.shortTitle}
          </span>
          <span className="capitalize">{service.group}</span>
        </div>

        <h3 className="mt-4 font-display text-2xl font-medium leading-snug text-ink">
          <Link href={`/services/${service.slug}`} className="transition-colors hover:text-gold">
            {service.title}
          </Link>
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">{service.summary}</p>
      </div>

      <div className="relative z-10 mt-7 flex items-center justify-between gap-4 border-t border-rule pt-4 transition-colors duration-200 group-hover:border-gold/30">
        <p className="truncate text-xs text-ink-muted">{service.tags.join(" · ")}</p>
        <Link
          href={`/services/${service.slug}`}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-ink transition-colors group-hover:text-gold"
        >
          <span>Explore</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
