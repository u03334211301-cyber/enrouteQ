"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { cdCta, cdHero, cdLive, cdScenes, type CdScene } from "@/content/concept-d";
import type { CbImage } from "@/content/concept-b";
import { CbConstellation } from "@/components/concept-b/CbConstellation";
import { SceneMedia } from "./CdMedia";
import { CdGallery, CdGrow, CdSplit, CdWipes } from "./CdPinned";
import { CdTabs } from "./CdTabs";
import { CdHeader } from "./CdHeader";
import { CdNight } from "./CdNight";
import { ActiveStep, EASE, END, LIVE, TOTAL, Words, group, item, pad, start, words } from "./kit";

const STEPS = [
  ...cdScenes.map((s) => ({ id: s.id, label: s.label })),
  { id: cdLive.id, label: cdLive.label },
  { id: cdCta.id, label: cdCta.label },
];

/**
 * Concept D: the page follows energy through a site, one step per section, and each step
 * is presented its own way (see content/concept-d.ts): a pinned split, a picture that
 * grows to full screen, a sideways gallery, a split with a charging meter, clickable
 * tabs, and full-screen figure wipes. Then a gallery of our live sites, the photo
 * constellation from Concept B, and the call to action.
 * What ties it together: every step opens with the phrase that leads in from the one
 * before, a moving band names all steps up front, and a rail on the right (desktop) shows
 * where you are.
 * Reduced motion: nothing pins, moves with the scroll, wipes or plays; text is simply there.
 */
export function CdStory() {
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
      <CdHeader />
      <Rail active={active} />
      <div ref={rootRef}>
        <Opening reduce={reduce} />
        {cdScenes.map((s, i) => (
          <Step key={s.id} scene={s} n={i + 1} />
        ))}
        <Live reduce={reduce} reached={reduce || active >= LIVE} />
        <CbConstellation />
        <Cta sectionRef={ctaRef} reduce={reduce} />
      </div>
    </ActiveStep.Provider>
  );
}

function Step({ scene, n }: { scene: CdScene; n: number }) {
  switch (scene.kind) {
    case "split":
    case "charge":
      return <CdSplit scene={scene} n={n} />;
    case "grow":
      return <CdGrow scene={scene} n={n} />;
    case "night":
      return <CdNight scene={scene} n={n} />;
    case "gallery":
      return <CdGallery scene={scene} n={n} />;
    case "tabs":
      return <CdTabs scene={scene} n={n} />;
    case "wipes":
      return <CdWipes scene={scene} n={n} />;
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

/** Full-screen video, edge to edge under the white header, with the headline, intro and
 * "Talk to us" in white over a soft dark overlay. The video opens from a frame on load and
 * keeps zooming in as you scroll away, while the text drifts up and fades.
 * Reduced motion and Save-Data: the poster frame instead of the video, nothing moves. */
function Opening({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fixed = useMotionValue(1);
  const drift = useTransform(scrollYProgress, [0, 1], [1.04, 1.2]);
  const textY = useTransform(scrollYProgress, [0, 0.6], [0, -80]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  return (
    <section ref={ref} aria-label="Introduction" className="relative h-svh min-h-[560px] overflow-hidden bg-[#050505] text-white">
      <motion.div
        className="absolute inset-0"
        initial={reduce ? false : { clipPath: "inset(10% 8% 10% 8%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={{ duration: 1.6, ease: EASE, delay: 0.1 }}
      >
        <SceneMedia media={cdHero.media} scale={reduce ? fixed : drift} preload />
        {/* soft overlay: light at the top, darker where the text sits */}
        <div aria-hidden className="absolute inset-0 bg-[#050505]/25" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#050505]/85 via-[#050505]/50 to-transparent md:from-[#050505]/80 md:via-[#050505]/20" />
      </motion.div>

      <motion.div
        initial={start(reduce)}
        animate="show"
        variants={group}
        style={reduce ? undefined : { y: textY, opacity: textOpacity }}
        className="absolute inset-x-0 bottom-0 px-[15px] pb-8 md:grid md:grid-cols-12 md:items-end md:gap-5 md:px-5 md:pb-10 md:pr-5"
      >
        <div className="md:col-span-8">
          <motion.p variants={item}>
            {cdHero.live}
            <span aria-hidden className="ml-1.5 inline-block h-1.5 w-1.5 translate-y-[-2px] rounded-full bg-signal" />
          </motion.p>
          <motion.h1 variants={words} className="cb-display mt-3 text-balance text-[36px] leading-[1] md:text-[clamp(44px,4.6vw,80px)] md:leading-[0.95]">
            <Words text={cdHero.title} />
          </motion.h1>
        </div>
        <motion.div variants={item} className="mt-5 md:col-span-4 md:mt-0">
          <p className="text-white/80">{cdHero.intro}</p>
          <a href={cdHero.cta.href} className="cb-link mt-4 inline-block">
            {cdHero.cta.label} →
          </a>
        </motion.div>
      </motion.div>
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
  const [a, b] = cdLive.images;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 1], [120, -120]);
  return (
    <section ref={ref} id={cdLive.id} data-step={LIVE} aria-labelledby="cd-live" className="relative bg-white px-[15px] pb-[60px] pt-[100px] md:pl-5 md:pr-[140px] md:pt-[140px]">
      <motion.div initial={start(reduce)} animate={reached ? "show" : "hidden"} variants={group}>
        <motion.p variants={item} className="tabular-nums">
          {pad(LIVE)} / {pad(TOTAL)} · {cdLive.label}
        </motion.p>
        <motion.p variants={item} className="cb-muted mt-1">
          ↳ {cdLive.lead}
        </motion.p>
        <div className="mt-10 md:mt-[60px] md:grid md:grid-cols-12 md:gap-5">
          <motion.h2
            id="cd-live"
            variants={words}
            className="cb-display text-[40px] leading-[0.98] md:col-span-7 md:text-[clamp(56px,6.4vw,104px)] md:leading-[0.95]"
          >
            <Words text={cdLive.title} />
          </motion.h2>
          <motion.div variants={item} className="mt-5 md:col-span-3 md:col-start-9 md:mt-0 md:self-end">
            <p className="cb-muted">{cdLive.body}</p>
            <a href={cdLive.link.href} className="cb-link mt-5 inline-block">
              {cdLive.link.label} →
            </a>
          </motion.div>
        </div>
      </motion.div>
      <div className="mt-10 md:mt-[60px] md:grid md:grid-cols-12 md:items-end md:gap-5">
        <Wipe image={a} reduce={reduce} sizes="(min-width: 768px) 66vw, 100vw" className="-mx-[15px] aspect-[4/5] md:col-span-8 md:mx-0 md:aspect-auto md:h-[88svh]" />
        <motion.figure className="ml-auto mt-[15px] w-[70%] md:col-span-4 md:mt-0 md:w-auto" style={reduce ? undefined : { y: lift }}>
          <Wipe image={b} reduce={reduce} delay={0.2} sizes="(min-width: 768px) 33vw, 70vw" className="aspect-square md:aspect-auto md:h-[56svh]" />
          <figcaption className="cb-muted mt-5">{cdLive.caption}</figcaption>
        </motion.figure>
      </div>
    </section>
  );
}

/**
 * The end, growing out of the photo cluster before it ("Depots. Batteries. Charging.
 * Software. One partner."): this section overlaps that one's last screen with a clear frame.
 * Once "One partner." is in, the bus photo appears in the middle as one more small tile,
 * a white wash covers the cluster, and the tile grows into this section's large picture
 * (on the right; on phones, the top). Then the text comes in. Pinned while it happens.
 * Reduced motion: a plain section after the cluster, everything shown.
 */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// how far (svh) this section starts before the cluster's end: its pinned frame then lands
// while the cluster still has a screen of pinned scroll left (the cluster is 260svh tall)
const CTA_OVERLAP = 200;
function Cta({ sectionRef, reduce }: { sectionRef: RefObject<HTMLElement | null>; reduce: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const box = useRef({ w: 1440, h: 900 });
  const [shown, setShown] = useState(false);
  const fixed = useMotionValue(1);

  // the frame's size, to place the tile and the picture panel in pixels
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      box.current = { w: e.contentRect.width, h: e.contentRect.height };
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 0 → 1 over the pinned scroll (the first part rides over the cluster)
  const { scrollYProgress: p } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const grow = useTransform(p, [0.22, 0.62], [0, 1], { clamp: true });
  const tileIn = useTransform(p, [0.17, 0.24], [0, 1], { clamp: true });
  const wash = useTransform(p, [0.3, 0.54], [0, 1], { clamp: true });
  const zoom = useTransform(grow, [0, 1], [1.35, 1]);
  const clip = useTransform(grow, (g) => {
    const { w, h } = box.current;
    const e = easeInOut(g);
    // from a tile in the middle (the size of the cluster's photos) ...
    const tw = Math.min(180, Math.max(56, 0.11 * w));
    const th = tw * 1.25;
    const from = { l: (w - tw) / 2, t: (h - th) / 2, r: (w + tw) / 2, b: (h + th) / 2 };
    // ... to the picture panel: right of the text on desktop, the top 58% on phones
    const wide = w >= 768;
    const to = wide ? { l: Math.max(320, 0.25 * w), t: 0, r: w, b: h } : { l: 0, t: 0, r: w, b: 0.58 * h };
    const m = (k: "l" | "t" | "r" | "b") => from[k] + (to[k] - from[k]) * e;
    return `inset(${m("t")}px ${w - m("r")}px ${h - m("b")}px ${m("l")}px)`;
  });
  useMotionValueEvent(p, "change", (v) => setShown(v > 0.6));

  const text = (
    <motion.div
      initial={start(reduce)}
      animate={reduce || shown ? "show" : "hidden"}
      variants={group}
      className="order-2 flex min-h-0 flex-col justify-between px-[15px] pb-5 pt-4 md:order-1 md:px-5 md:pb-10 md:pt-5"
    >
      <div>
        <motion.p variants={item} className="tabular-nums">
          {pad(END)} / {pad(TOTAL)} · {cdCta.label}
        </motion.p>
        <motion.p variants={item} className="cb-muted mt-1">
          ↳ {cdCta.lead}
        </motion.p>
      </div>
      <div>
        <motion.h2 id="cd-talk" variants={words} className="cb-display text-[30px] leading-[1] md:text-[clamp(36px,3.2vw,52px)]">
          <Words text={cdCta.title} />
        </motion.h2>
        <motion.p variants={item} className="cb-muted mt-3 md:mt-5">
          {cdCta.sub}
        </motion.p>
        <motion.a variants={item} href={cdCta.link.href} className="mt-5 inline-block bg-[#050505] px-5 py-3 text-white transition-opacity hover:opacity-80 md:mt-8">
          {cdCta.link.label} →
        </motion.a>
      </div>
    </motion.div>
  );

  if (reduce) {
    return (
      <section ref={sectionRef} id={cdCta.id} data-step={END} aria-labelledby="cd-talk" className="relative h-svh overflow-hidden border-t border-[#050505]/12 bg-white">
        <div className="grid h-full grid-rows-[58svh_1fr] md:grid-cols-[minmax(320px,25%)_1fr] md:grid-rows-1">
          {text}
          <div className="relative order-1 overflow-hidden bg-[#050505] md:order-2">
            <SceneMedia media={cdCta.media} scale={fixed} />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id={cdCta.id}
      aria-labelledby="cd-talk"
      className="relative z-20 h-[250svh]"
      style={{ marginTop: `-${CTA_OVERLAP}svh` }}
    >
      {/* the step rail switches to 08 when the tile starts to grow, not when this section's
          clear top edge first passes over the cluster */}
      <span aria-hidden data-step={END} className="pointer-events-none absolute left-0 top-[80svh] h-px w-px" />
      <div ref={frameRef} className="sticky top-0 h-svh overflow-hidden">
        {/* the white wash that covers the cluster as the picture grows */}
        <motion.div aria-hidden className="absolute inset-0 bg-white" style={{ opacity: wash }} />
        <div className="relative grid h-full grid-rows-[58svh_1fr] md:grid-cols-[minmax(320px,25%)_1fr] md:grid-rows-1">
          {text}
          {/* the picture's slot: the picture itself sits in the growing window below */}
          <div aria-hidden className="order-1 md:order-2" />
        </div>
        {/* the picture, cut to a growing window: a tile in the middle → the picture panel */}
        <motion.div className="pointer-events-none absolute inset-0" style={{ clipPath: clip, opacity: tileIn }}>
          <div className="absolute inset-x-0 top-0 h-[58svh] overflow-hidden bg-[#050505] md:inset-y-0 md:left-[max(320px,25%)] md:h-auto">
            <SceneMedia media={cdCta.media} scale={zoom} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
