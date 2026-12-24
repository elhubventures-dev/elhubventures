"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Clock, Mail, MapPin, Phone, Sun } from "lucide-react";
import { HUBS, type HubItem } from "@/lib/site";

type HubLiveStatus = {
  localTime: string;
  localDay: string;
  isOpen: boolean;
};

function computeHubStatus(hub: HubItem, now: Date): HubLiveStatus {
  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: hub.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const dayFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: hub.timezone,
    weekday: "short",
  });

  const localTime = timeFmt.format(now);
  const localDay = dayFmt.format(now);
  const hour = Number(localTime.split(":")[0]);
  const isWeekday = localDay !== "Sat" && localDay !== "Sun";
  const isOpen = isWeekday && hour >= hub.openHour && hour < hub.closeHour;

  return { localTime, localDay, isOpen };
}

export function GlobalHubsExplorer() {
  const [selectedCode, setSelectedCode] = useState<HubItem["code"]>("NG");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const activeHub = HUBS.find((hub) => hub.code === selectedCode) ?? HUBS[0];
  const activeStatus = now ? computeHubStatus(activeHub, now) : null;

  return (
    <div className="border border-rule bg-paper-raised">
      {/* Hub Selector Bar */}
      <div
        className="grid grid-cols-2 border-b border-rule sm:grid-cols-4"
        role="tablist"
        aria-label="Global offices"
      >
        {HUBS.map((hub) => {
          const isSelected = hub.code === activeHub.code;
          const status = now ? computeHubStatus(hub, now) : null;

          return (
            <button
              key={hub.code}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedCode(hub.code)}
              className={`relative border-r border-rule px-5 py-4 text-left transition-colors duration-150 last:border-r-0 ${
                isSelected
                  ? "bg-paper text-ink"
                  : "bg-transparent text-ink-muted hover:bg-paper/60 hover:text-ink"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-gold">{hub.code}</span>
                <span className="font-mono text-xs tabular-nums text-ink-muted">
                  {status ? status.localTime : hub.tzLabel}
                </span>
              </div>
              <span className="mt-1.5 block font-display text-lg font-medium text-ink">
                {hub.city}
              </span>
              {isSelected ? (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gold" aria-hidden="true" />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Selected Hub Details */}
      <div
        key={activeHub.code}
        className="panel-fade grid gap-8 p-6 sm:p-8 lg:grid-cols-12"
        role="tabpanel"
      >
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-semibold tracking-[0.08em] text-gold">{activeHub.name}</span>
            <span aria-hidden="true" className="text-rule-strong">
              /
            </span>
            {activeStatus ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                {activeStatus.isOpen ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    <span>
                      Open now · {activeStatus.localDay}{" "}
                      <span className="font-mono tabular-nums">{activeStatus.localTime}</span>
                    </span>
                  </>
                ) : (
                  <>
                    <Clock className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    <span>
                      After hours · {activeStatus.localDay}{" "}
                      <span className="font-mono tabular-nums">{activeStatus.localTime}</span>
                    </span>
                  </>
                )}
              </span>
            ) : (
              <span className="text-ink-muted">{activeHub.officeHours}</span>
            )}
          </div>

          <h3 className="mt-3 font-display text-3xl font-medium text-ink">
            {activeHub.city} Delivery Desk
          </h3>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-muted">
            {activeHub.focus}
          </p>

          <div className="mt-6 space-y-2.5 border-t border-rule pt-5 text-sm text-ink-muted">
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span className="text-ink">{activeHub.location}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{activeHub.officeHours}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between border border-rule bg-paper p-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.08em] text-gold">Direct Channels</p>
            <ul className="mt-4 divide-y divide-rule text-sm">
              <li className="py-3">
                <a
                  href={`mailto:${activeHub.email}`}
                  className="flex items-center justify-between gap-3 text-ink transition-colors hover:text-gold"
                >
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                    <span>{activeHub.email}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                </a>
              </li>
              {activeHub.phone && activeHub.phoneHref ? (
                <li className="py-3">
                  <a
                    href={activeHub.phoneHref}
                    className="flex items-center justify-between gap-3 text-ink transition-colors hover:text-gold"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{activeHub.phone}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  </a>
                </li>
              ) : null}
              {activeHub.whatsapp ? (
                <li className="py-3">
                  <a
                    href={activeHub.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 font-medium text-ink transition-colors hover:text-gold"
                  >
                    <span>Message {activeHub.city} desk on WhatsApp</span>
                    <ArrowUpRight className="h-4 w-4 text-gold" aria-hidden="true" />
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <p className="mt-6 border-t border-rule pt-4 text-xs leading-relaxed text-ink-muted">
            All four regional desks operate as one unified engineering team with weekly sprint demos
            and guaranteed 1-hour critical support SLA.
          </p>
        </div>
      </div>
    </div>
  );
}
