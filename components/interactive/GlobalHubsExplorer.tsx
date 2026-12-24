"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { HUBS, type HubItem } from "@/lib/site";

type HubLiveStatus = {
  localTime: string;
  localDay: string;
  localDate: string;
  isActive: boolean;
  scheduleNote: string;
};

const HUB_MINUTES: Record<HubItem["code"], { open: number; close: number }> = {
  NG: { open: 9 * 60, close: 18 * 60 },
  CA: { open: 9 * 60, close: 17 * 60 + 30 },
  UK: { open: 9 * 60, close: 17 * 60 + 30 },
  CM: { open: 8 * 60 + 30, close: 17 * 60 + 30 },
};

function formatDuration(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
}

function computeHubStatus(hub: HubItem, now: Date): HubLiveStatus {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: hub.timezone,
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const rawHour = Number(get("hour"));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(get("minute"));
  const second = get("second").padStart(2, "0");
  const localDay = get("weekday");
  const localDate = `${localDay}, ${get("day")} ${get("month")}`;
  const localTime = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:${second}`;

  const currentMinutes = hour * 60 + minute;
  const { open, close } = HUB_MINUTES[hub.code];
  const isWeekday = localDay !== "Sat" && localDay !== "Sun";
  const isActive = isWeekday && currentMinutes >= open && currentMinutes < close;

  let scheduleNote = "Replies next business morning";
  if (isActive) {
    scheduleNote = `Closes in ${formatDuration(close - currentMinutes)}`;
  } else if (isWeekday && currentMinutes < open) {
    scheduleNote = `Opens in ${formatDuration(open - currentMinutes)}`;
  } else if (localDay === "Fri" || localDay === "Sat" || localDay === "Sun") {
    const openH = String(Math.floor(open / 60)).padStart(2, "0");
    const openM = String(open % 60).padStart(2, "0");
    scheduleNote = `Opens Mon ${openH}:${openM}`;
  }

  return { localTime, localDay, localDate, isActive, scheduleNote };
}

function StatusBadge({
  active,
  ready,
  detailed = false,
}: {
  active: boolean;
  ready: boolean;
  detailed?: boolean;
}) {
  if (!ready) {
    return (
      <span className="inline-flex items-center gap-1.5 border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-rule-strong" aria-hidden="true" />
        <span>Syncing</span>
      </span>
    );
  }

  if (active) {
    return (
      <span className="inline-flex items-center gap-1.5 border border-emerald-700/30 bg-emerald-700/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        </span>
        <span>{detailed ? "Active · Desk Open" : "Active"}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
      <span className="h-1.5 w-1.5 rounded-full bg-ink-muted/55" aria-hidden="true" />
      <span>{detailed ? "Inactive · After Hours" : "Inactive"}</span>
    </span>
  );
}

export function GlobalHubsExplorer() {
  const [selectedCode, setSelectedCode] = useState<HubItem["code"]>("NG");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const statuses = now
    ? Object.fromEntries(HUBS.map((hub) => [hub.code, computeHubStatus(hub, now)])) as Record<
        HubItem["code"],
        HubLiveStatus
      >
    : null;

  const activeCount = statuses
    ? Object.values(statuses).filter((item) => item.isActive).length
    : 0;

  const activeHub = HUBS.find((hub) => hub.code === selectedCode) ?? HUBS[0];
  const activeStatus = statuses ? statuses[activeHub.code] : null;

  return (
    <div className="border border-rule bg-paper-raised">
      {/* Global Coverage Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper px-5 py-3 text-xs">
        <p className="font-medium text-ink-muted">
          Live regional desk status across Abuja, Ontario, Birmingham, and Limbe
        </p>
        <p className="font-mono tabular-nums text-ink">
          {statuses
            ? `${activeCount} of ${HUBS.length} desks active now`
            : "Synchronizing local clocks..."}
        </p>
      </div>

      {/* Interactive 4-Hub Selector Bar with Ticking Local Clocks & Live Badges */}
      <div
        className="grid grid-cols-1 divide-y divide-rule border-b border-rule sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        role="tablist"
        aria-label="Global offices"
      >
        {HUBS.map((hub) => {
          const isSelected = hub.code === activeHub.code;
          const status = statuses ? statuses[hub.code] : null;

          return (
            <button
              key={hub.code}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedCode(hub.code)}
              className={`relative px-5 py-4 text-left transition-colors duration-150 ${
                isSelected
                  ? "bg-paper text-ink"
                  : "bg-transparent text-ink-muted hover:bg-paper/60 hover:text-ink"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-gold">{hub.code}</span>
                <StatusBadge active={Boolean(status?.isActive)} ready={Boolean(status)} />
              </div>

              <span className="mt-2.5 block font-display text-lg font-medium text-ink">
                {hub.city}
              </span>

              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="font-mono text-sm font-medium tabular-nums text-ink">
                  {status ? status.localTime : "--:--:--"}
                </span>
                <span className="truncate font-mono text-[11px] text-ink-muted">
                  {status ? status.localDay : ""} · {hub.tzLabel.split(" ")[0]}
                </span>
              </div>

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
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold tracking-[0.08em] text-gold">
              {activeHub.name}
            </span>
            <StatusBadge
              active={Boolean(activeStatus?.isActive)}
              ready={Boolean(activeStatus)}
              detailed
            />
          </div>

          <h3 className="mt-3 font-display text-3xl font-medium text-ink">
            {activeHub.city} Delivery Desk
          </h3>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-muted">
            {activeHub.focus}
          </p>

          {/* Prominent Ticking Local Clock Readout */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-rule bg-paper px-5 py-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.08em] text-gold">
                Local Office Time ({activeHub.tzLabel})
              </p>
              <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-ink sm:text-3xl">
                {activeStatus ? activeStatus.localTime : "--:--:--"}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono text-xs text-ink">
                {activeStatus ? activeStatus.localDate : activeHub.officeHours}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {activeStatus ? activeStatus.scheduleNote : activeHub.officeHours}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 text-sm text-ink-muted">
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
