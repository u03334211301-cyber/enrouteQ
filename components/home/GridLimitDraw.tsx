"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { problem } from "@/content/home";

/* Illustrative 24 h load profile of a depot (normalised, 0 … 1 of chart height). */
const LIMIT = 0.62;
const UNMANAGED = [
  0.2, 0.18, 0.17, 0.17, 0.18, 0.25, 0.55, 0.74, 0.5, 0.35, 0.3, 0.32, 0.34, 0.33, 0.36, 0.45, 0.7, 0.92, 1.0, 0.95, 0.78, 0.55,
  0.38, 0.27, 0.2,
];
// Same energy, moved into the hours when the grid has room: stays under the limit.
const MANAGED = [
  0.5, 0.52, 0.54, 0.54, 0.52, 0.45, 0.47, 0.52, 0.42, 0.33, 0.3, 0.32, 0.34, 0.33, 0.36, 0.42, 0.49, 0.53, 0.55, 0.54, 0.54, 0.54,
  0.53, 0.52, 0.5,
];

const W = 960;
const H = 360;
const PAD = { l: 16, r: 16, t: 36, b: 40 };
const x = (i: number) => PAD.l + (i / (UNMANAGED.length - 1)) * (W - PAD.l - PAD.r);
const y = (v: number) => PAD.t + (1 - v) * (H - PAD.t - PAD.b);
const BASE = H - PAD.b;

/** Smooth line through points (Catmull-Rom → cubic Bézier). */
function smooth(vals: readonly number[]) {
  const p = vals.map((v, i) => [x(i), y(v)] as const);
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

const unmanagedLine = smooth(UNMANAGED);
const managedLine = smooth(MANAGED);
const area = (line: string) => `${line} L${x(UNMANAGED.length - 1)},${BASE} L${x(0)},${BASE} Z`;
const peakIndex = UNMANAGED.indexOf(Math.max(...UNMANAGED));

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Grid-limit chart. On scroll: the unmanaged line draws and spikes over GRID LIMIT, the
 * over-limit area hatches in, then the "with enrouteQ" line draws in underneath it.
 */
export function GridLimitDraw() {
  const reduce = useReducedMotion() ?? false;
  const c = problem.chart;

  const draw = (delay: number, duration = 1.6): Variants => ({
    hidden: reduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
    show: {
      pathLength: 1,
      opacity: 1,
      transition: reduce ? { duration: 0 } : { pathLength: { duration, delay, ease }, opacity: { duration: 0.2, delay } },
    },
  });
  const fade = (delay: number): Variants => ({
    hidden: { opacity: reduce ? 1 : 0 },
    show: { opacity: 1, transition: { duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay } },
  });

  return (
    <motion.svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label={`${c.title} ${c.unmanaged} spikes above the ${c.limitLabel.toLowerCase()} in the evening; ${c.managed} stays under it all day.`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.45 }}
    >
      <defs>
        <pattern id="over-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" className="stroke-ink/25" strokeWidth="3" />
        </pattern>
        <clipPath id="above-limit">
          <rect x="0" y="0" width={W} height={y(LIMIT)} />
        </clipPath>
        <linearGradient id="managed-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-amber-deep)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--color-amber-deep)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* hour gridlines + labels */}
      {[0, 6, 12, 18, 24].map((h) => (
        <g key={h}>
          <line x1={x(h)} x2={x(h)} y1={PAD.t - 8} y2={BASE} className="stroke-ink/[0.06]" strokeWidth="1" />
          <text x={x(h)} y={H - 14} textAnchor={h === 0 ? "start" : h === 24 ? "end" : "middle"} className="fill-meta" fontSize="13">
            {String(h).padStart(2, "0")}:00
          </text>
        </g>
      ))}
      <line x1={PAD.l} x2={W - PAD.r} y1={BASE} y2={BASE} className="stroke-ink/15" strokeWidth="1" />

      {/* over-the-limit hatch (unmanaged area clipped above the limit) */}
      <motion.path d={area(unmanagedLine)} fill="url(#over-hatch)" clipPath="url(#above-limit)" variants={fade(1.3)} />

      {/* unmanaged line */}
      <motion.path d={unmanagedLine} fill="none" className="stroke-ink/45" strokeWidth="2.5" strokeLinecap="round" variants={draw(0.15)} />

      {/* grid limit */}
      <line x1={PAD.l} x2={W - PAD.r} y1={y(LIMIT)} y2={y(LIMIT)} className="stroke-amber-deep" strokeWidth="1.5" strokeDasharray="6 5" />
      <text x={PAD.l} y={y(LIMIT) - 10} textAnchor="start" className="fill-amber-ink" fontSize="13" fontWeight="600" letterSpacing="1.2">
        {c.limitLabel}
      </text>

      {/* "over the limit" callout at the evening peak */}
      <motion.g variants={fade(1.6)}>
        <line x1={x(peakIndex)} x2={x(peakIndex)} y1={y(1) - 4} y2={y(1) - 18} className="stroke-ink/40" strokeWidth="1" />
        <rect x={x(peakIndex) - 62} y={y(1) - 40} width="124" height="24" rx="12" className="fill-ink" />
        <text x={x(peakIndex)} y={y(1) - 24} textAnchor="middle" className="fill-page" fontSize="12" fontWeight="600" letterSpacing="0.6">
          {c.overLabel.toUpperCase()}
        </text>
      </motion.g>

      {/* with enrouteQ: area + line, drawn last */}
      <motion.path d={area(managedLine)} fill="url(#managed-fill)" variants={fade(2.6)} />
      <motion.path d={managedLine} fill="none" className="stroke-amber-deep" strokeWidth="3" strokeLinecap="round" variants={draw(1.9, 1.8)} />
    </motion.svg>
  );
}
