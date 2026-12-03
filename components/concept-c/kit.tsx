"use client";

import { createContext, useContext } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ccScenes } from "@/content/concept-c";

/* ---------- step numbers: 0 = opening, 1–6 = steps, 7 = live, 8 = your site ---------- */
export const LIVE = ccScenes.length + 1;
export const END = LIVE + 1;
export const TOTAL = END;

export const pad = (n: number) => String(n).padStart(2, "0");
export const EASE = [0.22, 1, 0.36, 1] as const;
export const ZOOM = 0.18; // pictures start 18% larger and settle as they arrive
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

/** A frame that opens from inset 12%/10% to the full box as `v` goes 0 → 1. */
export const frame = (v: number) => {
  const e = 1 - easeOut(v);
  return `inset(${12 * e}% ${10 * e}% ${12 * e}% ${10 * e}%)`;
};

/* ---------- the step on screen, shared with every section ---------- */
export const ActiveStep = createContext(0);

/** True once the reader has reached step `n` (always true on reduced motion). */
export function useReached(n: number) {
  const active = useContext(ActiveStep);
  const reduce = useReducedMotion() ?? false;
  return reduce || active >= n;
}

export function useActiveStep() {
  return useContext(ActiveStep);
}

/* ---------- text motion: lines fade up in turn, headlines rise word by word ---------- */
export const group: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } };
export const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};
export const words: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.045 } } };
export const rise: Variants = { hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 0.9, ease: EASE } } };

/** Starting state for a motion group: everything visible at once on reduced motion. */
export const start = (reduce: boolean) => (reduce ? "show" : "hidden");

/** A headline whose words rise out of a mask one after another. */
export function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.06em] align-top last:mr-0">
          <motion.span variants={rise} className="inline-block">
            {w}
          </motion.span>
        </span>
      ))}
    </>
  );
}

/** "03 / 08 · Batteries" and the lead-in line. Must sit inside a motion group. */
export function StepHead({ n, label, lead, dark = false }: { n: number; label: string; lead: string; dark?: boolean }) {
  return (
    <div>
      <motion.p variants={item} className="tabular-nums">
        {pad(n)} / {pad(TOTAL)} · {label}
      </motion.p>
      <motion.p variants={item} className={`mt-1 ${dark ? "cb-muted-inv" : "cb-muted"}`}>
        ↳ {lead}
      </motion.p>
    </div>
  );
}

/** Headline size used by every step. */
export const H2 = "cb-display text-[32px] leading-[1] md:text-[clamp(36px,3.4vw,56px)]";
