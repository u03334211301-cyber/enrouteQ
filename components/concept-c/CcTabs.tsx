"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { CcScene } from "@/content/concept-c";
import { EASE, H2, StepHead, Words, group, item, pad, start, words } from "./kit";

type Tabs = Extract<CcScene, { kind: "tabs" }>;
const CYCLE = 5; // seconds per tab while nobody has clicked

/**
 * Tabs (Depots): text and a row of vehicle types on the left, a large picture on the
 * right. Picking a tab wipes its picture in over the last one. Until the reader picks
 * one, the tabs move on by themselves, with a line under the current tab showing the
 * time left. Reduced motion: no auto-advance, pictures swap without the wipe.
 * Not pinned: a short break in rhythm between the pinned steps.
 */
export function CcTabs({ scene, n }: { scene: Tabs; n: number }) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const shown = useInView(ref, { amount: 0.25, once: true });
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false); // the reader took over
  const auto = !reduce && !held && inView;
  const uid = useId();

  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % scene.tabs.length), CYCLE * 1000);
    return () => window.clearTimeout(t);
  }, [auto, index, scene.tabs.length]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const tab = scene.tabs[index];

  const pick = (i: number) => {
    setHeld(true);
    setIndex(i);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const len = scene.tabs.length;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: len - 1, ArrowUp: len - 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step) % len;
    pick(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  };

  return (
    <section
      ref={ref}
      id={scene.id}
      data-step={n}
      aria-labelledby={`cc-${scene.id}`}
      className="relative border-t border-[#050505]/12 bg-white md:h-svh md:min-h-[640px]"
    >
      <div className="grid md:h-full md:grid-cols-[minmax(320px,25%)_1fr]">
        <motion.div
          initial={start(reduce)}
          animate={shown ? "show" : "hidden"}
          variants={group}
          className="order-2 flex flex-col justify-between gap-10 px-[15px] pb-[60px] pt-4 md:order-1 md:px-5 md:pb-10 md:pt-5"
        >
          <StepHead n={n} label={scene.label} lead={scene.lead} />
          <div>
            <motion.h2 id={`cc-${scene.id}`} variants={words} className={H2}>
              <Words text={scene.title} />
            </motion.h2>
            <motion.p variants={item} className="cb-muted mt-3 md:mt-5">
              {scene.body}
            </motion.p>

            <motion.div variants={item} role="tablist" aria-label="Vehicle types" className="mt-8 md:mt-10" onKeyDown={onKey}>
              {scene.tabs.map((t, i) => {
                const on = i === index;
                return (
                  <button
                    key={t.label}
                    id={`${uid}-tab-${i}`}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls={`${uid}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => pick(i)}
                    onMouseEnter={() => !reduce && pick(i)}
                    className="group relative flex w-full items-baseline gap-4 border-t border-[#050505]/12 py-3 text-left md:py-4"
                  >
                    <span className={`tabular-nums transition-opacity duration-300 ${on ? "opacity-100" : "opacity-40"}`}>{pad(i + 1)}</span>
                    <span
                      className={`cb-display text-[24px] leading-[1.05] transition-all duration-500 md:text-[28px] ${on ? "translate-x-0 opacity-100" : "opacity-40 group-hover:translate-x-1 group-hover:opacity-70"}`}
                    >
                      {t.label}
                    </span>
                    {/* the line on top fills while the tab waits to move on */}
                    {on && (
                      <motion.span
                        key={`${index}-${auto}`}
                        aria-hidden
                        className="absolute -top-px left-0 h-px w-full origin-left bg-[#050505]"
                        initial={{ scaleX: auto ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={auto ? { duration: CYCLE, ease: "linear" } : { duration: 0.4, ease: EASE }}
                      />
                    )}
                  </button>
                );
              })}
            </motion.div>
          </div>
        </motion.div>

        <div
          id={`${uid}-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${index}`}
          className="relative order-1 h-[58svh] overflow-hidden bg-[#050505] md:order-2 md:h-auto"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={tab.label}
              className="absolute inset-0"
              initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 0% 100%)" }}
              animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
              exit={{ opacity: 1 }}
              transition={{ duration: reduce ? 0.2 : 1, ease: EASE }}
            >
              <motion.div className="absolute -inset-y-[6%] inset-x-0" style={{ y: reduce ? 0 : imgY }}>
                <motion.div
                  className="absolute inset-0"
                  initial={reduce ? false : { scale: 1.12 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.6, ease: EASE }}
                >
                  <Image
                    src={tab.image.src}
                    alt={tab.image.alt}
                    fill
                    sizes="(min-width: 768px) 75vw, 100vw"
                    placeholder="blur"
                    className="object-cover"
                    style={{ objectPosition: tab.image.position }}
                  />
                </motion.div>
              </motion.div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={tab.label}
              className="absolute bottom-0 left-0 max-w-[460px] px-[15px] pb-5 text-white md:px-5 md:pb-10"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <span className="tabular-nums">
                {pad(index + 1)} / {pad(scene.tabs.length)}
              </span>
              <br />
              {tab.body}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
