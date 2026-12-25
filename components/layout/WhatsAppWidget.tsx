"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { HUBS } from "@/lib/site";

const OPTIONS = HUBS.filter((hub) => hub.whatsapp).map((hub) => ({
  label: hub.name,
  city: hub.city,
  phone: hub.phone ?? "",
  href: hub.whatsapp ?? "",
}));

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="fixed bottom-5 right-5 z-30 flex items-center gap-2">
      {open ? (
        <div
          id="whatsapp-menu"
          className="panel-fade absolute bottom-[calc(100%+0.75rem)] right-0 w-72 border border-rule bg-paper-raised p-5 shadow-[0_18px_40px_rgba(18,21,28,0.16)]"
          role="dialog"
          aria-label="Direct WhatsApp desks"
        >
          <div className="mb-3 flex items-start justify-between gap-3 border-b border-rule pb-3">
            <div>
              <p className="font-display text-base font-semibold text-ink">Direct Hub Desk</p>
              <p className="text-xs text-ink-muted">Message our regional offices on WhatsApp</p>
            </div>
            <button
              type="button"
              className="flex h-7 w-7 shrink-0 items-center justify-center text-ink-muted transition-colors hover:text-ink"
              aria-label="Close WhatsApp options"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="divide-y divide-rule">
            {OPTIONS.map((option) => (
              <li key={option.href}>
                <a
                  href={option.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block py-3 text-sm text-ink-muted transition-colors duration-150 hover:text-gold"
                >
                  <strong className="block font-medium text-ink">{option.label}</strong>
                  <span className="font-mono text-xs tabular-nums">{option.phone}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <ThemeToggle variant="compact" className="shadow-sm" />

      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-md bg-gold text-[#ffffff] shadow-sm transition-colors duration-150 hover:bg-gold-hover dark:text-[#070b14]"
        aria-expanded={open}
        aria-controls="whatsapp-menu"
        aria-label={open ? "Close WhatsApp desk options" : "Open WhatsApp desk options"}
        onClick={() => setOpen((value) => !value)}
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
