"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowUp } from "lucide-react";

const SHOW_THRESHOLD_PX = 360;

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > SHOW_THRESHOLD_PX);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {visible ? (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.65 }}
            onClick={scrollToTop}
            aria-label="Back to top"
            title="Back to top"
            className="group fixed bottom-5 left-5 z-30 flex h-11 w-11 items-center justify-center rounded-md border border-rule bg-paper-raised/95 text-ink shadow-sm backdrop-blur-sm transition-colors duration-150 hover:border-gold hover:text-gold print:hidden"
          >
            <ArrowUp
              className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
