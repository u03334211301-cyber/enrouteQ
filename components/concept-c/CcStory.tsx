"use client";

import Image from "next/image";
import { useRef, useState, type RefObject } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { ccCta, ccHero, ccLive, ccNav, ccScenes, ccTicker, type CcScene } from "@/content/concept-c";
import type { CbImage } from "@/content/concept-b";
import { CbNav } from "@/components/concept-b/CbNav";
import { CbConstellation } from "@/components/concept-b/CbConstellation";
import { SceneMedia } from "./CcMedia";
import { CcGallery, CcGrow, CcSplit, CcWipes } from "./CcPinned";
import { CcTabs } from "./CcTabs";
import { ActiveStep, EASE, END, LIVE, TOTAL, ZOOM, Words, frame, group, item, pad, start, words } from "./kit";

const STEPS = [
  ...ccScenes.map((s) => ({ id: s.id, label: s.label })),
  { id: ccLive.id, label: ccLive.label },
  { id: ccCta.id, label: ccCta.label },
];

/**
 * Concept C: the page follows energy through a site, one step per section, and each step
 * is presented its own way (see content/concept-c.ts): a pinned split, a picture that
 * grows to full screen, a sideways gallery, a split with a charging meter, clickable
 * tabs, and full-screen figure wipes. Then a gallery of our live sites, the photo
 * constellation from Concept B, and the call to action.
 * What ties it together: every step opens with the phrase that leads in from the one
 * before, a moving band names all steps up front, and a rail on the right (desktop) shows
 * where you are.
 * Reduced motion: nothing pins, moves with the scroll, wipes or plays; text is simply there.
 */
export function CcStory() {
  const reduce = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  const [active, setActive] = useState(0);

  // the current step: the last section whose top has passed the middle of the screen
  useMotionValueEvent(scrollY, "change", () => {
    const mid = window.innerHeight / 2;
    let next = 0;
    rootRef.current?.querySelectorAll<HTMLElement>("[data-step]").forEach((el) => {
      if (el.getBoundingClientRect().top <= mid) next = Math.max(next, Number(el.dataset.step));
    });
    const cta = ctaRef.current?.getBoundingClientRect();
    if (cta && cta.bottom < mid) next = END + 1; // into the footer: the rail steps aside
    setActive(next);
  });

  return (
    <ActiveStep.Provider value={active}>
      <Rail active={active} />
      <div ref={rootRef}>
        <Opening reduce={reduce} />
        <Ticker reduce={reduce} />
        {ccScenes.map((s, i) => (
          <Step key={s.id} scene={s} n={i + 1} />
        ))}
        <Live reduce={reduce} reached={reduce || active >= LIVE} />
        <CbConstellation />
        <Cta sectionRef={ctaRef} reduce={reduce} />
      </div>
    </ActiveStep.Provider>
  );
}

function Step({ scene, n }: { scene: CcScene; n: number }) {
  switch (scene.kind) {
    case "split":
    case "charge":
      return <CcSplit scene={scene} n={n} />;
    case "grow":
      return <CcGrow scene={scene} n={n} />;
    case "gallery":
      return <CcGallery scene={scene} n={n} />;
    case "tabs":
      return <CcTabs scene={scene} n={n} />;
    case "wipes":
      return <CcWipes scene={scene} n={n} />;
  }
}

/** Desktop: every step on a hairline down the right edge; the current one is named. */
function Rail({ active }: { active: number }) {
  const shown = active >= 1 && active <= END;
  return (
    <nav
      aria-label="Steps"
      className={`fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 text-white mix-blend-difference transition-opacity duration-500 md:block ${shown ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <span aria-hidden className="absolute inset-y-3 right-0 w-px bg-white/30" />
      <ol>
        {STEPS.map((s, i) => {
          const on = active === i + 1;
          return (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={on ? "step" : undefined} className="group flex h-7 items-center justify-end gap-3">
                <span className={`transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`}>{s.label}</span>
                <span className={`tabular-nums transition-opacity duration-300 ${on ? "opacity-100" : "opacity-40"}`}>{pad(i + 1)}</span>
                <span aria-hidden className={`h-px bg-white transition-all duration-300 ${on ? "w-8" : "w-3 opacity-40"}`} />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Headline and intro on white over a large picture that opens on load. Scrolling away,
 * the headline drifts up and fades while the picture keeps zooming in. */
function Opening({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fixed = useMotionValue(1);
  const drift = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const textY = useTransform(scrollYProgress, [0, 0.6], [0, -80]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  return (
    <section ref={ref} aria-label="Introduction" className="relative grid h-svh grid-rows-[auto_1fr] overflow-hidden bg-white">
      <div className="relative pt-[52px] md:pt-[59px]">
        <CbNav tone="dark" items={ccNav.items} home="/concept-c" />
        <motion.div
          initial={start(reduce)}
          animate="show"
          variants={group}
          style={reduce ? undefined : { y: textY, opacity: textOpacity }}
          className="px-[15px] pb-5 pt-5 md:grid md:grid-cols-12 md:items-end md:gap-5 md:px-5 md:pb-[30px] md:pt-10"
        >
          <div className="md:col-span-8">
            <motion.p variants={item}>
              {ccHero.live}
              <span aria-hidden className="ml-1.5 inline-block h-1.5 w-1.5 translate-y-[-2px] rounded-full bg-signal" />
            </motion.p>
            <motion.h1 variants={words} className="cb-display mt-3 text-[40px] leading-[0.95] md:text-[clamp(48px,5.4vw,88px)]">
              <Words text={ccHero.title} />
            </motion.h1>
          </div>
          <motion.div variants={item} className="mt-5 md:col-span-4 md:mt-0">
            <p className="cb-muted">{ccHero.intro}</p>
            <a href={ccHero.cta.href} className="cb-link mt-4 inline-block">
              {ccHero.cta.label} →
            </a>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        className="relative overflow-hidden bg-[#050505]"
        initial={reduce ? false : { clipPath: "inset(14% 12% 0% 12%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
      >
        <SceneMedia media={ccHero.media} scale={reduce ? fixed : drift} preload />
      </motion.div>
    </section>
  );
}

/** Two bands of step names that slide in opposite directions as you scroll past. */
function Ticker({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const left = useTransform(scrollYProgress, [0, 1], ["0%", "-35%"]);
  const right = useTransform(scrollYProgress, [0, 1], ["-35%", "0%"]);
  const line = [...ccTicker, ...ccTicker].map((l, i) => `${pad((i % ccTicker.length) + 1)} ${l}`).join("  →  ");

  if (reduce) {
    return (
      <section aria-label="The steps" className="border-t border-[#050505]/12 bg-white px-[15px] py-10 md:px-5">
        <p className="cb-display text-[32px] leading-[1.1] md:text-[56px]">{ccTicker.join(" → ")}</p>
      </section>
    );
  }

  return (
    <section ref={ref} aria-label="The steps" className="overflow-hidden border-t border-[#050505]/12 bg-white py-8 md:py-14">
      <p className="sr-only">{ccTicker.join(", ")}</p>
      <div aria-hidden className="cb-display whitespace-nowrap text-[56px] leading-[1] md:text-[clamp(80px,9vw,152px)]">
        <motion.div style={{ x: left }}>{line}</motion.div>
        <motion.div style={{ x: right }} className="cb-muted mt-1 md:mt-2">
          {line}
        </motion.div>
      </div>
    </section>
  );
}

/** A photo that wipes up into view and settles from a slight zoom. The in-view check sits on
 * a plain wrapper: a fully clipped box never counts as visible. */
const wipe: Variants = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.2, ease: EASE } },
};
const settle: Variants = { hidden: { scale: 1.15 }, show: { scale: 1, transition: { duration: 1.6, ease: EASE } } };

function Wipe({ image, sizes, className, reduce, delay = 0 }: { image: CbImage; sizes: string; className: string; reduce: boolean; delay?: number }) {
  return (
    <motion.div className={className} initial={start(reduce)} whileInView="show" viewport={{ once: true, amount: 0.2 }} transition={{ delayChildren: delay }}>
      <motion.div variants={wipe} className="relative h-full w-full overflow-hidden bg-[#050505]/5">
        <motion.div variants={settle} className="absolute inset-0">
          <Image src={image.src} alt={image.alt} fill sizes={sizes} placeholder="blur" className="object-cover" style={{ objectPosition: image.position }} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Our live sites: heading on white, then two very large photos that wipe in; the small one
 * rises faster than the page as you scroll. */
function Live({ reduce, reached }: { reduce: boolean; reached: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [a, b] = ccLive.images;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 1], [120, -120]);
  return (
    <section ref={ref} id={ccLive.id} data-step={LIVE} aria-labelledby="cc-live" className="relative bg-white px-[15px] pb-[60px] pt-[100px] md:pl-5 md:pr-[140px] md:pt-[140px]">
      <motion.div initial={start(reduce)} animate={reached ? "show" : "hidden"} variants={group}>
        <motion.p variants={item} className="tabular-nums">
          {pad(LIVE)} / {pad(TOTAL)} · {ccLive.label}
        </motion.p>
        <motion.p variants={item} className="cb-muted mt-1">
          ↳ {ccLive.lead}
        </motion.p>
        <div className="mt-10 md:mt-[60px] md:grid md:grid-cols-12 md:gap-5">
          <motion.h2
            id="cc-live"
            variants={words}
            className="cb-display text-[40px] leading-[0.98] md:col-span-7 md:text-[clamp(56px,6.4vw,104px)] md:leading-[0.95]"
          >
            <Words text={ccLive.title} />
          </motion.h2>
          <motion.div variants={item} className="mt-5 md:col-span-3 md:col-start-9 md:mt-0 md:self-end">
            <p className="cb-muted">{ccLive.body}</p>
            <a href={ccLive.link.href} className="cb-link mt-5 inline-block">
              {ccLive.link.label} →
            </a>
          </motion.div>
        </div>
      </motion.div>
      <div className="mt-10 md:mt-[60px] md:grid md:grid-cols-12 md:items-end md:gap-5">
        <Wipe image={a} reduce={reduce} sizes="(min-width: 768px) 66vw, 100vw" className="-mx-[15px] aspect-[4/5] md:col-span-8 md:mx-0 md:aspect-auto md:h-[88svh]" />
        <motion.figure className="ml-auto mt-[15px] w-[70%] md:col-span-4 md:mt-0 md:w-auto" style={reduce ? undefined : { y: lift }}>
          <Wipe image={b} reduce={reduce} delay={0.2} sizes="(min-width: 768px) 33vw, 70vw" className="aspect-square md:aspect-auto md:h-[56svh]" />
          <figcaption className="cb-muted mt-5">{ccLive.caption}</figcaption>
        </motion.figure>
      </div>
    </section>
  );
}

/** The end: text panel and a large picture that opens as it scrolls in. */
function Cta({ sectionRef, reduce }: { sectionRef: RefObject<HTMLElement | null>; reduce: boolean }) {
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const zoom = useTransform(scrollYProgress, [0, 1], [1 + ZOOM, 1]);
  const clip = useTransform(scrollYProgress, frame);
  const fixed = useMotionValue(1);
  const open = useMotionValue("inset(0% 0% 0% 0%)");
  return (
    <section ref={sectionRef} id={ccCta.id} data-step={END} aria-labelledby="cc-talk" className="relative h-svh overflow-hidden border-t border-[#050505]/12 bg-white">
      <div className="grid h-full grid-rows-[58svh_1fr] md:grid-cols-[minmax(320px,25%)_1fr] md:grid-rows-1">
        <motion.div
          initial={start(reduce)}
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
          variants={group}
          className="order-2 flex min-h-0 flex-col justify-between px-[15px] pb-5 pt-4 md:order-1 md:px-5 md:pb-10 md:pt-5"
        >
          <div>
            <motion.p variants={item} className="tabular-nums">
              {pad(END)} / {pad(TOTAL)} · {ccCta.label}
            </motion.p>
            <motion.p variants={item} className="cb-muted mt-1">
              ↳ {ccCta.lead}
            </motion.p>
          </div>
          <div>
            <motion.h2 id="cc-talk" variants={words} className="cb-display text-[30px] leading-[1] md:text-[clamp(36px,3.2vw,52px)]">
              <Words text={ccCta.title} />
            </motion.h2>
            <motion.p variants={item} className="cb-muted mt-3 md:mt-5">
              {ccCta.sub}
            </motion.p>
            <motion.a variants={item} href={ccCta.link.href} className="mt-5 inline-block bg-[#050505] px-5 py-3 text-white transition-opacity hover:opacity-80 md:mt-8">
              {ccCta.link.label} →
            </motion.a>
          </div>
        </motion.div>
        <motion.div className="relative order-1 overflow-hidden bg-[#050505] md:order-2" style={{ clipPath: reduce ? open : clip }}>
          <SceneMedia media={ccCta.media} scale={reduce ? fixed : zoom} />
        </motion.div>
      </div>
    </section>
  );
}
