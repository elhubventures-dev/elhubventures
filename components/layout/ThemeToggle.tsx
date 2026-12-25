"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";

export function ThemeToggle({
  variant = "segmented",
  className = "",
}: {
  variant?: "segmented" | "compact";
  className?: string;
}) {
  const { theme, mounted, setTheme, toggle } = useTheme();
  const isDark = mounted && theme === "dark";

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={`flex h-11 w-11 items-center justify-center rounded-sm border border-rule bg-paper-raised text-ink transition-colors duration-150 hover:border-gold hover:text-gold ${className}`}
      >
        {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
      </button>
    );
  }

  return (
    <div
      className={`inline-flex items-center border border-rule bg-paper p-0.5 ${className}`}
      role="group"
      aria-label="Color theme"
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={!isDark}
        className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
          !isDark ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"
        }`}
      >
        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Light</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={isDark}
        className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
          isDark ? "bg-gold text-[#070b14]" : "text-ink-muted hover:text-ink"
        }`}
      >
        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Dark</span>
      </button>
    </div>
  );
}
