"use client";

import { BadgePercent, BrainCircuit, Euro, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import type { Ui } from "@/i18n/ui/it";

const READ_MS = 3500;
const icons = [BrainCircuit, Euro, BadgePercent, Zap];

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
    <ul className="grid text-center motion-reduce:gap-5 motion-reduce:sm:grid-cols-2">
      {items.map(({ title, text }, index) => {
        const Icon = icons[index]!;
        return (
          <li
            key={title}
            className={`col-start-1 row-start-1 transition duration-500 ease-out motion-reduce:col-auto motion-reduce:row-auto ${
              index === current ? "delay-200" : "translate-y-2 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
            }`}
          >
            <Icon aria-hidden className="mx-auto size-8 text-save" />
            <h2 className="mt-2 text-lg font-bold">{title}</h2>
            <p className="text-mute">{text}</p>
          </li>
        );
      })}
    </ul>
  );
}
