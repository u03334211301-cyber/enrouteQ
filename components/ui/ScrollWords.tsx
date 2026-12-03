"use client";

import { Fragment, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

/**
 * A line whose words light up one by one as you scroll through it (scrubbed, not
 * one-shot). `accent` is appended in amber. Reduced motion shows it fully lit.
 */
export function ScrollWords({ text, accent, className }: { text: string; accent?: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "end 50%"] });
  const words = [
    ...text.split(" ").map((w) => ({ w, accent: false })),
    ...(accent ? accent.split(" ").map((w) => ({ w, accent: true })) : []),
  ];

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">
        {text} {accent}
      </span>
      <span aria-hidden>
        {words.map((x, i) => (
          <Fragment key={i}>
            <Word i={i} n={words.length} p={scrollYProgress} reduce={reduce} accent={x.accent}>
              {x.w}
            </Word>{" "}
          </Fragment>
        ))}
      </span>
    </p>
  );
}

function Word({
  children,
  i,
  n,
  p,
  reduce,
  accent,
}: {
  children: string;
  i: number;
  n: number;
  p: MotionValue<number>;
  reduce: boolean;
  accent: boolean;
}) {
  const opacity = useTransform(p, [i / n, (i + 1) / n], [reduce ? 1 : 0.14, 1]);
  const y = useTransform(p, [i / n, (i + 1) / n], [reduce ? 0 : 10, 0]);
  return (
    <motion.span style={{ opacity, y }} className={`inline-block ${accent ? "text-amber-ink" : ""}`}>
      {children}
    </motion.span>
  );
}
