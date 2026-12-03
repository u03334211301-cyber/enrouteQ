"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { finalCta } from "@/content/home";
import { Reveal } from "@/components/ui/Reveal";
import { simulate, fmt, type ModeId, type SimResult } from "./simModel";

const EASE = [0.22, 1, 0.36, 1] as const;
const AMBER = "#FFB547";
const { simulator } = finalCta;
type Mode = (typeof simulator.modes)[number];

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------------------------------------------------------------- chart ---------- */

const W = 600;
const HGT = 230;
const PAD = { l: 8, r: 8, t: 26, b: 26 };

/** smooth curve through the 24 points (always 23 C segments, so paths can morph) */
function curve(pts: [number, number][]) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

function chartGeometry(r: SimResult) {
  const top = Math.max(...r.before, ...r.after, r.limit) * 1.12;
  const x = (h: number) => PAD.l + (h / 23) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - v / top) * (HGT - PAD.t - PAD.b);
  const pts = (a: number[]) => a.map((v, h) => [x(h), y(v)] as [number, number]);
  const after = curve(pts(r.after));
  const base = HGT - PAD.b;
  return {
    x,
    y,
    before: curve(pts(r.before)),
    after,
    area: `${after} L${x(23).toFixed(1)},${base} L${x(0).toFixed(1)},${base} Z`,
    limitY: y(r.limit),
  };
}

function LoadChart({ r, reduce }: { r: SimResult; reduce: boolean }) {
  const c = useMemo(() => chartGeometry(r), [r]);
  const gid = useId().replace(/:/g, "");
  const t = { duration: reduce ? 0 : 0.7, ease: EASE };

  // a "now" marker that keeps travelling along the enrouteQ curve
  const geo = useRef({ c, after: r.after });
  useEffect(() => {
    geo.current = { c, after: r.after };
  }, [c, r.after]);
  const dotX = useMotionValue(c.x(14));
  const dotYRaw = useMotionValue(c.y(r.after[14]));
  const dotY = useSpring(dotYRaw, { stiffness: 220, damping: 30 });
  useAnimationFrame((time) => {
    if (reduce) return;
    const { c: g, after } = geo.current;
    const h = ((time / 1000) * 2.2) % 23;
    const i = Math.floor(h);
    const f = h - i;
    dotX.set(g.x(h));
    dotYRaw.set(g.y(after[i] * (1 - f) + after[Math.min(23, i + 1)] * f));
  });

  return (
    <svg viewBox={`0 0 ${W} ${HGT}`} className="h-auto w-full overflow-visible" role="img" aria-label="Grid demand over a day, today and with enrouteQ">
      <defs>
        <linearGradient id={`${gid}a`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={AMBER} stopOpacity="0.38" />
          <stop offset="100%" stopColor={AMBER} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* hour grid */}
      {[0, 6, 12, 18, 23].map((h) => (
        <g key={h}>
          <line x1={c.x(h)} x2={c.x(h)} y1={PAD.t} y2={HGT - PAD.b} stroke="white" strokeOpacity="0.06" />
          <text x={c.x(h)} y={HGT - 6} fill="white" fillOpacity="0.4" fontSize="11" textAnchor={h === 0 ? "start" : h === 23 ? "end" : "middle"}>
            {h === 23 ? "24:00" : `${String(h).padStart(2, "0")}:00`}
          </text>
        </g>
      ))}

      {/* grid limit */}
      <motion.g initial={false} animate={{ y: c.limitY }} transition={t}>
        <line x1={PAD.l} x2={W - PAD.r} y1={0} y2={0} stroke="#00DBDB" strokeOpacity="0.7" strokeDasharray="5 5" />
        <text x={W - PAD.r} y={-7} fill="#00DBDB" fillOpacity="0.85" fontSize="11" textAnchor="end">
          {r.limitLabel}
        </text>
      </motion.g>

      {/* today */}
      <motion.path initial={false} animate={{ d: c.before }} transition={t} fill="none" stroke="white" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 5" />
      {/* with enrouteQ */}
      <motion.path initial={false} animate={{ d: c.area }} transition={t} fill={`url(#${gid}a)`} />
      <motion.path
        initial={false}
        animate={{ d: c.after }}
        transition={t}
        fill="none"
        stroke={AMBER}
        strokeWidth="2.6"
        strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 6px rgba(255,181,71,0.55))" }}
      />

      {!reduce && (
        <>
          <motion.line x1={dotX} x2={dotX} y1={PAD.t} y2={HGT - PAD.b} stroke={AMBER} strokeOpacity="0.25" />
          <motion.circle cx={dotX} cy={dotY} r="9" fill={AMBER} fillOpacity="0.18" />
          <motion.circle cx={dotX} cy={dotY} r="4.5" fill={AMBER} stroke="#14110D" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------- inputs ------------ */

function Slider({ input, value, onChange }: { input: Mode["inputs"][number]; value: number; onChange: (v: number) => void }) {
  const id = useId();
  const pct = ((value - input.min) / (input.max - input.min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13.5px] text-white/70">
          {input.label}
        </label>
        <span className="text-[15px] font-medium tabular-nums text-white">
          {fmt(value)}
          {input.unit && <span className="ml-1 text-[12.5px] font-normal text-white/50">{input.unit}</span>}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={input.min}
        max={input.max}
        step={input.step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--pct": `${pct}%` } as CSSProperties}
        className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none [background:linear-gradient(90deg,#F59E2B_0%,#FFB547_var(--pct),rgba(255,255,255,0.12)_var(--pct))] [&::-webkit-slider-thumb]:h-[22px] [&::-webkit-slider-thumb]:w-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[5px] [&::-webkit-slider-thumb]:border-[#F59E2B] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_0_6px_rgba(245,158,43,0.18),0_4px_14px_rgba(0,0,0,0.5)] [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-110 active:[&::-webkit-slider-thumb]:scale-110 [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[5px] [&::-moz-range-thumb]:border-[#F59E2B] [&::-moz-range-thumb]:bg-white focus-visible:[&::-webkit-slider-thumb]:outline focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-[#FFB547]"
      />
    </div>
  );
}

/* ---------------------------------------------------------- section -------------- */

/**
 * 12 · Final CTA. A dark "horizon" band (both themes) with a live mini simulator:
 * pick Fleet / Site / Battery, drag the sliders, and the load curve, the peak cut and
 * the yearly estimate update instantly. "Run the full simulation" carries the inputs.
 */
export function FinalCta() {
  const reduce = useReducedMotion() ?? false;
  const { eyebrow, title, highlight, note, talk } = finalCta;
  const i = title.indexOf(highlight);
  const before = i >= 0 ? title.slice(0, i) : title;
  const after = i >= 0 ? title.slice(i + highlight.length) : "";

  const [modeId, setModeId] = useState<ModeId>("fleet");
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(simulator.modes.flatMap((m) => m.inputs.map((inp) => [inp.id, inp.value as number]))),
  );
  const mode = simulator.modes.find((m) => m.id === modeId) ?? simulator.modes[0];
  const result = useMemo(() => simulate(modeId, values), [modeId, values]);
  const savingsLabel = `${simulator.currency}${fmt(Math.round(result.savings / 1000) * 1000)}`;

  const runHref = `${mode.href}&${mode.inputs.map((inp) => `${inp.id}=${values[inp.id]}`).join("&")}`;

  // cursor spotlight on the band
  const band = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || !band.current) return;
    const b = band.current.getBoundingClientRect();
    band.current.style.setProperty("--mx", `${e.clientX - b.left}px`);
    band.current.style.setProperty("--my", `${e.clientY - b.top}px`);
  };

  return (
    <section aria-labelledby="final-cta-title" className="bg-page-2 px-3 py-10 md:px-6 md:py-14">
      <Reveal>
        <div
          ref={band}
          onPointerMove={onMove}
          className="group/band relative isolate mx-auto max-w-[1400px] overflow-hidden rounded-[32px] bg-[#14110D] px-4 pb-28 pt-16 text-center ring-1 ring-white/10 md:rounded-[40px] md:px-12 md:pb-36 md:pt-24"
        >
          {/* sky + horizon */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_50%_100%,#3a2a18_0%,rgba(20,17,13,0)_70%)]" />
          {!reduce && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/band:opacity-100"
              style={{ background: "radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), rgba(255,181,71,0.10), transparent 70%)" }}
            />
          )}
          <motion.div
            aria-hidden
            className="absolute inset-x-0 bottom-[7%] -z-10 h-40 bg-[radial-gradient(50%_100%_at_50%_100%,rgba(245,158,43,0.3),transparent_70%)]"
            animate={reduce ? undefined : { opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="absolute inset-x-[8%] bottom-[7%] -z-10 h-px bg-gradient-to-r from-transparent via-[#FFB547] to-transparent shadow-[0_0_14px_2px_rgba(255,181,71,0.45)]"
            animate={reduce ? undefined : { opacity: [0.6, 1, 0.6], scaleX: [0.94, 1, 0.94] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 -z-10 h-[7%] opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:44px_22px] [mask-image:linear-gradient(to_bottom,#000,transparent)]"
          />
          {/* energy sparks rising off the horizon */}
          {!reduce &&
            Array.from({ length: 16 }, (_, k) => (
              <motion.span
                key={k}
                aria-hidden
                className="absolute bottom-[7%] -z-10 h-1 w-1 rounded-full bg-[#FFB547] shadow-[0_0_8px_2px_rgba(255,181,71,0.6)]"
                style={{ left: `${10 + ((k * 37) % 80)}%` }}
                animate={{ y: [0, -140 - (k % 4) * 45], opacity: [0, 0.9, 0] }}
                transition={{ duration: 3.5 + (k % 5) * 0.7, delay: k * 0.45, repeat: Infinity, ease: "easeOut" }}
              />
            ))}

          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFB547]">◆ {eyebrow}</p>
          <h2
            id="final-cta-title"
            className="mx-auto mt-5 max-w-4xl font-display text-[34px] font-light leading-[1.05] tracking-[-0.03em] text-white md:text-[56px]"
          >
            {before}
            {i >= 0 && <span className="text-[#FFB547]">{highlight}</span>}
            {after}
          </h2>

          {/* ---------------- the mini simulator ---------------- */}
          <div className="mx-auto mt-10 grid max-w-5xl gap-6 rounded-[28px] bg-white/[0.035] p-4 text-left ring-1 ring-white/10 backdrop-blur-md md:mt-14 md:p-7 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
            {/* inputs + result */}
            <div className="flex flex-col">
              <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-white/55">
                <span className="relative flex h-1.5 w-1.5" aria-hidden>
                  {!reduce && <span className="live-ping absolute inset-0 rounded-full bg-[#00DBDB]/60" />}
                  <span className="relative h-1.5 w-1.5 rounded-full bg-[#00DBDB]" />
                </span>
                {simulator.label}
              </p>

              {/* mode tabs */}
              <div role="tablist" aria-label="What to simulate" className="mt-4 grid grid-cols-3 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10">
                {simulator.modes.map((m) => {
                  const on = m.id === modeId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setModeId(m.id)}
                      className={`relative rounded-full px-3 py-2 text-[14px] font-medium transition-colors ${on ? "text-[#1a1206]" : "text-white/70 hover:text-white"}`}
                    >
                      {on && (
                        <motion.span
                          layoutId="sim-tab"
                          className="absolute inset-0 rounded-full bg-[#F59E2B] shadow-[0_0_18px_-2px_rgba(245,158,43,0.7)]"
                          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative">{m.tab}</span>
                    </button>
                  );
                })}
              </div>

              {/* sliders */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={modeId}
                  initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                  transition={{ duration: 0.22 }}
                  className="mt-6 space-y-6"
                >
                  {mode.inputs.map((inp) => (
                    <Slider key={inp.id} input={inp} value={values[inp.id]} onChange={(v) => setValues((s) => ({ ...s, [inp.id]: v }))} />
                  ))}
                </motion.div>
              </AnimatePresence>

              {/* result */}
              <div className="mt-7 rounded-[20px] bg-[#F59E2B]/[0.08] p-5 ring-1 ring-[#F59E2B]/25">
                <p className="text-[13px] text-white/65">Estimated savings per year</p>
                <p className="mt-1 font-display text-[40px] font-light leading-none tracking-[-0.03em] text-[#FFB547] tabular-nums md:text-[46px]">
                  {reduce ? savingsLabel : <Ticker value={result.savings} />}
                  <span className="sr-only" aria-live="polite">
                    {savingsLabel}
                  </span>
                </p>
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  {result.stats.map((s) => (
                    <div key={s.label}>
                      <dt className="text-[12px] text-white/50">{s.label}</dt>
                      <dd className="mt-0.5 text-[14.5px] font-medium tabular-nums text-white">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* chart */}
            <div className="flex flex-col rounded-[22px] bg-black/25 p-4 ring-1 ring-white/[0.07] md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="text-[14px] font-medium text-white">Grid demand over one day</p>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-white/60">
                  <li className="flex items-center gap-1.5">
                    <span className="h-0 w-4 border-t-2 border-dashed border-white/40" aria-hidden />
                    Today
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 rounded bg-[#FFB547]" aria-hidden />
                    With enrouteQ
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-0 w-4 border-t border-dashed border-[#00DBDB]" aria-hidden />
                    Limit
                  </li>
                </ul>
              </div>
              <div className="mt-4 flex flex-1 items-center">
                <LoadChart r={result} reduce={reduce} />
              </div>
              <p className="mt-3 text-[12px] text-white/40">{simulator.disclaimer}</p>
            </div>
          </div>

          {/* actions */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a href={runHref} className="btn-primary group !px-6 !py-3.5 !text-[15px]">
              {simulator.run}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                <Arrow />
              </span>
            </a>
            <a
              href={talk.href}
              className="inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-medium text-white ring-1 ring-white/20 transition hover:bg-white/[0.08] hover:ring-[#F59E2B]/60"
            >
              {talk.label}
            </a>
          </div>
          <p className="mt-5 flex items-center justify-center gap-2 text-[14px] text-white/60">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00DBDB] shadow-[0_0_6px_#00DBDB]" aria-hidden />
            {note}
          </p>
        </div>
      </Reveal>
    </section>
  );
}

/** the yearly figure rolls smoothly to each new value */
function Ticker({ value }: { value: number }) {
  const mv = useSpring(value, { stiffness: 90, damping: 22 });
  const text = useTransform(mv, (v) => `${simulator.currency}${fmt(Math.round(v / 1000) * 1000)}`);
  useEffect(() => {
    mv.set(value);
  }, [mv, value]);
  return <motion.span aria-hidden>{text}</motion.span>;
}
