/**
 * Placeholder logo: amber mark + "enrouteQ" wordmark in Outfit SemiBold.
 * TODO(brand): replace with the official SVG — drop it at public/brand/enrouteq-logo.svg
 * and render <img src="/brand/enrouteq-logo.svg" alt="enrouteQ" /> here.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className="shrink-0">
        <path d="M11 1.5 20.5 11 11 20.5 1.5 11Z" fill="none" stroke="#FFB547" strokeWidth="1.6" />
        <path d="M11 6.5 15.5 11 11 15.5 6.5 11Z" fill="#FFB547" />
      </svg>
      <span className="font-logo text-[19px] font-semibold tracking-[-0.01em] text-ink">
        enroute<span className="text-amber-ink">Q</span>
      </span>
    </span>
  );
}
