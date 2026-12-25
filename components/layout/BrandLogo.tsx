"use client";

import Link from "next/link";
import { useState } from "react";

type BrandLogoProps = {
  size?: "header" | "footer";
  priority?: boolean;
};

export function BrandLogo({ size = "header" }: BrandLogoProps) {
  const isHeader = size === "header";
  const [hoverCycle, setHoverCycle] = useState(0);

  const markClass = size === "footer" ? "h-10 w-10" : "h-8 w-8 sm:h-9 sm:w-9";
  const textClass =
    size === "footer"
      ? "text-lg sm:text-xl tracking-[-0.015em]"
      : "text-sm sm:text-base tracking-[-0.01em]";

  const handleMouseEnter = () => {
    if (isHeader) {
      setHoverCycle((count) => count + 1);
    }
  };

  return (
    <Link
      href="/"
      aria-label="EL-HUB VENTURES home"
      onMouseEnter={handleMouseEnter}
      className="group inline-flex shrink-0 items-center gap-3 whitespace-nowrap text-ink transition-colors duration-150"
    >
      {/* Swiss Architectural Chamfered Prism EH Mark with SVG stroke-draw & interactive re-trace */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${markClass} monogram-mark shrink-0 overflow-visible`}
        aria-hidden="true"
      >
        {/* Subtle calibration ticks revealed on hover */}
        {isHeader ? (
          <g className="monogram-corner" stroke="var(--gold)" strokeWidth="1.4" strokeLinecap="round">
            <path d="M1 8V2.5L2.5 1H8" />
            <path d="M32 1H37.5L39 2.5V8" />
            <path d="M39 32V37.5L37.5 39H32" />
            <path d="M8 39H2.5L1 37.5V32" />
          </g>
        ) : null}

        {/* Chamfered architectural outer octagon frame */}
        <path
          d="M9 2H31L38 9V31L31 38H9L2 31V9L9 2Z"
          pathLength={1}
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1.35"
          className={isHeader ? "monogram-stroke monogram-frame" : ""}
        />

        {/* Structural E spine & top/bottom beams */}
        <path
          d="M17.5 12H10.5V28H17.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="square"
          className={isHeader ? "monogram-stroke monogram-e" : ""}
        />

        {/* Parallel H architectural columns */}
        <path
          d="M22.5 11.5V28.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="square"
          className={isHeader ? "monogram-stroke monogram-h-left" : ""}
        />
        <path
          d="M30 11.5V28.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="square"
          className={isHeader ? "monogram-stroke monogram-h-right" : ""}
        />

        {/* Sovereign Cobalt conduit bridge linking E to H — re-traces on hover */}
        <path
          key={hoverCycle}
          d="M10.5 20H30"
          pathLength={1}
          stroke="var(--gold)"
          strokeWidth="2.5"
          strokeLinecap="square"
          className={
            isHeader
              ? hoverCycle > 0
                ? "monogram-retrace-once"
                : "monogram-stroke monogram-ligature"
              : ""
          }
        />

        {/* Precision anchor node */}
        <rect
          x="28.5"
          y="18.5"
          width="3"
          height="3"
          fill="var(--gold)"
          className="transition-transform duration-150 group-hover:scale-110"
        />
      </svg>

      <span
        className={`font-display font-bold uppercase leading-none transition-colors duration-150 group-hover:text-ink ${textClass}`}
      >
        EL-HUB{" "}
        <span className="font-medium text-gold transition-colors duration-150 group-hover:text-gold-hover">
          VENTURES
        </span>
      </span>
    </Link>
  );
}
