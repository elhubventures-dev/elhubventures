"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { FAQS } from "@/lib/site";

export function FaqList({ items = FAQS }: { items?: readonly { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-rule border-y border-rule">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.question}>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-gold"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
            >
              <span className="font-display text-lg font-medium text-ink sm:text-xl">
                {item.question}
              </span>
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center border border-rule text-gold"
                aria-hidden="true"
              >
                {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              </span>
            </button>
            {isOpen ? (
              <p className="faq-answer max-w-2xl pb-6 text-sm leading-relaxed text-ink-muted sm:text-base">
                {item.answer}
              </p>
            ) : (
              <p className="sr-only">{item.answer}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
