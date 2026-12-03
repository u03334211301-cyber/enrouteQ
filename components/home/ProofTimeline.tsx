"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { proofTimeline } from "@/content/home";
import { Reveal } from "@/components/ui/Reveal";
import { Highlight } from "@/components/hero/Highlight";

/**
 * 11 · Proof timeline: 2015 · 2023 · 2026. The line draws left → right (top → bottom on
 * phones) as you scroll; each year lights up and its card appears when the line reaches it.
 */
export function ProofTimeline() {
  const reduce = useReducedMotion() ?? false;
  const { eyebrow, title, highlight, events } = proofTimeline;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 55%"] });
  const draw = useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.4 });
  const n = events.length;
  const [reached, setReached] = useState(reduce ? n : 0);
  // phones: the vertical line ends at the last node (measured; cards vary in height)
  const [vBottom, setVBottom] = useState(40);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const last = box.querySelector<HTMLElement>("ol > li:last-child > span");
      if (!last) return;
      const b = box.getBoundingClientRect();
      const l = last.getBoundingClientRect();
      setVBottom(Math.max(0, b.bottom - (l.top + l.height / 2)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // node i sits at i / (n - 1) along the line
  useMotionValueEvent(draw, "change", (p) => {
    if (reduce) return;
    const count = events.filter((_, i) => p >= (i / (n - 1)) * 0.98 - 0.001 && p > 0.02).length;
    setReached((r) => (r === count ? r : count));
  });

  return (
    <section aria-labelledby="proof-title" className="bg-page px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
          <h2 id="proof-title" className="mt-4 max-w-3xl font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-[52px]">
            <Highlight text={title} highlight={highlight} />
          </h2>
        </Reveal>

        <div ref={ref} className="relative mt-14 md:mt-20">
          {/* ---------- desktop: horizontal line ---------- */}
          <div aria-hidden className="absolute left-[calc(100%/6)] right-[calc(100%/6)] top-[27px] hidden h-[2px] md:block">
            <span className="absolute inset-0 rounded-full bg-ink/10" />
            <motion.span
              className="absolute inset-0 origin-left rounded-full bg-amber-deep shadow-[0_0_12px_rgba(245,158,43,0.6)]"
              style={{ scaleX: reduce ? 1 : draw }}
            />
          </div>
          {/* ---------- phones: vertical line ---------- */}
          <div aria-hidden className="absolute left-[27px] top-[27px] w-[2px] md:hidden" style={{ bottom: vBottom }}>
            <span className="absolute inset-0 rounded-full bg-ink/10" />
            <motion.span className="absolute inset-0 origin-top rounded-full bg-amber-deep" style={{ scaleY: reduce ? 1 : draw }} />
          </div>

          <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
            {events.map((e, i) => {
              const on = i < reached;
              const current = "current" in e && e.current;
              return (
                <li key={e.year} className="relative flex gap-5 md:flex-col md:items-center md:gap-0 md:text-center">
                  {/* node */}
                  <span
                    aria-hidden
                    className={`relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full transition-all duration-500 ${
                      on ? "bg-amber-deep shadow-[0_0_0_8px_rgba(245,158,43,0.14)]" : "bg-page ring-1 ring-ink/15"
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full transition-colors duration-500 ${on ? "bg-[#1a1206]" : "bg-ink/25"}`} />
                    {current && on && !reduce && <span className="live-ping absolute inset-0 rounded-full bg-amber-deep/40" />}
                  </span>

                  {/* card */}
                  <motion.article
                    initial={false}
                    animate={{ opacity: on ? 1 : 0.25, y: on || reduce ? 0 : 14 }}
                    transition={{ duration: reduce ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="section-card flex-1 rounded-[24px] p-6 md:mt-8 md:w-full md:p-7"
                  >
                    <p className="font-display text-[44px] font-light leading-none tracking-[-0.04em] text-amber-ink tabular-nums md:text-[56px]">
                      {e.year}
                    </p>
                    <h3 className="mt-4 text-[19px] font-medium tracking-[-0.01em] text-ink">{e.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-body">{e.text}</p>
                    {current && (
                      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-signal/10 px-2.5 py-1 text-[12px] text-ink-2 ring-1 ring-signal/30">
                        <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
                        Today
                      </span>
                    )}
                  </motion.article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
