"use client";

import { useEffect, useRef } from "react";
import { navCta } from "@/content/navigation";

/**
 * eqoo, the AI assistant, sits in the middle of the menu.
 * A dark pill with a slow amber light; the two o's are eyes that look at the work
 * (they follow the pointer, and drift and blink when it's still).
 */
export function EqooBadge() {
  const root = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let lastMove = performance.now();

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width * 0.68; // between the two eyes
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 220);
      tx = (dx / d) * reach;
      ty = (dy / d) * reach;
      lastMove = performance.now();
    };

    const tick = (t: number) => {
      // idle: slow look-around toward "the work" below
      if (t - lastMove > 2500) {
        tx = Math.sin(t / 1900) * 0.6;
        ty = 0.35 + Math.sin(t / 2600) * 0.3;
      }
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      el.style.setProperty("--ex", x.toFixed(3));
      el.style.setProperty("--ey", y.toFixed(3));
      raf = requestAnimationFrame(tick);
    };

    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(tick);
    } else {
      el.style.setProperty("--ey", "0.35");
    }
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <a
      ref={root}
      href={navCta.eqoo.href}
      title={navCta.eqoo.title}
      aria-label={navCta.eqoo.title}
      className="eqoo group relative isolate inline-flex h-9 items-center gap-[1px] rounded-full bg-[#101820] px-3.5 font-logo text-[19px] font-semibold leading-none text-white md:h-11 md:gap-[2px] md:px-5 md:text-[23px]"
    >
      <span aria-hidden className="eqoo-glow pointer-events-none absolute -inset-[3px] -z-10 rounded-full" />
      <span aria-hidden className="eqoo-sweep pointer-events-none absolute inset-0 overflow-hidden rounded-full" />
      <span aria-hidden className="relative -translate-y-[1px] tracking-[-0.02em]">eq</span>
      <span aria-hidden className="relative flex items-center gap-[2px]">
        <span className="eqoo-eye" />
        <span className="eqoo-eye" />
      </span>
    </a>
  );
}
