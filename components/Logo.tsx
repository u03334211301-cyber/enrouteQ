import Image from "next/image";

/**
 * enrouteQ logo (amber EQ mark + wordmark). Source files are 256 × 64 (4:1, transparent):
 * - public/brand/enrouteq-logo.png       light mode (dark wordmark)
 * - public/brand/enrouteq-logo-dark.png  dark mode (white wordmark; mark colours unchanged)
 * Both are rendered and CSS shows the one matching the theme, so there is no flash.
 * Sizes: header 28 px tall, compact (phones) 24 px tall.
 */
const RATIO = 256 / 64;

export function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const h = compact ? 24 : 28;
  const w = Math.round(h * RATIO);
  const common = {
    width: w,
    height: h,
    priority: true,
    draggable: false,
    style: { width: w, height: h },
  } as const;
  return (
    <span className={`inline-flex ${className}`}>
      <Image src="/brand/enrouteq-logo.png" alt="enrouteQ" className="logo-light select-none" {...common} />
      <Image src="/brand/enrouteq-logo-dark.png" alt="" aria-hidden className="logo-dark select-none" {...common} />
    </span>
  );
}
