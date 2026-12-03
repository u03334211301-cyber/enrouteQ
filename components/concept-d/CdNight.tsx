"use client";

import { useRef } from "react";
import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import type { CdScene } from "@/content/concept-d";
import { useSceneProgress } from "@/components/concept-b/useSceneProgress";
import { SceneMedia } from "./CdMedia";
import { H2, StepHead, Words, clamp01, group, item, pad, start, useReached, words } from "./kit";

type Night = Extract<CdScene, { kind: "night" }>;
type Vehicle = Night["night"]["vehicles"][number];

/** "22:40" for `h` hours after midnight, in steps of ten minutes. */
const clock = (h: number) => {
  const m = Math.floor((((h % 24) + 24) % 24) * 6) * 10;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
};

/**
 * Night timeline (Charging): a dark, pinned section where scrolling runs the clock from
 * 18:00 to 06:00. A marker moves along the hours; each vehicle has its charging window on
 * the same line, which fills while the marker passes through it, and its charge counts up
 * to 100%. The windows are staggered so the site stays within its grid connection. At the
 * end, a closing line says every vehicle is full. A depot photo sits behind it under a
 * dark overlay, settling from a slow zoom, and the sky warms towards dawn as the night goes on.
 * Reduced motion: not pinned, shown at the end of the night (everything full).
 */
export function CdNight({ scene, n }: { scene: Night; n: number }) {
  const ref = useRef<HTMLElement>(null);
  const { p, reduce } = useSceneProgress(ref, 1);
  const reached = useReached(n);
  const { from, hours, vehicles, done } = scene.night;

  // 0 → 1 across the night, with a short hold at each end
  const t = useTransform(p, [0.08, 0.86], [0, 1], { clamp: true });
  const time = useTransform(t, (v) => clock(from + v * hours));
  const left = useTransform(t, (v) => `${v * 100}%`);
  const dawn = useTransform(t, [0.55, 1], [0, 1]);
  const doneOpacity = useTransform(p, [0.86, 0.93], [0, 1]);
  const doneY = useTransform(p, [0.86, 0.95], [16, 0]);
  const fixed = useMotionValue(1);
  const zoom = useTransform(p, [0, 1], [1.12, 1]);
  const ticks = Array.from({ length: hours / 2 + 1 }, (_, i) => clock(from + i * 2));

  return (
    <section
      ref={ref}
      id={scene.id}
      data-step={n}
      aria-labelledby={`cd-${scene.id}`}
      className={`relative bg-[#050505] text-white ${reduce ? "" : "h-[320svh]"}`}
    >
      <div className={`${reduce ? "" : "sticky top-0 h-svh"} overflow-hidden`}>
        {/* the photo behind everything, settling from a slow zoom, under a dark overlay that is
            heaviest where the text and bars sit; the dawn rises from the bottom as the night goes on */}
        <div aria-hidden className="absolute inset-0">
          <SceneMedia media={scene.media} scale={reduce ? fixed : zoom} />
        </div>
        <div aria-hidden className="absolute inset-0 bg-[#050505]/60" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#050505]/70 via-[#050505]/25 to-[#050505]/85" />
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_120%,rgba(255,170,90,0.35),rgba(255,140,80,0.08)_45%,transparent_70%)]"
          style={{ opacity: reduce ? 1 : dawn }}
        />

        <div className="relative flex h-full flex-col justify-between gap-8 px-[15px] pb-6 pt-4 md:px-5 md:pb-10 md:pr-[180px] md:pt-5">
          <motion.div initial={start(reduce)} animate={reached ? "show" : "hidden"} variants={group} className="md:grid md:grid-cols-12 md:gap-5">
            <div className="md:col-span-7">
              <StepHead n={n} label={scene.label} lead={scene.lead} dark />
              <motion.h2 id={`cd-${scene.id}`} variants={words} className={`${H2} mt-6 md:mt-10`}>
                <Words text={scene.title} />
              </motion.h2>
              <motion.p variants={item} className="cb-muted-inv mt-3 max-w-[520px] md:mt-5 md:max-w-[680px]">
                {scene.body}
              </motion.p>
            </div>
            <motion.div variants={item} className="mt-6 md:col-span-4 md:col-start-9 md:mt-0 md:self-end md:text-right">
              <p className="cb-muted-inv">Depot clock</p>
              <motion.p className="cb-display text-[56px] tabular-nums leading-[0.9] md:text-[clamp(72px,8vw,128px)]">
                {reduce ? clock(from + hours) : time}
              </motion.p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={reached ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          >
            <div className="grid grid-cols-[1fr_48px] gap-x-3 md:grid-cols-[minmax(150px,16%)_1fr_64px] md:gap-x-5">
              {/* names (desktop: their own column; phones: above each bar) */}
              <div className="hidden md:block">
                {vehicles.map((v) => (
                  <div key={v.name} className="flex h-12 flex-col justify-center border-t border-white/15">
                    <span className="leading-tight">{v.name}</span>
                    <span className="cb-muted-inv text-[13px] leading-tight">Out {v.out}</span>
                  </div>
                ))}
              </div>

              <div className="relative">
                {vehicles.map((v) => (
                  <Track key={v.name} v={v} t={t} hours={hours} reduce={reduce} />
                ))}
                {/* the time marker runs down through every row */}
                {!reduce && (
                  <motion.span aria-hidden className="absolute -bottom-2 -top-2 w-px bg-white" style={{ left }}>
                    <span className="absolute -left-[3px] -top-[3px] h-[7px] w-[7px] rounded-full bg-white" />
                  </motion.span>
                )}
              </div>

              <div>
                {vehicles.map((v) => (
                  <Soc key={v.name} v={v} t={t} hours={hours} reduce={reduce} />
                ))}
              </div>

              {/* hour axis under the bars */}
              <div aria-hidden className="col-start-1 mt-3 flex justify-between text-[13px] tabular-nums text-white/50 md:col-start-2">
                {ticks.map((tk, i) => (
                  <span key={i} className={i % 2 ? "hidden md:inline" : ""}>
                    {tk}
                  </span>
                ))}
              </div>
            </div>

            <motion.p className="mt-5 md:mt-6" style={reduce ? undefined : { opacity: doneOpacity, y: doneY }}>
              ✓ {done}
            </motion.p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** How full the vehicle's charging window is at time `t` (0 → 1 over the night). */
function useFill(v: Vehicle, t: MotionValue<number>, hours: number, reduce: boolean) {
  const fill = useTransform(t, (x) => clamp01((x * hours - v.start) / (v.end - v.start)));
  const full = useMotionValue(1);
  return reduce ? full : fill;
}

/** One vehicle's row: its charging window on the night's line, filling as the marker passes. */
function Track({ v, t, hours, reduce }: { v: Vehicle; t: MotionValue<number>; hours: number; reduce: boolean }) {
  const fill = useFill(v, t, hours, reduce);
  const glow = useTransform(fill, (f) => (f > 0 && f < 1 ? 1 : 0));
  return (
    <div className="relative flex h-14 flex-col justify-center border-t border-white/15 md:h-12">
      <span className="mb-1.5 text-[13px] leading-tight md:hidden">
        {v.name} <span className="text-white/50">· out {v.out}</span>
      </span>
      <div className="relative h-2">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />
        <span className="absolute inset-y-0 bg-white/15" style={{ left: `${(v.start / hours) * 100}%`, width: `${((v.end - v.start) / hours) * 100}%` }}>
          <motion.span className="absolute inset-0 origin-left bg-white" style={{ scaleX: fill }} />
          <motion.span className="absolute -inset-1 bg-white/25 blur-[6px]" style={{ opacity: glow }} />
        </span>
      </div>
    </div>
  );
}

/** The vehicle's charge, counting up from arrival to 100%. */
function Soc({ v, t, hours, reduce }: { v: Vehicle; t: MotionValue<number>; hours: number; reduce: boolean }) {
  const fill = useFill(v, t, hours, reduce);
  const pct = useTransform(fill, (f) => `${Math.round(v.soc + (100 - v.soc) * f)}%`);
  const tone = useTransform(fill, (f) => (f >= 1 ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.6)"));
  return (
    <div className="flex h-14 items-end justify-end border-t border-white/15 pb-[7px] md:h-12 md:items-center md:pb-0">
      <motion.span className="tabular-nums" style={{ color: tone }}>
        {pct}
      </motion.span>
    </div>
  );
}
