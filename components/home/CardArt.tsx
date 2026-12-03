"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Easing, type TargetAndTransition, type Variants } from "framer-motion";

/**
 * Small animated line illustrations for the homepage cards. Each one draws itself in the
 * first time it scrolls into view, then keeps a gentle loop going (none with reduced motion).
 * Colours come from theme tokens via currentColor, so they work in light and dark.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const bottom = { transformBox: "fill-box", originY: 1 } as const;
const centre = { transformBox: "fill-box", originX: 0.5, originY: 0.5 } as const;

const draw = (delay = 0, duration = 1.1): Variants => ({
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { pathLength: { duration, delay, ease: EASE }, opacity: { duration: 0.2, delay } } },
});
const fade = (delay = 0): Variants => ({
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, delay } },
});
const grow = (delay = 0): Variants => ({
  hidden: { scaleY: 0 },
  show: { scaleY: 1, transition: { duration: 0.7, delay, ease: EASE } },
});
const pop = (delay = 0): Variants => ({
  hidden: { scale: 0, opacity: 0 },
  show: { scale: 1, opacity: 1, transition: { duration: 0.5, delay, ease: EASE } },
});

/** Tinted, dotted panel the illustration sits on. */
export function ArtPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[18px] bg-[radial-gradient(color-mix(in_srgb,var(--color-ink)_9%,transparent)_1px,transparent_1px)] [background-size:14px_14px] ring-1 ring-ink/[0.06] ${className}`}
    >
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_120%_at_100%_100%,rgba(245,158,43,0.16),transparent_60%)]" />
      <div className="relative h-full w-full">{children}</div>
    </div>
  );
}

function Art({ children, viewBox = "0 0 240 110" }: { children: ReactNode; viewBox?: string }) {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.svg
      viewBox={viewBox}
      className="h-full w-full overflow-visible"
      aria-hidden
      initial={reduce ? "show" : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
    >
      {children}
    </motion.svg>
  );
}

/** Loop helper: returns animate/transition props, or nothing with reduced motion. */
function useLoop() {
  const reduce = useReducedMotion() ?? false;
  return (animate: TargetAndTransition, duration: number, delay = 0, ease: Easing = "easeInOut"): { animate?: TargetAndTransition } =>
    reduce ? {} : { animate: { ...animate, transition: { duration, delay, repeat: Infinity, ease } } };
}

/* ======================================================================== Problem ===== */

/** 01 · The grid can't take your fleet: evening spike crossing the grid limit. */
function GridSpike() {
  const loop = useLoop();
  const curve = "M10 84 C40 84 60 80 90 81 S118 83 133 72 C148 52 160 16 176 16 C193 16 199 56 211 73 S226 84 230 84";
  return (
    <Art>
      <defs>
        <clipPath id="art-over">
          <rect x="0" y="0" width="240" height="44" />
        </clipPath>
      </defs>
      <motion.path d="M10 96H230" {...line} strokeWidth="1.2" className="text-ink/20" variants={draw(0, 0.6)} />
      {/* over-the-limit area */}
      <motion.g variants={fade(1.1)}>
        <motion.path d={`${curve} V44 H10Z`} clipPath="url(#art-over)" fill="currentColor" className="text-amber-deep/25" {...loop({ opacity: [0.6, 1, 0.6] }, 2.2)} />
      </motion.g>
      <motion.path d={curve} {...line} strokeWidth="2" className="text-ink/55" variants={draw(0.2, 1.3)} />
      {/* grid limit */}
      <motion.path d="M10 44H230" {...line} strokeWidth="1.4" strokeDasharray="5 4" className="text-amber-deep" variants={draw(0.1, 0.8)} />
      <motion.text x="12" y="38" fontSize="8" letterSpacing="1" fill="currentColor" className="font-mono text-amber-ink" variants={fade(0.6)}>
        GRID LIMIT
      </motion.text>
      {/* warning pulse on the peak */}
      <motion.g variants={pop(1.3)} style={centre}>
        <motion.circle cx="176" cy="16" r="5" fill="none" stroke="currentColor" className="text-amber-deep" style={centre} {...loop({ scale: [1, 2.6], opacity: [0.9, 0] }, 1.6, 0, "easeOut")} />
        <circle cx="176" cy="16" r="3.5" fill="currentColor" className="text-amber-deep" />
      </motion.g>
      <motion.text x="176" y="107" fontSize="8" textAnchor="middle" fill="currentColor" className="text-meta" variants={fade(1)}>
        17:00
      </motion.text>
    </Art>
  );
}

/** 02 · Energy costs you can't plan: hourly prices that keep moving. */
const PRICES = [30, 26, 22, 20, 22, 30, 44, 58, 52, 40, 34, 30, 28, 30, 36, 46, 62, 74, 68, 54, 44, 38, 34, 30];
function PriceBars() {
  const loop = useLoop();
  const top = Math.max(...PRICES);
  return (
    <Art>
      <motion.path d="M10 96H230" {...line} strokeWidth="1.2" className="text-ink/20" variants={draw(0, 0.6)} />
      {PRICES.map((p, i) => {
        const h = p;
        const hot = p >= top - 8;
        return (
          <motion.g key={i} variants={grow(0.1 + i * 0.03)} style={bottom}>
            <motion.rect
              x={14 + i * 9}
              y={96 - h}
              width="5.5"
              height={h}
              rx="1.5"
              fill="currentColor"
              className={hot ? "text-amber-deep" : "text-ink/20"}
              style={bottom}
              {...loop({ scaleY: [1, 0.72 + ((i * 7) % 5) * 0.12, 1] }, 2.2 + (i % 5) * 0.35, (i % 4) * 0.2)}
            />
          </motion.g>
        );
      })}
      {/* price tag */}
      <motion.g variants={pop(0.9)} style={centre}>
        <rect x="12" y="8" width="44" height="17" rx="8.5" fill="currentColor" className="text-amber-deep/15" />
        <text x="34" y="19.5" fontSize="8.5" textAnchor="middle" fill="currentColor" className="font-medium text-amber-ink">
          €/kWh
        </text>
      </motion.g>
      <motion.text x="228" y="19.5" fontSize="8" textAnchor="end" fill="currentColor" className="text-meta" variants={fade(1)}>
        every hour
      </motion.text>
    </Art>
  );
}

/** 03 · Five suppliers, nobody owns the result: five tangled nodes around a question mark. */
const NODES = [
  { label: "Grid", a: -90, icon: "M-4 5 0-5 4 5M-3 1h6" },
  { label: "Energy", a: -18, icon: "M1-6-3 1h3L-1 6 3-1H0Z" },
  { label: "Vehicles", a: 54, icon: "M-5-3h10v5H-5ZM-3 4h0M3 4h0" },
  { label: "Chargers", a: 126, icon: "M-3-5h6v10h-6ZM-1-2h2" },
  { label: "Software", a: 198, icon: "M-2-4-5 0l3 4M2-4 5 0 2 4" },
];
function Suppliers() {
  const loop = useLoop();
  const pos = NODES.map((n) => {
    const r = (n.a * Math.PI) / 180;
    return { ...n, x: 120 + Math.cos(r) * 84, y: 56 + Math.sin(r) * 36 };
  });
  const links: [number, number][] = [
    [0, 2],
    [0, 3],
    [1, 3],
    [1, 4],
    [2, 4],
  ];
  return (
    <Art>
      {links.map(([a, b], k) => (
        <motion.g key={k} variants={fade(0.3 + k * 0.1)}>
          <motion.path
            d={`M${pos[a].x} ${pos[a].y} Q${120 + (k % 2 ? 30 : -30)} ${56 + (k % 2 ? -20 : 20)} ${pos[b].x} ${pos[b].y}`}
            {...line}
            strokeWidth="1.1"
            strokeDasharray="3 4"
            className="text-ink/25"
            {...loop({ strokeDashoffset: [0, -14] }, 1.4 + k * 0.2, 0, "linear")}
          />
        </motion.g>
      ))}
      {/* nobody in the middle */}
      <motion.g variants={pop(0.8)} style={centre}>
        <motion.g style={centre} {...loop({ scale: [1, 1.12, 1] }, 2)}>
          <circle cx="120" cy="56" r="12" fill="none" stroke="currentColor" strokeDasharray="3 3" className="text-amber-deep" />
          <text x="120" y="60.5" fontSize="13" textAnchor="middle" fill="currentColor" className="font-medium text-amber-ink">
            ?
          </text>
        </motion.g>
      </motion.g>
      {pos.map((n, i) => (
        <motion.g key={n.label} variants={pop(0.1 + i * 0.1)} style={centre}>
          <circle cx={n.x} cy={n.y} r="11" fill="currentColor" className="text-card" />
          <circle cx={n.x} cy={n.y} r="11" {...line} strokeWidth="1.2" className="text-ink/30" />
          <path d={n.icon} transform={`translate(${n.x} ${n.y})`} {...line} strokeWidth="1.3" className="text-ink/70" />
          <text x={n.x} y={n.y + 21} fontSize="7.5" textAnchor="middle" fill="currentColor" className="text-meta">
            {n.label}
          </text>
        </motion.g>
      ))}
    </Art>
  );
}

export function ProblemArt({ index }: { index: number }) {
  return index === 0 ? <GridSpike /> : index === 1 ? <PriceBars /> : <Suppliers />;
}

/* ===================================================================== What you get ===== */

/** Design & build: a site plan drawing itself, with the ISO stamp. */
function Blueprint() {
  const loop = useLoop();
  return (
    <Art>
      <motion.rect x="22" y="14" width="160" height="72" rx="4" {...line} strokeWidth="1.2" strokeDasharray="4 3" className="text-ink/35" variants={draw(0, 1)} />
      {/* canopy + chargers */}
      <motion.rect x="36" y="26" width="98" height="26" rx="3" {...line} strokeWidth="1.8" className="text-amber-deep" variants={draw(0.4, 0.9)} />
      <motion.path d="M36 39h98" {...line} strokeWidth="1" className="text-amber-deep/60" variants={draw(0.9, 0.6)} />
      {[0, 1, 2, 3].map((i) => (
        <motion.rect key={i} x={44 + i * 23} y="60" width="9" height="14" rx="2" {...line} strokeWidth="1.3" className="text-ink/55" variants={draw(0.9 + i * 0.12, 0.5)} />
      ))}
      {/* battery container */}
      <motion.rect x="148" y="26" width="24" height="48" rx="2" {...line} strokeWidth="1.3" className="text-ink/55" variants={draw(0.7, 0.8)} />
      <motion.path d="M154 34v32M160 34v32M166 34v32" {...line} strokeWidth="1" className="text-ink/30" variants={draw(1.2, 0.5)} />
      {/* dimension line */}
      <motion.path d="M22 98h160M22 94v8M182 94v8" {...line} strokeWidth="1" className="text-ink/35" variants={draw(1.1, 0.7)} />
      <motion.g variants={fade(1.5)}>
        <rect x="88" y="92" width="28" height="12" fill="currentColor" className="text-page" />
        <text x="102" y="101" fontSize="8" textAnchor="middle" fill="currentColor" className="font-mono text-meta">
          48 m
        </text>
      </motion.g>
      {/* ISO stamp */}
      <motion.g variants={pop(1.4)} style={centre}>
        <motion.circle cx="212" cy="36" r="17" {...line} strokeWidth="1.2" strokeDasharray="3 3" className="text-amber-deep" style={centre} {...loop({ rotate: 360 }, 14, 0, "linear")} />
        <circle cx="212" cy="36" r="12" fill="currentColor" className="text-amber-deep/12" />
        <text x="212" y="39" fontSize="8.5" textAnchor="middle" fill="currentColor" className="font-semibold text-amber-ink">
          ISO
        </text>
      </motion.g>
      <motion.path d="m205 66 5 5 10-11" {...line} strokeWidth="2" className="text-signal" variants={draw(1.8, 0.5)} />
    </Art>
  );
}

/** Operate: a live console with a scanning line and a 24/7 status. */
function LiveConsole() {
  const loop = useLoop();
  const chart = "M26 80 C44 72 54 52 74 58 S104 82 124 64 S160 30 182 40 S206 54 214 48";
  return (
    <Art>
      <motion.rect x="12" y="8" width="216" height="94" rx="10" {...line} strokeWidth="1.2" className="text-ink/25" variants={draw(0, 1)} />
      <motion.g variants={fade(0.4)}>
        <circle cx="24" cy="19" r="2" fill="currentColor" className="text-ink/20" />
        <circle cx="31" cy="19" r="2" fill="currentColor" className="text-ink/20" />
        <circle cx="38" cy="19" r="2" fill="currentColor" className="text-ink/20" />
        <path d="M12 28h216" {...line} strokeWidth="1" className="text-ink/10" />
      </motion.g>
      {/* status */}
      <motion.g variants={fade(0.8)}>
        <motion.circle cx="186" cy="19" r="2.6" fill="currentColor" className="text-signal" {...loop({ opacity: [1, 0.3, 1] }, 1.4)} />
        <text x="193" y="22" fontSize="8.5" fill="currentColor" className="font-mono text-ink-2">
          24/7
        </text>
      </motion.g>
      {/* chart */}
      <motion.path d={`${chart} V94 H26Z`} fill="currentColor" className="text-amber-deep/12" variants={fade(1.2)} />
      <motion.path d={chart} {...line} strokeWidth="2" className="text-amber-deep" variants={draw(0.4, 1.3)} />
      <motion.g variants={fade(1.4)}>
        <motion.path d="M26 34V94" {...line} strokeWidth="1" className="text-amber-deep/45" {...loop({ x: [0, 188, 0] }, 7, 0, "easeInOut")} />
      </motion.g>
    </Art>
  );
}

/** Energy included: sun → battery → bus, with the battery earning. */
function EnergyFlow() {
  const loop = useLoop();
  return (
    <Art>
      {/* sun */}
      <motion.g variants={pop(0)} style={centre}>
        <motion.g style={centre} {...loop({ rotate: 360 }, 18, 0, "linear")}>
          <path d="M34 14v6M34 50v6M13 35h6M49 35h6M19 20l4 4M45 46l4 4M19 50l4-4M45 24l4-4" {...line} strokeWidth="1.4" className="text-amber-deep" />
        </motion.g>
        <circle cx="34" cy="35" r="10" {...line} strokeWidth="1.6" className="text-amber-deep" />
      </motion.g>
      {/* flows */}
      <motion.g variants={fade(0.4)}>
        <motion.path d="M46 44 C70 50 80 64 104 64" {...line} strokeWidth="1.6" strokeDasharray="3 5" className="text-amber-deep" {...loop({ strokeDashoffset: [0, -16] }, 0.9, 0, "linear")} />
      </motion.g>
      <motion.g variants={fade(0.8)}>
        <motion.path d="M138 64 C152 64 160 66 174 66" {...line} strokeWidth="1.6" strokeDasharray="3 5" className="text-amber-deep" {...loop({ strokeDashoffset: [0, -16] }, 0.9, 0, "linear")} />
      </motion.g>
      {/* battery with moving charge level */}
      <motion.rect x="106" y="44" width="30" height="42" rx="4" {...line} strokeWidth="1.5" className="text-ink/55" variants={draw(0.3, 0.8)} />
      <motion.rect x="115" y="39" width="12" height="5" rx="1.5" {...line} strokeWidth="1.3" className="text-ink/55" variants={draw(0.5, 0.4)} />
      <motion.g variants={grow(0.9)} style={bottom}>
        <motion.rect x="110" y="56" width="22" height="26" rx="2" fill="currentColor" className="text-amber-deep/70" style={bottom} {...loop({ scaleY: [0.55, 1, 0.55] }, 3.2)} />
      </motion.g>
      {/* euro coin: the battery earns */}
      <motion.g variants={pop(1.2)} style={centre}>
        <motion.g {...loop({ y: [0, -4, 0] }, 2)}>
          <circle cx="121" cy="22" r="9" fill="currentColor" className="text-amber-deep/15" />
          <circle cx="121" cy="22" r="9" {...line} strokeWidth="1.2" className="text-amber-deep" />
          <text x="121" y="25.5" fontSize="10" textAnchor="middle" fill="currentColor" className="font-semibold text-amber-ink">
            €
          </text>
        </motion.g>
      </motion.g>
      {/* bus */}
      <motion.g variants={fade(0.9)}>
        <motion.rect x="176" y="52" width="50" height="26" rx="5" {...line} strokeWidth="1.5" className="text-ink/55" variants={draw(0.9, 0.9)} />
        <motion.path d="M182 60h26M214 60v12" {...line} strokeWidth="1.2" className="text-ink/35" variants={draw(1.2, 0.5)} />
        <motion.circle cx="188" cy="80" r="4.5" {...line} strokeWidth="1.4" className="text-ink/55" variants={draw(1.2, 0.4)} />
        <motion.circle cx="214" cy="80" r="4.5" {...line} strokeWidth="1.4" className="text-ink/55" variants={draw(1.2, 0.4)} />
      </motion.g>
      <motion.path d="M10 92H230" {...line} strokeWidth="1" className="text-ink/15" variants={draw(0, 0.6)} />
    </Art>
  );
}

export function PackageArt({ id }: { id: string }) {
  return id === "build" ? <Blueprint /> : id === "operate" ? <LiveConsole /> : <EnergyFlow />;
}

/* ====================================================================== How you pay ===== */

/** Cash out over time: A = nothing upfront, one flat monthly fee; B = invest upfront, own it. */
export function PayArt({ id }: { id: string }) {
  const loop = useLoop();
  const we = id === "we";
  const months = Array.from({ length: 12 }, (_, i) => i);
  return (
    <Art viewBox="0 0 280 96">
      <motion.path d="M10 80H270" {...line} strokeWidth="1.2" className="text-ink/20" variants={draw(0, 0.6)} />
      {/* upfront */}
      {we ? (
        <motion.g variants={pop(0.3)} style={centre}>
          <rect x="16" y="77" width="26" height="3" rx="1.5" fill="currentColor" className="text-amber-deep" />
          <text x="29" y="68" fontSize="13" textAnchor="middle" fill="currentColor" className="font-medium text-amber-ink">
            €0
          </text>
        </motion.g>
      ) : (
        <>
          <motion.g variants={grow(0.2)} style={bottom}>
            <rect x="16" y="18" width="26" height="62" rx="3" fill="currentColor" className="text-ink/25" />
          </motion.g>
          {/* key: you own it */}
          <motion.g variants={pop(0.9)} style={centre}>
            <motion.g {...loop({ rotate: [0, -12, 0] }, 2.6)} style={centre}>
              <circle cx="29" cy="8" r="5" {...line} strokeWidth="1.5" className="text-amber-deep" />
              <path d="M34 8h10M41 8v4M44 8v3" {...line} strokeWidth="1.5" className="text-amber-deep" />
            </motion.g>
          </motion.g>
        </>
      )}
      <motion.text x="29" y="92" fontSize="8" textAnchor="middle" fill="currentColor" className="text-meta" variants={fade(0.4)}>
        Upfront
      </motion.text>
      {/* monthly */}
      {months.map((m) => (
        <motion.g key={m} variants={grow(0.4 + m * 0.05)} style={bottom}>
          <rect
            x={62 + m * 17}
            y={we ? 50 : 62}
            width="10"
            height={we ? 30 : 18}
            rx="2"
            fill="currentColor"
            className={we ? "text-amber-deep/80" : "text-amber-deep/50"}
          />
        </motion.g>
      ))}
      <motion.path
        d={we ? "M62 44H258" : "M62 56H258"}
        {...line}
        strokeWidth="1"
        strokeDasharray="3 4"
        className="text-amber-deep/60"
        variants={draw(1.1, 0.8)}
      />
      <motion.text x="62" y="92" fontSize="8" fill="currentColor" className="text-meta" variants={fade(0.6)}>
        {we ? "One fee every month: site, operation, energy →" : "Operation and energy every month →"}
      </motion.text>
    </Art>
  );
}

/* ===================================================================== How it works ===== */

/** Small step visuals: Simulate, Design, Build, Operate. */
export function StepArt({ index }: { index: number }) {
  const loop = useLoop();
  const vb = "0 0 120 72";
  if (index === 0)
    return (
      <Art viewBox={vb}>
        <motion.path d="M10 56 C30 54 38 20 58 24 S86 50 110 30" {...line} strokeWidth="1.8" className="text-amber-deep" variants={draw(0.1, 1)} />
        <motion.path d="M10 56 C30 54 38 10 58 12 S86 54 110 18" {...line} strokeWidth="1.2" strokeDasharray="3 4" className="text-ink/30" variants={draw(0, 1)} />
        <motion.path d="M10 66h100" {...line} strokeWidth="1" className="text-ink/15" variants={draw(0, 0.5)} />
        <motion.g variants={fade(0.8)}>
          <motion.circle cx="24" cy="66" r="3.5" fill="currentColor" className="text-amber-deep" {...loop({ x: [0, 72, 0] }, 4)} />
        </motion.g>
      </Art>
    );
  if (index === 1)
    return (
      <Art viewBox={vb}>
        <motion.rect x="14" y="10" width="62" height="52" rx="3" {...line} strokeWidth="1.3" className="text-ink/40" variants={draw(0, 0.9)} />
        <motion.path d="M14 30h62M40 10v52" {...line} strokeWidth="1" className="text-ink/20" variants={draw(0.5, 0.6)} />
        <motion.rect x="46" y="36" width="24" height="20" rx="2" {...line} strokeWidth="1.6" className="text-amber-deep" variants={draw(0.7, 0.6)} />
        <motion.g variants={pop(1)} style={centre}>
          <motion.g style={{ transformBox: "fill-box", originX: 0.5, originY: 0 }} {...loop({ rotate: [-8, 8, -8] }, 3)}>
            <path d="M96 12 86 52M96 12l10 40M90 34h12" {...line} strokeWidth="1.5" className="text-ink/60" />
            <circle cx="96" cy="12" r="3" fill="currentColor" className="text-amber-deep" />
          </motion.g>
        </motion.g>
      </Art>
    );
  if (index === 2)
    return (
      <Art viewBox={vb}>
        {/* crane */}
        <motion.path d="M24 66V12M24 12h74M24 22l12-10M36 12v0" {...line} strokeWidth="1.6" className="text-ink/55" variants={draw(0, 1)} />
        <motion.path d="M12 66h96" {...line} strokeWidth="1" className="text-ink/20" variants={draw(0, 0.5)} />
        <motion.g variants={fade(0.9)}>
          <motion.g {...loop({ x: [0, -26, 0] }, 4)}>
            <motion.g {...loop({ y: [0, 10, 0] }, 4, 0.4)}>
              <path d="M88 12v18" {...line} strokeWidth="1" className="text-ink/40" />
              <rect x="80" y="30" width="16" height="11" rx="1.5" fill="currentColor" className="text-amber-deep" />
            </motion.g>
          </motion.g>
        </motion.g>
        <motion.rect x="48" y="50" width="30" height="16" rx="2" {...line} strokeWidth="1.4" className="text-ink/45" variants={draw(0.6, 0.6)} />
      </Art>
    );
  return (
    <Art viewBox={vb}>
      <motion.path d="M8 40h22l6-16 10 32 8-24 6 8h52" {...line} strokeWidth="1.8" className="text-amber-deep" variants={draw(0.1, 1.2)} />
      <motion.g variants={pop(1.1)} style={centre}>
        <motion.circle cx="100" cy="18" r="9" fill="currentColor" className="text-signal/15" style={centre} {...loop({ scale: [1, 1.25, 1] }, 1.8)} />
        <path d="m95.5 18 3 3 6-6" {...line} strokeWidth="1.8" className="text-signal" />
      </motion.g>
    </Art>
  );
}
