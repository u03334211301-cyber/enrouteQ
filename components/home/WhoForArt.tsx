"use client";

import { motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/** Line illustration: three e-buses at chargers; roof charge bars fill on scroll. */
export function DepotArt() {
  const reduce = useReducedMotion() ?? false;
  const buses = [16, 116, 216];
  const levels = [0.9, 0.65, 1];
  return (
    <svg viewBox="0 0 320 120" className="h-auto w-full" aria-hidden>
      <line x1="0" y1="104" x2="320" y2="104" className="stroke-ink/15" strokeWidth="1" />
      {buses.map((x, i) => (
        <g key={x}>
          {/* charger */}
          <rect x={x + 78} y="56" width="9" height="48" rx="2" className="fill-none stroke-ink/30" strokeWidth="1.2" />
          <circle cx={x + 82.5} cy="50" r="2.2" className="fill-signal" />
          {/* bus body */}
          <rect x={x} y="58" width="72" height="40" rx="7" className="fill-card stroke-ink/40" strokeWidth="1.2" />
          <rect x={x + 6} y="66" width="52" height="11" rx="2.5" className="fill-ink/10" />
          <rect x={x + 62} y="66" width="6" height="22" rx="1.5" className="fill-ink/10" />
          <circle cx={x + 16} cy="99" r="5" className="fill-page-2 stroke-ink/40" strokeWidth="1.2" />
          <circle cx={x + 56} cy="99" r="5" className="fill-page-2 stroke-ink/40" strokeWidth="1.2" />
          {/* brand stripe */}
          <rect x={x} y="84" width="72" height="2" className="fill-amber-deep/80" />
          {/* roof charge bar */}
          <rect x={x + 8} y="50" width="56" height="4" rx="2" className="fill-ink/10" />
          <motion.rect
            x={x + 8}
            y="50"
            height="4"
            rx="2"
            className="fill-amber-deep"
            initial={{ width: reduce ? 56 * levels[i] : 0 }}
            whileInView={{ width: 56 * levels[i] }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: reduce ? 0 : 1.4, delay: 0.3 + i * 0.2, ease }}
          />
        </g>
      ))}
    </svg>
  );
}

/** Line illustration: two BESS containers; state-of-charge bars fill on scroll. */
export function BatteryArt() {
  const reduce = useReducedMotion() ?? false;
  const units = [
    { x: 20, label: "BESS 01", lit: 7 },
    { x: 168, label: "BESS 02", lit: 6 },
  ];
  return (
    <svg viewBox="0 0 320 120" className="h-auto w-full" aria-hidden>
      <line x1="0" y1="104" x2="320" y2="104" className="stroke-ink/15" strokeWidth="1" />
      {units.map((u, ui) => (
        <g key={u.label}>
          <rect x={u.x} y="34" width="132" height="70" rx="6" className="fill-card stroke-ink/40" strokeWidth="1.2" />
          {/* cooling units */}
          <rect x={u.x + 18} y="26" width="30" height="8" rx="2" className="fill-none stroke-ink/30" strokeWidth="1.2" />
          <rect x={u.x + 84} y="26" width="30" height="8" rx="2" className="fill-none stroke-ink/30" strokeWidth="1.2" />
          <text x={u.x + 66} y="52" textAnchor="middle" className="fill-amber-ink font-mono" fontSize="9" letterSpacing="1.5">
            {u.label}
          </text>
          {Array.from({ length: 9 }, (_, k) => {
            const bx = u.x + 14 + k * 12.2;
            const on = k < u.lit;
            return (
              <g key={k}>
                <rect x={bx} y="62" width="8" height="32" rx="1.5" className="fill-ink/[0.07]" />
                {on && (
                  <motion.rect
                    x={bx}
                    width="8"
                    rx="1.5"
                    className="fill-amber-deep"
                    initial={reduce ? { y: 62, height: 32 } : { y: 94, height: 0 }}
                    whileInView={{ y: 62, height: 32 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: reduce ? 0 : 0.5, delay: 0.3 + ui * 0.25 + k * 0.07, ease }}
                  />
                )}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
