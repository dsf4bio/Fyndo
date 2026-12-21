"use client";

import { BadgePercent, Euro, Trophy, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import type { Ui } from "@/i18n/ui/it";

const READ_MS = 3500;
const icons = [Euro, BadgePercent, Zap, Trophy];

/** One benefit at a time, in a loop. It waits while someone is typing; with reduced motion all four stay visible. */
export function RotatingBenefits({ items }: { items: Ui["hero"]["benefits"] }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!document.activeElement?.matches("input, textarea")) setStep((value) => value + 1);
    }, READ_MS);
    return () => clearInterval(timer);
  }, []);

  const current = step % items.length;
  return (
    // All of them share one cell, so the tallest reserves the space. They stay readable to screen readers.
    <ul className="grid text-center motion-reduce:grid-cols-2 motion-reduce:gap-4">
      {items.map((title, index) => {
        const Icon = icons[index]!;
        return (
          <li
            key={title}
            className={`col-start-1 row-start-1 flex items-center justify-center gap-2 transition duration-500 ease-out motion-reduce:col-auto motion-reduce:row-auto ${
              index === current ? "delay-200" : "translate-y-2 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
            }`}
          >
            <Icon aria-hidden className="size-6 shrink-0 text-save" />
            <span className="text-lg font-bold">{title}</span>
          </li>
        );
      })}
    </ul>
  );
}
