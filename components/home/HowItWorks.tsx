"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { howItWorks } from "@/content/home";
import { photos } from "@/content/photos";
import { Reveal } from "@/components/ui/Reveal";
import { Highlight } from "@/components/hero/Highlight";
import { ArtPanel, StepArt } from "./CardArt";

const STEPS = howItWorks.steps;
const N = STEPS.length;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 10 · How it works: Simulate → Design → Build → Operate as a pinned chapter. The screen
 * holds while you scroll; each step's photo wipes up over the last one and the step list
 * fills as you go. Clicking a step scrolls to it. Reduced motion gets a plain list.
 */
export function HowItWorks() {
  const reduce = useReducedMotion() ?? false;
  return reduce ? <HowStatic /> : <HowPinned />;
}

function Intro({ compact = false }: { compact?: boolean }) {
  const { eyebrow, title, highlight, body } = howItWorks;
  return (
    <>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
      <h2
        id="how-title"
        className={`mt-3 font-display font-light leading-[1.05] tracking-[-0.03em] text-ink ${
          compact ? "text-[26px] md:text-[34px] lg:text-[44px]" : "text-[36px] md:text-[48px]"
        }`}
      >
        <Highlight text={title} highlight={highlight} />
      </h2>
      <p className={`mt-4 max-w-md text-[16px] leading-relaxed text-body ${compact ? "hidden lg:block" : ""}`}>{body}</p>
    </>
  );
}

function HowPinned() {
  const { cta } = howItWorks;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);

  useMotionValueEvent(p, "change", (v) => {
    const a = Math.min(N - 1, Math.max(0, Math.floor(v * N)));
    setActive((cur) => (cur === a ? cur : a));
  });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / N) * run, behavior: "smooth" });
  };

  const s = STEPS[active];

  return (
    <section ref={ref} aria-labelledby="how-title" className="relative h-[420svh] bg-page-2">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-5 pb-5 pt-24 md:px-10 md:pb-8 md:pt-28 lg:px-16">
        <div className="mx-auto grid h-full w-full max-w-6xl min-h-0 grid-rows-[auto_1fr] gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:grid-rows-1 lg:gap-16">
          {/* left: intro, step list, active step */}
          <div className="flex min-h-0 flex-col">
            <Intro compact />

            <ol className="mt-5 grid grid-cols-4 gap-2 lg:mt-8 lg:flex lg:flex-col lg:gap-1">
              {STEPS.map((step, i) => (
                <li key={step.name}>
                  <StepButton i={i} name={step.name} tag={step.tag} on={i === active} done={i < active} p={p} onClick={() => goTo(i)} />
                </li>
              ))}
            </ol>

            <div className="relative mt-4 hidden min-h-[150px] lg:block">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={s.name}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="pl-[60px]"
                >
                  <p className="text-[17px] text-ink-2">{s.lead}</p>
                  <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-body">{s.body}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <a href={cta.href} className="btn-primary group mt-auto hidden self-start lg:inline-flex">
              {cta.label}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                <Arrow />
              </span>
            </a>
          </div>

          {/* right: photos that wipe in step by step */}
          <div className="relative min-h-0 overflow-hidden rounded-[24px] bg-[#14110D] md:rounded-[32px]">
            {STEPS.map((step, i) => (
              <StepPhoto key={step.name} i={i} photoId={step.photo} p={p} />
            ))}
            <div aria-hidden className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5 md:p-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={s.name}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-0"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
                    {String(active + 1).padStart(2, "0")} · {s.tag}
                  </p>
                  <p className="mt-2 font-display text-[clamp(40px,6vw,88px)] font-light leading-[0.9] tracking-[-0.04em] text-white">
                    {s.name}
                  </p>
                  {/* phones: the step text lives on the photo */}
                  <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-white/80 lg:hidden">{s.lead} {s.body}</p>
                </motion.div>
              </AnimatePresence>
              <div className="hidden shrink-0 rounded-2xl bg-white/90 p-2 shadow-lg backdrop-blur md:block">
                <ArtPanel className="h-[78px] w-[138px] px-2 py-2">
                  <StepArt key={active} index={active} />
                </ArtPanel>
              </div>
            </div>

            <a
              href={photos[s.photo].url}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute right-4 top-3 z-10 text-[10.5px] text-white/50 hover:text-white/80 md:right-6 md:top-5"
            >
              Photo: {photos[s.photo].author} / Unsplash
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepButton({
  i,
  name,
  tag,
  on,
  done,
  p,
  onClick,
}: {
  i: number;
  name: string;
  tag: string;
  on: boolean;
  done: boolean;
  p: MotionValue<number>;
  onClick: () => void;
}) {
  const fill = useTransform(p, (v) => clamp01(v * N - i));
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={on ? "step" : undefined}
      className={`group relative w-full overflow-hidden rounded-2xl px-1 text-left transition-colors duration-300 lg:flex lg:items-center lg:gap-4 lg:px-3 lg:py-2.5 ${
        on ? "lg:bg-ink/[0.04]" : "hover:lg:bg-ink/[0.03]"
      }`}
    >
      <span
        className={`hidden h-11 w-11 shrink-0 place-items-center rounded-full text-[14px] font-semibold tabular-nums transition-all duration-500 lg:grid ${
          on || done ? "bg-amber-deep text-[#1a1206]" : "bg-page-2 text-meta ring-1 ring-ink/15"
        } ${on ? "shadow-[0_0_0_6px_rgba(245,158,43,0.15)]" : ""}`}
      >
        {String(i + 1).padStart(2, "0")}
      </span>
      <span className="block min-w-0 flex-1">
        <span className={`block text-[13px] font-medium transition-colors lg:text-[20px] lg:tracking-[-0.01em] ${on ? "text-ink" : "text-meta"}`}>
          <span className="sr-only">Step {i + 1}: </span>
          {name}
        </span>
        <span className="hidden text-[12.5px] text-meta lg:block">{tag}</span>
        {/* progress through this step */}
        <span aria-hidden className="mt-2 block h-[3px] overflow-hidden rounded-full bg-ink/10 lg:mt-2">
          <motion.span style={{ scaleX: fill }} className="block h-full origin-left rounded-full bg-amber-deep" />
        </span>
      </span>
    </button>
  );
}

function StepPhoto({ i, photoId, p }: { i: number; photoId: (typeof STEPS)[number]["photo"]; p: MotionValue<number> }) {
  const photo = photos[photoId];
  // wipe up across the boundary into this step; the first photo is always there
  const t = useTransform(p, (v) => (i === 0 ? 1 : clamp01((v * N - i + 0.2) / 0.4)));
  const clip = useTransform(t, (x) => `inset(${(1 - x) * 100}% 0% 0% 0%)`);
  const scale = useTransform(p, [Math.max(0, (i - 0.2) / N), Math.min(1, (i + 1) / N)], [1.2, 1.02]);
  return (
    <motion.div style={{ clipPath: clip, zIndex: i }} className="absolute inset-0">
      <motion.div style={{ scale }} className="absolute inset-0">
        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1024px) 100vw, 640px" placeholder="blur" className="object-cover object-[center_75%]" />
      </motion.div>
    </motion.div>
  );
}

function HowStatic() {
  const { cta } = howItWorks;
  return (
    <section aria-labelledby="how-title" className="bg-page-2 px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Intro />
          <a href={cta.href} className="btn-primary group mt-8">
            {cta.label}
            <Arrow />
          </a>
        </Reveal>
        <ol className="mt-12 grid gap-5 md:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s.name} className="section-card overflow-hidden rounded-[24px]">
              <div className="relative aspect-[16/9]">
                <Image src={photos[s.photo].src} alt={photos[s.photo].alt} fill sizes="(max-width: 768px) 100vw, 560px" className="object-cover" />
              </div>
              <div className="p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">
                  {String(i + 1).padStart(2, "0")} · {s.tag}
                </p>
                <h3 className="mt-2 text-[24px] font-medium tracking-[-0.02em] text-ink">{s.name}</h3>
                <p className="mt-2 text-[16px] text-ink-2">{s.lead}</p>
                <p className="mt-2 text-[14.5px] leading-relaxed text-body">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
