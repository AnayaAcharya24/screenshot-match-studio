import { cn } from "@/lib/utils";

/** Temporary typographic wordmark — no official APPATHON logo was supplied. */
export function Wordmark({ className, invert = false }: { className?: string; invert?: boolean }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1 font-display text-2xl leading-none", invert ? "text-ink-foreground" : "text-foreground", className)}>
      <span className="italic text-primary">App</span>athon
      <span aria-hidden className="ml-0.5 inline-block size-1.5 rounded-full bg-primary" />
    </span>
  );
}

export function Seal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={cn("text-primary", className)} aria-hidden>
      <defs>
        <path id="seal-c" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
      <text fontFamily="JetBrains Mono, monospace" fontSize="9.5" letterSpacing="3.2" fill="currentColor">
        <textPath href="#seal-c">IDEA · APPLICATION · IMPACT · RECOGNITION ·</textPath>
      </text>
      <text x="60" y="68" textAnchor="middle" fontFamily="Instrument Serif, serif" fontStyle="italic" fontSize="26" fill="currentColor">A</text>
    </svg>
  );
}
