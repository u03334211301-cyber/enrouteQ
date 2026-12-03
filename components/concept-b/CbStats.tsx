"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { cbStats } from "@/content/concept-b";
import { useSceneProgress } from "./useSceneProgress";

type Slide = (typeof cbStats.slides)[number];

/* Each slide after the first wipes up from the bottom inside this part of the scroll. */
const windowFor = (i: number) => {
  const start = 0.2 + (i - 1) * 0.34;
  return [start, start + 0.2] as const;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Scene 2: full-screen photos wipe up one after another while the screen stays pinned,
 * each with one big figure. A small counter (01 / 03) shows where you are.
 * Reduced motion: the slides are stacked as plain full-screen blocks.
 */
export function CbStats() {
  const ref = useRef<HTMLElement>(null);
  const { p, reduce } = useSceneProgress(ref, 0);
  const n = cbStats.slides.length;
  const [index, setIndex] = useState(0);

  useMotionValueEvent(p, "change", (v) => {
    let next = 0;
    for (let i = 1; i < n; i++) {
      const [a, b] = windowFor(i);
      if (v >= (a + b) / 2) next = i;
    }
    setIndex(next);
  });

  if (reduce) {
    return (
      <section ref={ref} aria-label={cbStats.label} className="mt-[160px]">
        {cbStats.slides.map((s, i) => (
          <div key={s.label} className="relative h-svh overflow-hidden bg-[#050505]">
            <SlideContent slide={s} label={cbStats.label} counter={`${pad(i + 1)} / ${pad(n)}`} />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={ref} aria-label={cbStats.label} className="relative mt-[160px]" style={{ height: `${n * 100 + 40}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden bg-[#050505]">
        {cbStats.slides.map((s, i) => (
          <WipeSlide key={s.label} slide={s} i={i} p={p} />
        ))}

        {/* fixed chrome on top of the slides */}
        <p className="pointer-events-none absolute left-[15px] top-5 text-white md:left-5">{cbStats.label}</p>
        <p className="pointer-events-none absolute right-[15px] top-5 tabular-nums text-white md:right-5" aria-hidden>
          {pad(index + 1)} / {pad(n)}
        </p>
      </div>
    </section>
  );
}

function WipeSlide({ slide, i, p }: { slide: Slide; i: number; p: MotionValue<number> }) {
  // the first slide is already in place: a real (non-zero) range with constant output
  const [a, b] = i === 0 ? [0, 0.2] : windowFor(i);
  const clip = useTransform(p, [a, b], i === 0 ? ["inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"] : ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  const imgY = useTransform(p, [a, b + 0.15], i === 0 ? ["0%", "0%"] : ["12%", "0%"]);
  const textOpacity = useTransform(p, [b - 0.04, b + 0.04], i === 0 ? [1, 1] : [0, 1]);
  const textY = useTransform(p, [b - 0.04, b + 0.08], i === 0 ? [0, 0] : [30, 0]);

  return (
    <motion.div className="absolute inset-0 overflow-hidden" style={{ clipPath: clip }}>
      <motion.div className="absolute inset-[-6%_0]" style={{ y: imgY }}>
        <Image
          src={slide.image.src}
          alt={slide.image.alt}
          fill
          sizes="100vw"
          placeholder="blur"
          className="object-cover"
          style={{ objectPosition: slide.image.position }}
        />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/30" />
      <motion.div className="absolute inset-x-0 bottom-0" style={{ opacity: textOpacity, y: textY }}>
        <Figure slide={slide} />
      </motion.div>
    </motion.div>
  );
}

function Figure({ slide }: { slide: Slide }) {
  return (
    <div className="px-[15px] pb-[30px] text-white md:px-5 md:pb-10">
      <p className="cb-display text-[72px] leading-[0.95] md:text-[clamp(96px,11vw,160px)]">
        {slide.value}
        {slide.unit && <span className="ml-2 text-[0.4em]">{slide.unit}</span>}
      </p>
      <p className="mt-3">{slide.label}</p>
    </div>
  );
}

function SlideContent({ slide, label, counter }: { slide: Slide; label: string; counter: string }) {
  return (
    <>
      <Image
        src={slide.image.src}
        alt={slide.image.alt}
        fill
        sizes="100vw"
        placeholder="blur"
        className="object-cover"
        style={{ objectPosition: slide.image.position }}
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/30" />
      <p className="absolute left-[15px] top-5 text-white md:left-5">{label}</p>
      <p className="absolute right-[15px] top-5 tabular-nums text-white md:right-5" aria-hidden>
        {counter}
      </p>
      <div className="absolute inset-x-0 bottom-0">
        <Figure slide={slide} />
      </div>
    </>
  );
}
