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
      ? "text-lg sm:text-xl tracking-[0.06em]"
      : "text-sm sm:text-base tracking-[0.08em]";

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
      {/* Architectural interlocking EH monogram with SVG draw & interactive hover re-trace */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${markClass} monogram-mark shrink-0 overflow-visible`}
        aria-hidden="true"
      >
        {/* Subtle warm brass corner brackets revealed on hover */}
        {isHeader ? (
          <g className="monogram-corner" stroke="var(--gold)" strokeWidth="1.4" strokeLinecap="square">
            <path d="M1 7V1H7" />
            <path d="M33 1H39V7" />
            <path d="M39 33V39H33" />
            <path d="M7 39H1V33" />
          </g>
        ) : null}

        {/* Outer architectural hairline frame */}
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="2"
          pathLength={1}
          stroke="currentColor"
          strokeOpacity="0.24"
          strokeWidth="1.25"
          className={isHeader ? "monogram-stroke monogram-frame" : ""}
        />

        {/* Sculpted E arc */}
        <path
          d="M17.5 11H12.5C9.74 11 7.5 13.24 7.5 16V24C7.5 26.76 9.74 29 12.5 29H17.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="square"
          className={isHeader ? "monogram-stroke monogram-e" : ""}
        />

        {/* Architectural H verticals */}
        <path
          d="M22 10.5V29.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="square"
          className={isHeader ? "monogram-stroke monogram-h-left" : ""}
        />
        <path
          d="M31.5 10.5V29.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="square"
          className={isHeader ? "monogram-stroke monogram-h-right" : ""}
        />

        {/* Signature antique-brass ligature bridging E into H — re-traces cleanly on hover */}
        <path
          key={hoverCycle}
          d="M8.5 20H18.5C21.5 20 22.5 18 25 18H31.5"
          pathLength={1}
          stroke="var(--gold)"
          strokeWidth="2.15"
          strokeLinecap="square"
          className={
            isHeader
              ? hoverCycle > 0
                ? "monogram-retrace-once"
                : "monogram-stroke monogram-ligature"
              : ""
          }
        />
      </svg>

      <span
        className={`font-display font-semibold uppercase leading-none transition-colors duration-150 group-hover:text-ink ${textClass}`}
      >
        EL-HUB{" "}
        <span className="font-normal text-gold transition-colors duration-150 group-hover:text-gold-hover">
          VENTURES
        </span>
      </span>
    </Link>
  );
}
