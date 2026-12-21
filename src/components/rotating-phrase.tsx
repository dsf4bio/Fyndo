"use client";

import { useEffect, useState } from "react";

const READ_MS = 2800;

/** Shows the phrases in a loop. It waits while someone is typing, and stays still if motion is reduced. */
export function RotatingPhrase({ phrases }: { phrases: string[] }) {
  const [step, setStep] = useState(0);
  const current = step % phrases.length;
  const previous = (current + phrases.length - 1) % phrases.length;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!document.activeElement?.matches("input")) setStep((value) => value + 1);
    }, READ_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <span className="sr-only">{phrases[0]}</span>
      {/* All phrases share one cell, so the longest reserves the space. */}
      <span aria-hidden className="grid whitespace-nowrap text-brand">
        {phrases.map((phrase, index) => (
          <span
            key={phrase}
            className={`col-start-1 row-start-1 transition duration-500 ease-out ${
              index === current ? "delay-200" : `opacity-0 ${index === previous ? "-translate-y-[0.3em]" : "translate-y-[0.3em]"}`
            }`}
          >
            {phrase}
          </span>
        ))}
      </span>
    </>
  );
}
