"use client";

import { Search } from "lucide-react";
import { openCommandSearch } from "@/components/interactive/CommandSearch";

export function CommandSearchTrigger({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openCommandSearch}
      aria-label="Open global command search (Cmd+K or Ctrl+K)"
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border border-rule bg-paper px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors duration-150 hover:border-gold hover:text-ink ${className}`}
    >
      <Search className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
      <span>Quick Search</span>
      <span className="font-mono text-[10px] tabular-nums text-ink-muted/90">⌘K</span>
    </button>
  );
}
