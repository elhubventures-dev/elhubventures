"use client";

import { useMemo, useState } from "react";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { SERVICE_GROUPS, SERVICES, type ServiceGroup } from "@/content/services";

export function ServicesDirectory() {
  const [activeGroup, setActiveGroup] = useState<"all" | ServiceGroup>("all");

  const visibleGroups = useMemo(() => {
    if (activeGroup === "all") return SERVICE_GROUPS;
    return SERVICE_GROUPS.filter((group) => group.id === activeGroup);
  }, [activeGroup]);

  const matchingCount = useMemo(() => {
    if (activeGroup === "all") return SERVICES.length;
    return SERVICES.filter((service) => service.group === activeGroup).length;
  }, [activeGroup]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div
          className="flex flex-wrap items-center gap-1 bg-paper-subtle p-1"
          role="tablist"
          aria-label="Filter service practices"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === "all"}
            onClick={() => setActiveGroup("all")}
            className={`whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
              activeGroup === "all" ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"
            }`}
          >
            All Practices
          </button>
          {SERVICE_GROUPS.map((group) => {
            const active = activeGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveGroup(group.id)}
                className={`whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                  active ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs tabular-nums text-ink-muted">
          {matchingCount} {matchingCount === 1 ? "practice" : "practices"}
        </p>
      </div>

      <div className="mt-12 space-y-16">
        {visibleGroups.map((group) => {
          const items = SERVICES.filter((service) => service.group === group.id);
          return (
            <div key={group.id}>
              <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-3">
                <h2 className="font-display text-3xl font-medium text-ink">{group.label}</h2>
                <span className="font-mono text-xs tabular-nums text-ink-muted">
                  {String(items.length).padStart(2, "0")} capabilities
                </span>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((service, index) => (
                  <ServiceCard key={service.slug} service={service} index={index} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
