"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export function Dialog({
  open,
  title,
  onClose,
  maxWidthClass = "max-w-lg",
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#070b14]/70 backdrop-blur-[2px]"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        className={`panel-fade relative max-h-[92vh] w-full ${maxWidthClass} overflow-auto rounded-md border border-rule bg-paper-raised p-6 shadow-[0_24px_60px_rgba(7,11,20,0.32)] sm:p-7`}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-rule pb-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <button
            type="button"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-rule text-ink-muted transition-colors hover:border-gold hover:text-ink"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
