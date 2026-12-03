"use client";

import type { RefObject } from "react";
import { useMotionValue, useReducedMotion, useScroll, type MotionValue } from "framer-motion";

/**
 * Scroll progress (0 → 1) through a pinned scene's tall track.
 * With prefers-reduced-motion the scene doesn't follow the scroll: it gets a fixed value
 * (`still`), so it renders one calm frame, and callers also drop the tall track.
 */
export function useSceneProgress(ref: RefObject<HTMLElement | null>, still: number): { p: MotionValue<number>; reduce: boolean } {
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const fixed = useMotionValue(still);
  return { p: reduce ? fixed : scrollYProgress, reduce };
}

/** Cubic ease-out, clamped to 0..1. */
export const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
