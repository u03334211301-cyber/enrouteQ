"use client";

import { motion, useReducedMotion } from "framer-motion";
import { eqPlatform } from "@/content/home";

/* Illustrative site load line for the console (normalised 0…1). */
const LOAD = [0.5, 0.52, 0.55, 0.54, 0.5, 0.42, 0.46, 0.5, 0.4, 0.32, 0.3, 0.33, 0.36, 0.34, 0.37, 0.42, 0.5, 0.54, 0.56, 0.55, 0.54, 0.53, 0.52, 0.5];
const W = 420;
const H = 90;
const pts = LOAD.map((v, i) => [(i / (LOAD.length - 1)) * W, H - 8 - v * (H - 16)] as const);
const line = pts.reduce((d, [x, y], i) => d + (i ? ` L${x.toFixed(1)},${y.toFixed(1)}` : `M${x},${y}`), "");
const area = `${line} L${W},${H} L0,${H} Z`;

/**
 * Illustrative eQ console: a dark product panel (in both themes) with live site rows,
 * a load line that draws in on scroll, and a message from eQoo.
 */
export function EqConsole() {
  const reduce = useReducedMotion() ?? false;
  const c = eqPlatform.console;
  return (
    <div
      role="img"
      aria-label="Illustration of the eQ console: live status of a depot, a battery and a charging hub, today's site load, and a message from eQoo."
      className="relative overflow-hidden rounded-[26px] bg-[radial-gradient(120%_80%_at_100%_0%,#1b2a3d_0%,#0d131a_55%)] p-5 text-white shadow-[0_40px_90px_-40px_rgba(0,0,0,0.7)] ring-1 ring-white/10 md:p-6"
    >
      {/* header */}
      <div aria-hidden className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-[13px] font-medium text-white/90">
          <span className="grid h-6 w-6 place-items-center rounded-lg bg-white/10 text-[11px] font-semibold text-amber">eQ</span>
          {c.title}
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-[#00DBDB]/10 px-2.5 py-1 text-[11px] text-white/80 ring-1 ring-[#00DBDB]/30">
          <span className="relative flex h-1.5 w-1.5">
            <span className="live-ping absolute inline-flex h-full w-full rounded-full bg-[#00DBDB] opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#00DBDB]" />
          </span>
          {c.status}
        </span>
      </div>

      {/* site rows */}
      <ul aria-hidden className="mt-5 space-y-2">
        {c.rows.map((r, i) => (
          <motion.li
            key={r.name}
            initial={{ opacity: reduce ? 1 : 0, x: reduce ? 0 : 12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.3 + i * 0.12 }}
            className="flex items-center justify-between rounded-2xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/[0.06]"
          >
            <span>
              <span className="block text-[14px] font-medium text-white">{r.name}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-white/55">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00DBDB]" />
                {r.detail}
              </span>
            </span>
            <span className="text-right">
              <span className="block text-[17px] font-light tabular-nums text-[#FFB547]">{r.value}</span>
              <span className="text-[11px] uppercase tracking-wider text-white/45">{r.unit}</span>
            </span>
          </motion.li>
        ))}
      </ul>

      {/* load line */}
      <div aria-hidden className="mt-4 rounded-2xl bg-white/[0.03] px-4 pb-2 pt-3 ring-1 ring-white/[0.06]">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-white/45">
          <span>{c.chartLabel}</span>
          <span>00–24</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full">
          <defs>
            <linearGradient id="eq-console-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#F59E2B" stopOpacity="0.35" />
              <stop offset="1" stopColor="#F59E2B" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            d={area}
            fill="url(#eq-console-fill)"
            initial={{ opacity: reduce ? 1 : 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: reduce ? 0 : 1.4 }}
          />
          <motion.path
            d={line}
            fill="none"
            stroke="#F59E2B"
            strokeWidth="2.2"
            strokeLinejoin="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: reduce ? 0 : 1.6, delay: reduce ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
      </div>

      {/* eQoo message */}
      <motion.div
        aria-hidden
        initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 1.9 }}
        className="mt-4 flex items-start gap-3"
      >
        <span className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full bg-black px-2.5 text-[13px] font-semibold ring-1 ring-[#FFB547]/60">
          eq<span className="text-[#FFB547]">oo</span>
        </span>
        <span className="rounded-2xl rounded-tl-md bg-white/[0.07] px-4 py-2.5 text-[13.5px] leading-snug text-white/85">{c.eqoo}</span>
      </motion.div>
    </div>
  );
}
