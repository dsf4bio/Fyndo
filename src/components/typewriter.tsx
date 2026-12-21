"use client";

import { useEffect, useState } from "react";

const COLORS = ["text-brand", "text-orange", "text-save", "text-price"];
const TYPE_MS = 75;
const ERASE_MS = 40;
const READ_MS = 2200;

/** Types each phrase, erases it and moves on. The server sends the first one whole, so nothing flashes. */
export function Typewriter({ phrases }: { phrases: string[] }) {
  const [{ index, length, erasing }, setState] = useState({ index: 0, length: phrases[0]!.length, erasing: false });
  const phrase = phrases[index]!;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const whole = length === phrase.length;
    const timer = setTimeout(
      () =>
        setState(
          erasing && length === 0
            ? { index: (index + 1) % phrases.length, length: 1, erasing: false }
            : !erasing && whole
              ? { index, length: length - 1, erasing: true }
              : { index, length: length + (erasing ? -1 : 1), erasing },
        ),
      erasing ? ERASE_MS : whole ? READ_MS : TYPE_MS,
    );
    return () => clearTimeout(timer);
  }, [phrases, phrase, index, length, erasing]);

  return (
    <>
      <span className="sr-only">{phrases[0]}</span>
      <span aria-hidden className={`block whitespace-nowrap ${COLORS[index % COLORS.length]}`}>
        {/* The zero-width space keeps the line height while the text is empty. */}
        {phrase.slice(0, length)}&#8203;
        <span className="caret ml-[0.04em] inline-block h-[0.85em] w-[0.07em] translate-y-[0.1em] rounded-full bg-current" />
      </span>
    </>
  );
}
