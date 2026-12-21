/** Magnifying glass and wordmark. The glass stands apart: used as the O, it reads as a Q. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.3em] font-extrabold leading-none tracking-[-0.03em] ${className}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="size-[1.25em]">
        <path d="M16 16 L21.5 21.5" className="stroke-ink" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="10" cy="10" r="8" className="fill-sky stroke-brand" strokeWidth="3.2" />
        <path d="M6.8 9.2 L9.8 6.2 H13.4 V9.8 L10.4 12.8 Q9.7 13.5 9 12.8 L6.8 10.6 Q6.1 9.9 6.8 9.2 Z" className="fill-sun-deep" />
      </svg>
      <span>FYN<span className="text-brand">DO</span></span>
    </span>
  );
}
