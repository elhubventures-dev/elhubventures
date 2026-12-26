"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { SERVICE_GROUPS, SERVICES, type ServiceGroup } from "@/content/services";

type TabId = "all" | ServiceGroup;

const TAB_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 35,
  mass: 0.65,
};

const CARD_SPRING = {
  type: "spring" as const,
  stiffness: 360,
  damping: 27,
  mass: 0.72,
};

const HEADER_SPRING = {
  type: "spring" as const,
  stiffness: 390,
  damping: 32,
  mass: 0.7,
};

const EXIT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ServicesDirectory() {
  const [activeGroup, setActiveGroup] = useState<TabId>("all");

  const tabs = useMemo(
    () => [
      { id: "all" as const, label: "All Practices" },
      ...SERVICE_GROUPS.map((group) => ({ id: group.id as TabId, label: group.label })),
    ],
    [],
  );

  const visibleGroups = useMemo(() => {
    const groups =
      activeGroup === "all"
        ? SERVICE_GROUPS
        : SERVICE_GROUPS.filter((group) => group.id === activeGroup);

    let runningOrder = 0;
    return groups.map((group) => {
      const startOrder = runningOrder;
      const items = SERVICES.filter((service) => service.group === group.id).map((service, idx) => ({
        service,
        localIndex: idx,
        staggerOrder: runningOrder++,
      }));
      return { group, startOrder, items };
    });
  }, [activeGroup]);

  const matchingCount = useMemo(() => {
    if (activeGroup === "all") return SERVICES.length;
    return SERVICES.filter((service) => service.group === activeGroup).length;
  }, [activeGroup]);

  return (
    <MotionConfig reducedMotion="user">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
          <div
            className="flex flex-wrap items-center gap-1 bg-paper-subtle p-1"
            role="tablist"
            aria-label="Filter service practices"
          >
            {tabs.map((tab) => {
              const active = activeGroup === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`service-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="services-directory-panel"
                  onClick={() => setActiveGroup(tab.id)}
                  className={`relative shrink-0 whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:z-20 ${
                    active ? "text-paper" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="services-active-tab"
                      transition={TAB_SPRING}
                      className="absolute inset-0 bg-ink"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={activeGroup}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14, ease: EXIT_EASE }}
              className="font-mono text-xs tabular-nums text-ink-muted"
              aria-live="polite"
            >
              {matchingCount} {matchingCount === 1 ? "practice" : "practices"}
            </motion.p>
          </AnimatePresence>
        </div>

        <div
          id="services-directory-panel"
          role="tabpanel"
          aria-labelledby={`service-tab-${activeGroup}`}
          className="mt-12"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeGroup}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                y: -6,
                transition: { duration: 0.12, ease: EXIT_EASE },
              }}
              className="space-y-16"
            >
              {visibleGroups.map(({ group, startOrder, items }) => (
                <div key={group.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      ...HEADER_SPRING,
                      delay: Math.min(startOrder * 0.024, 0.12),
                    }}
                    className="flex items-baseline justify-between gap-4 border-b border-rule pb-3"
                  >
                    <h2 className="font-display text-3xl font-medium text-ink">{group.label}</h2>
                    <span className="font-mono text-xs tabular-nums text-ink-muted">
                      {String(items.length).padStart(2, "0")} capabilities
                    </span>
                  </motion.div>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map(({ service, localIndex, staggerOrder }) => (
                      <motion.div
                        key={service.slug}
                        initial={{ opacity: 0, y: 14, scale: 0.975 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          ...CARD_SPRING,
                          delay: Math.min(staggerOrder * 0.032, 0.22),
                        }}
                        className="h-full"
                      >
                        <ServiceCard service={service} index={localIndex} />
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
