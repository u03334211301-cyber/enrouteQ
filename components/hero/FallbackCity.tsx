"use client";

import { zones, zoneById, type ZoneId } from "@/content/zones";

/**
 * No-WebGL fallback: a static illustrated city (inline SVG, no download) with the same
 * places as real HTML buttons. Hotspot positions come from content/zones.ts (`hotspot`).
 * The frame is 16:9 and covers the hero, so % positions line up with the drawing.
 */

const W = 1600;
const H = 900;
const HORIZON = 330;

const at = (id: ZoneId) => {
  const h = zoneById[id].hotspot;
  return { x: (h.x / 100) * W, y: (h.y / 100) * H };
};

function Drawing({ id, active }: { id: ZoneId; active: boolean }) {
  const { x, y } = at(id);
  const stroke = active ? "#FFB547" : "#33465A";
  const accent = "#FFB547";
  const common = { fill: "#1A2430", stroke, strokeWidth: 1.5 };
  switch (id) {
    case "depot":
      return (
        <g transform={`translate(${x} ${y})`}>
          <rect x={-120} y={-92} width={240} height={8} {...common} stroke={accent} />
          {[-112, 0, 112].map((px) => (
            <line key={px} x1={px} x2={px} y1={-84} y2={-6} stroke="#33465A" />
          ))}
          {[-84, -28, 28, 84].map((bx) => (
            <g key={bx}>
              <rect x={bx - 22} y={-46} width={44} height={36} rx={4} fill="#2a3a4d" stroke={stroke} />
              <rect x={bx - 18} y={-40} width={36} height={9} fill="#3A6FB0" opacity={0.7} />
              <rect x={bx - 14} y={-50} width={28 * (0.4 + ((bx + 100) % 60) / 100)} height={2} fill={accent} />
            </g>
          ))}
        </g>
      );
    case "charging":
      return (
        <g transform={`translate(${x} ${y})`}>
          <rect x={-80} y={-70} width={160} height={6} {...common} stroke={accent} />
          {[-48, -16, 16, 48].map((cx) => (
            <g key={cx}>
              <rect x={cx - 5} y={-34} width={10} height={26} fill="#2a3a4d" stroke={stroke} />
              <circle cx={cx} cy={-38} r={2.5} fill="#00DBDB" />
            </g>
          ))}
          <rect x={-70} y={-22} width={30} height={14} rx={3} fill="#2a3a4d" stroke="#33465A" />
          <rect x={36} y={-22} width={30} height={14} rx={3} fill="#2a3a4d" stroke="#33465A" />
        </g>
      );
    case "solar":
      return (
        <g transform={`translate(${x} ${y})`}>
          {[0, 1, 2].map((r) =>
            [-2, -1, 0, 1, 2].map((c) => (
              <path
                key={`${r}${c}`}
                d={`M${c * 40 - 18 + r * 6} ${-30 - r * 14} l36 0 l-6 10 l-36 0z`}
                fill="#16283f"
                stroke={active ? "#9CC9FF" : "#4a6a90"}
                strokeWidth={1}
              />
            )),
          )}
        </g>
      );
    case "battery":
      return (
        <g transform={`translate(${x} ${y})`}>
          {[-52, 52].map((bx, i) => (
            <g key={bx}>
              <rect x={bx - 46} y={-50} width={92} height={40} {...common} stroke={accent} />
              <text x={bx} y={-36} textAnchor="middle" fontSize={9} fill={accent} fontFamily="monospace" letterSpacing="1">
                {`BESS 0${i + 1}`}
              </text>
              {Array.from({ length: 8 }, (_, k) => (
                <rect
                  key={k}
                  x={bx - 36 + k * 9.5}
                  y={-28}
                  width={6}
                  height={14}
                  fill={k < (i ? 6 : 5) ? accent : "#121a23"}
                  opacity={k < (i ? 6 : 5) ? 0.9 : 1}
                />
              ))}
            </g>
          ))}
        </g>
      );
    case "grid":
      return (
        <g transform={`translate(${x} ${y})`}>
          {[-50, -10, 30].map((tx) => (
            <rect key={tx} x={tx} y={-38} width={28} height={30} {...common} stroke={accent} />
          ))}
          <line x1={-70} x2={80} y1={-64} y2={-64} stroke="#33465A" />
          {[
            [-130, -150],
            [-220, -200],
            [-300, -232],
          ].map(([px, py], i) => (
            <g key={i} stroke="#33465A">
              <line x1={px} x2={px} y1={py + 0} y2={py + 90 - i * 26} />
              <line x1={px - 16} x2={px + 16} y1={py + 6} y2={py + 6} />
            </g>
          ))}
          <path d="M-70 -64 Q-100 -70 -130 -144 Q-175 -170 -220 -194 Q-260 -214 -300 -226" fill="none" stroke="#33465A" />
          <line x1={-60} x2={90} y1={-48} y2={-48} stroke={accent} strokeDasharray="4 3" />
        </g>
      );
    case "eq":
      return (
        <g transform={`translate(${x} ${y})`}>
          <rect x={-40} y={-14} width={80} height={10} {...common} stroke={accent} />
          <rect x={-14} y={-160} width={28} height={146} fill="#121a23" stroke={accent} strokeWidth={1.5} />
          {Array.from({ length: 7 }, (_, k) => (
            <rect key={k} x={-14} y={-150 + k * 19} width={28} height={6} fill="#3A6FB0" opacity={0.7} />
          ))}
          <ellipse cx={0} cy={-172} rx={30} ry={7} fill="none" stroke={accent} strokeWidth={1.5} />
          <circle cx={0} cy={-186} r={3.5} fill="#00DBDB" />
        </g>
      );
    case "wash":
      return (
        <g transform={`translate(${x} ${y})`}>
          <path d="M-70 -10 v-44 h100 v44 h-22 v-26 a28 14 0 0 0 -56 0 v26z" {...common} stroke={accent} />
          <rect x={40} y={-60} width={44} height={50} {...common} />
          <rect x={48} y={-48} width={28} height={38} fill="#121a23" stroke="#33465A" />
        </g>
      );
  }
}

const FLOWS: [ZoneId, ZoneId][] = [
  ["grid", "battery"],
  ["solar", "battery"],
  ["battery", "depot"],
  ["battery", "charging"],
  ["solar", "depot"],
];

export function FallbackCity({
  activeId,
  hoveredId,
  onSelect,
  onHover,
}: {
  activeId: ZoneId | null;
  hoveredId: ZoneId | null;
  onSelect: (id: ZoneId) => void;
  onHover: (id: ZoneId | null) => void;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-deep">
      <div className="fallback-frame">
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="fb-sky" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#07090d" />
              <stop offset="1" stopColor="#1b2c44" />
            </linearGradient>
            <linearGradient id="fb-ground" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#141c26" />
              <stop offset="1" stopColor="#0B0F14" />
            </linearGradient>
            <radialGradient id="fb-sun">
              <stop offset="0" stopColor="#EBF25E" stopOpacity="0.5" />
              <stop offset="1" stopColor="#EBF25E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={W} height={HORIZON} fill="url(#fb-sky)" />
          <rect y={HORIZON} width={W} height={H - HORIZON} fill="url(#fb-ground)" />
          <circle cx={560} cy={HORIZON - 14} r={70} fill="url(#fb-sun)" />
          <circle cx={560} cy={HORIZON - 14} r={11} fill="#EBF25E" />
          {/* skyline */}
          {Array.from({ length: 70 }, (_, i) => {
            const bx = i * 23 + ((i * 37) % 11);
            const bh = 8 + ((i * 53) % 34) + (i % 9 === 0 ? 30 : 0);
            return <rect key={i} x={bx} y={HORIZON - bh} width={18} height={bh} fill="#0c121a" />;
          })}
          <line x1={0} x2={W} y1={HORIZON} y2={HORIZON} stroke="#FFB547" strokeWidth={1.5} />
          <line x1={0} x2={W} y1={HORIZON} y2={HORIZON} stroke="#FFB547" strokeWidth={8} opacity={0.15} />
          {/* ground grid */}
          {Array.from({ length: 16 }, (_, i) => (
            <line key={`h${i}`} x1={0} x2={W} y1={HORIZON + Math.pow(i / 15, 1.8) * (H - HORIZON)} y2={HORIZON + Math.pow(i / 15, 1.8) * (H - HORIZON)} stroke="#1A2430" />
          ))}
          {Array.from({ length: 25 }, (_, i) => (
            <line key={`v${i}`} x1={W / 2 + (i - 12) * 30} x2={W / 2 + (i - 12) * 260} y1={HORIZON} y2={H} stroke="#1A2430" />
          ))}
          {/* energy flows */}
          {FLOWS.map(([a, b]) => {
            const p = at(a);
            const q = at(b);
            const mx = (p.x + q.x) / 2;
            const my = Math.min(p.y, q.y) - 70;
            const focus = activeId ?? hoveredId;
            const on = focus === a || focus === b;
            return (
              <path
                key={`${a}${b}`}
                d={`M${p.x} ${p.y - 20} Q${mx} ${my} ${q.x} ${q.y - 20}`}
                fill="none"
                stroke="#FFB547"
                strokeWidth={on ? 2 : 1.3}
                opacity={on ? 1 : 0.55}
                className="flow-dash"
              />
            );
          })}
          {zones.map((z) => (
            <Drawing key={z.id} id={z.id} active={z.id === activeId || z.id === hoveredId} />
          ))}
        </svg>
        {zones.map((z) => {
          const on = z.id === activeId || z.id === hoveredId;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => onSelect(z.id)}
              onMouseEnter={() => onHover(z.id)}
              onMouseLeave={() => onHover(null)}
              aria-label={`Explore: ${z.name}`}
              className={`zone-pill absolute -translate-x-1/2 translate-y-2 transition ${on ? "zone-pill-on" : ""}`}
              style={{ left: `${z.hotspot.x}%`, top: `${z.hotspot.y}%` }}
            >
              <span className="zone-pill-dot" aria-hidden />
              {z.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
