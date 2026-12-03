"use client";

import { setThemeMode, useThemeMode } from "@/lib/theme";

/** Sun / moon switch for light and dark mode. */
export function ThemeToggle({ className = "", withLabel = false }: { className?: string; withLabel?: boolean }) {
  const mode = useThemeMode();
  const dark = mode === "dark";
  const next = dark ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setThemeMode(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`inline-flex h-10 items-center gap-2 rounded-full text-ink transition-colors hover:bg-ink/[0.06] ${
        withLabel ? "px-3 text-[15px] font-medium" : "w-10 justify-center"
      } ${className}`}
    >
      <span className="relative block h-[18px] w-[18px]" aria-hidden>
        {/* sun */}
        <svg
          viewBox="0 0 24 24"
          className={`absolute inset-0 h-full w-full transition-all duration-500 ${dark ? "-rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
        >
          <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={12 + Math.cos(a) * 7.2}
                y1={12 + Math.sin(a) * 7.2}
                x2={12 + Math.cos(a) * 9.6}
                y2={12 + Math.sin(a) * 9.6}
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        {/* moon */}
        <svg
          viewBox="0 0 24 24"
          className={`absolute inset-0 h-full w-full transition-all duration-500 ${dark ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-50 opacity-0"}`}
        >
          <path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      </span>
      {withLabel && (dark ? "Light mode" : "Dark mode")}
    </button>
  );
}
