import type { ReactNode } from "react";

/**
 * A heads-up-display backdrop for the eQ section, in the dashboard's own teal: a fine grid,
 * a perspective floor whose lines run towards you, a few faint dots and a slow scan line.
 * Everything is dim and fades out at the edges, so the dashboard stays the brightest thing
 * and the text on the left stays readable. Decorative only (aria-hidden).
 * The motion is plain CSS (HUD_CSS below, rendered once with the backdrop) and stops under
 * reduced motion, where the scan line is hidden.
 */
const TEAL = "94,214,240";

const HUD_CSS = `
@keyframes cd-hud-spin { to { transform: rotate(360deg); } }
@keyframes cd-hud-scan { from { transform: translateY(-100%); } to { transform: translateY(625%); } }
@keyframes cd-hud-floor { to { transform: translateY(64px); } }
@keyframes cd-hud-blink { 50% { opacity: 0.25; } }
.cd-hud-spin { animation: cd-hud-spin var(--d, 60s) linear infinite; }
.cd-hud-rev { animation-direction: reverse; }
.cd-hud-scan { animation: cd-hud-scan 7s linear infinite; }
.cd-hud-floor { animation: cd-hud-floor 2.4s linear infinite; }
.cd-hud-blink { animation: cd-hud-blink 1.6s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .cd-hud-spin, .cd-hud-scan, .cd-hud-floor, .cd-hud-blink { animation: none; }
  .cd-hud-scan { display: none; }
}`;

export function HudBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <style href="cd-hud" precedence="default">
        {HUD_CSS}
      </style>
      {/* fine grid, strongest around the dashboard */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(rgba(${TEAL},0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(${TEAL},0.07) 1px, transparent 1px)`,
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(70% 70% at 64% 48%, black, transparent)",
          WebkitMaskImage: "radial-gradient(70% 70% at 64% 48%, black, transparent)",
        }}
      />
      {/* perspective floor, its lines running towards you */}
      <div className="absolute -inset-x-1/2 bottom-0 h-[46%] overflow-hidden [perspective:520px]">
        <div className="absolute inset-0 origin-bottom [transform:rotateX(66deg)]">
          <div
            className="cd-hud-floor absolute inset-x-0 -top-16 bottom-0"
            style={{
              backgroundImage: `linear-gradient(rgba(${TEAL},0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(${TEAL},0.16) 1px, transparent 1px)`,
              backgroundSize: "64px 64px",
              maskImage: "linear-gradient(to top, black 10%, transparent 90%)",
              WebkitMaskImage: "linear-gradient(to top, black 10%, transparent 90%)",
            }}
          />
        </div>
      </div>
      {/* a few faint points of light */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1.5px)",
          backgroundSize: "132px 132px",
          backgroundPosition: "17px 41px",
          maskImage: "radial-gradient(55% 55% at 62% 35%, black, transparent)",
          WebkitMaskImage: "radial-gradient(55% 55% at 62% 35%, black, transparent)",
        }}
      />
      {/* the scan line, sweeping down every few seconds */}
      <div className="cd-hud-scan absolute inset-x-0 top-0 h-[16%]" style={{ background: `linear-gradient(to bottom, transparent, rgba(${TEAL},0.07) 85%, rgba(${TEAL},0.25) 99%, transparent)` }} />
    </div>
  );
}

/** Tick marks around a ring: every 3°, every 10th one longer. */
const TICKS = Array.from({ length: 120 }, (_, i) => {
  const a = (i * 3 * Math.PI) / 180;
  const r1 = i % 10 === 0 ? 182 : 188;
  const f = (r: number) => [200 + r * Math.cos(a), 200 + r * Math.sin(a)].map((v) => v.toFixed(2));
  const [x1, y1] = f(r1);
  const [x2, y2] = f(193);
  return { x1, y1, x2, y2, long: i % 10 === 0 };
});

/** An arc of the circle of radius r, from one angle to another (degrees, 0 = right). */
const arc = (r: number, from: number, to: number) => {
  const p = (d: number) => [200 + r * Math.cos((d * Math.PI) / 180), 200 + r * Math.sin((d * Math.PI) / 180)].map((v) => v.toFixed(2)).join(" ");
  return `M ${p(from)} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)}`;
};

/**
 * The frame around the dashboard: rings turning slowly behind it, corner brackets just
 * outside it, and four small labels at the corners (desktop only).
 */
export function HudFrame({ children }: { children: ReactNode }) {
  const stroke = (o: number) => `rgba(${TEAL},${o})`;
  return (
    <div className="relative">
      {/* rings behind the dashboard, centred on it */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 md:w-[112%]">
        <svg viewBox="0 0 400 400" className="cd-hud-spin absolute inset-0 h-full w-full [--d:140s]">
          <circle cx="200" cy="200" r="196" fill="none" stroke={stroke(0.16)} strokeWidth="0.6" />
          {TICKS.map((t, i) => (
            <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={stroke(t.long ? 0.45 : 0.2)} strokeWidth={t.long ? 0.9 : 0.5} />
          ))}
        </svg>
        <svg viewBox="0 0 400 400" className="cd-hud-spin cd-hud-rev absolute inset-0 h-full w-full [--d:90s]">
          <circle cx="200" cy="200" r="172" fill="none" stroke={stroke(0.28)} strokeWidth="0.8" strokeDasharray="1.5 7" />
        </svg>
        <svg viewBox="0 0 400 400" className="cd-hud-spin absolute inset-0 h-full w-full [--d:45s]">
          <path d={arc(158, -60, 20)} fill="none" stroke={stroke(0.5)} strokeWidth="1.6" strokeLinecap="round" />
          <path d={arc(158, 120, 165)} fill="none" stroke={stroke(0.35)} strokeWidth="1.6" strokeLinecap="round" />
          <path d={arc(146, 200, 300)} fill="none" stroke={stroke(0.18)} strokeWidth="0.8" />
        </svg>
      </div>

      {/* the glow that lifts the dashboard off the background */}
      <div aria-hidden className="pointer-events-none absolute -inset-[5%] rounded-[48px] blur-3xl" style={{ background: `radial-gradient(60% 60% at 50% 55%, rgba(${TEAL},0.22), transparent 75%)` }} />

      <div className="relative">{children}</div>

      {/* corner brackets */}
      <div aria-hidden className="pointer-events-none absolute -inset-2 md:-inset-4">
        {(["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"] as const).map((c) => (
          <span key={c} className={`absolute h-4 w-4 md:h-6 md:w-6 ${c}`} style={{ borderColor: stroke(0.7) }} />
        ))}
      </div>

      {/* corner labels, in the dashboard's own label style */}
      <div aria-hidden className="pointer-events-none absolute -inset-4 hidden text-[10px] uppercase tracking-[0.2em] md:block" style={{ color: stroke(0.75) }}>
        <span className="absolute -top-6 left-0">eQ · Multi dashboard</span>
        <span className="absolute -top-6 right-0 flex items-center gap-2">
          <span className="cd-hud-blink h-1.5 w-1.5 rounded-full" style={{ background: stroke(1) }} />
          Live
        </span>
        <span className="absolute -bottom-6 left-0">13 products connected</span>
        <span className="absolute -bottom-6 right-0">Sweden · Estonia</span>
      </div>
    </div>
  );
}
