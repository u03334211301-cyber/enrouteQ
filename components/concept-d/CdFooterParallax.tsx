"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Concept D's footer, with a parallax rise: the footer slides up over the closing section
 * (which recedes behind it, see Cta in CdStory), and its own content starts a little lower
 * and rises into place as you reach the bottom, on a separate layer from the black box
 * around it, which keeps a clean edge while the content moves inside it.
 * The shared footer (CbFooter, also used by Concepts B and C) is passed in unchanged.
 * Reduced motion: no movement.
 */
export function CdFooterParallax({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  // 0 → 1 while the footer scrolls up from the bottom of the screen until its end is reached
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["18%", "0%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0.35, 1]);

  return (
    <div ref={ref} className="relative z-10 overflow-hidden bg-[#050505]">
      <motion.div style={reduce ? undefined : { y, opacity }}>{children}</motion.div>
    </div>
  );
}
