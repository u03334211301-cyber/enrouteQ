import { numbers } from "@/content/numbers";

// Normalised load over a day (0..1 of chart height). Illustrative shape only.
const UNMANAGED = [0.3, 0.28, 0.3, 0.42, 0.78, 0.95, 0.7, 0.45, 0.4, 0.42, 0.5, 0.62, 0.86, 1, 0.82, 0.55, 0.4, 0.34];
const LIMIT = 0.62;
const MANAGED = UNMANAGED.map((v, i) => Math.min(v, LIMIT - 0.04 - 0.05 * Math.abs(Math.sin(i * 1.3))) + 0.04 * (v < 0.45 ? 1 : 0));

/** GRID LIMIT chart: unmanaged charging spikes above the line, eQ-managed stays under. */
export function GridLimitChart() {
  const W = 320;
  const H = 120;
  const pad = 6;
  const step = (W - pad * 2) / (UNMANAGED.length - 1);
  const y = (v: number) => H - pad - v * (H - pad * 2);
  const path = UNMANAGED.map((v, i) => `${i ? "L" : "M"}${pad + i * step},${y(v)}`).join(" ");
  const bw = step * 0.56;
  return (
    <figure className="rounded-2xl border border-white/8 bg-white/[0.02] p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby="grid-chart-title">
        <title id="grid-chart-title">
          {`Load over a day. Unmanaged charging spikes above the grid limit of ${numbers.grid.limit} kW; with enrouteQ it stays under.`}
        </title>
        {MANAGED.map((v, i) => (
          <rect
            key={i}
            x={pad + i * step - bw / 2}
            y={y(v)}
            width={bw}
            height={H - pad - y(v)}
            rx={1.5}
            fill="#FFB547"
            opacity={0.85}
          />
        ))}
        <path d={path} fill="none" stroke="#8A96A3" strokeWidth={1.4} strokeDasharray="3 3" />
        <line x1={0} x2={W} y1={y(LIMIT)} y2={y(LIMIT)} stroke="#FFB547" strokeWidth={1.2} />
        <text x={W - 4} y={y(LIMIT) - 6} textAnchor="end" className="font-mono" fontSize={9} fill="#FFB547" letterSpacing="0.08em">
          {`GRID LIMIT ${numbers.grid.limit} kW`}
        </text>
      </svg>
      <figcaption className="mt-2 flex gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-meta">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-px w-4 border-t border-dashed border-meta" /> Unmanaged
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-[2px] bg-amber" /> Managed by eQ
        </span>
      </figcaption>
    </figure>
  );
}
