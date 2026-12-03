"use client";

import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";

/**
 * Counts a number up from 0 the first time it scrolls into view.
 * Accepts the content strings as written, e.g. "1 200", "99.5", "38". Anything that
 * isn't a plain number (like the "[X]" placeholder) is shown as-is, without counting.
 * prefers-reduced-motion shows the final value immediately.
 */
export function CountUp({ value, duration = 1.6, className }: { value: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion() ?? false;

  const numeric = /^\s*[\d\s.,]+\s*$/.test(value);
  const target = numeric ? parseFloat(value.replace(/[\s,]/g, "")) : NaN;
  const decimals = numeric && value.includes(".") ? value.split(".")[1].trim().length : 0;
  const grouped = /\d[\s,]\d/.test(value);
  const sep = value.includes(",") ? "," : " "; // thin no-break space, as in "1 200"

  const format = (n: number) => {
    const fixed = n.toFixed(decimals);
    if (!grouped) return fixed;
    const [int, dec] = fixed.split(".");
    return int.replace(/\B(?=(\d{3})+(?!\d))/g, sep) + (dec ? `.${dec}` : "");
  };

  // The visible digits are written straight to the DOM each frame (no re-renders).
  const digits = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = digits.current;
    if (!numeric || !inView || reduce || !el) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / (duration * 1000));
      el.textContent = format(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // format is derived from value; re-run only when these change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numeric, inView, reduce, target, duration]);

  return (
    <span ref={ref} className={className}>
      {/* screen readers always get the real value, not the animation frames */}
      <span className="sr-only">{value}</span>
      <span ref={digits} aria-hidden>
        {numeric ? (reduce ? format(target) : format(0)) : value}
      </span>
    </span>
  );
}
