"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useTransform, type MotionValue } from "framer-motion";
import type { CdScene } from "@/content/concept-d";
import { useMediaQuery } from "@/lib/hooks";
import { useSceneProgress } from "@/components/concept-b/useSceneProgress";
import { SceneMedia } from "./CdMedia";
import { HudBackdrop, HudFrame } from "./CdHud";
import { H2, StepHead, Words, ZOOM, clamp01, easeOut, frame, group, item, pad, start, useActiveStep, useReached, words } from "./kit";

type Of<K extends CdScene["kind"]> = Extract<CdScene, { kind: K }>;

/* ======================================================================================
 * Split (Grid) and Charge (Charging): text panel and picture side by side, pinned for a
 * screen of scroll. The picture opens from a frame and settles from a zoom. Charge puts
 * the picture on the left and adds a meter that fills as you scroll.
 * Phones: picture on top, text below.
 * ==================================================================================== */
export function CdSplit({ scene, n }: { scene: Of<"split"> | Of<"charge">; n: number }) {
  const ref = useRef<HTMLElement>(null);
  const { p, reduce } = useSceneProgress(ref, 1);
  const active = useActiveStep();
  const reached = useReached(n);
  const charge = scene.kind === "charge";
  const clip = useTransform(p, (v) => frame(v * 2.4));
  const zoom = useTransform(p, [0, 0.45], [1 + ZOOM, 1]);

  return (
    <section ref={ref} id={scene.id} data-step={n} aria-labelledby={`cd-${scene.id}`} className={`relative ${reduce ? "h-svh" : "h-[200svh]"}`}>
      <div className="sticky top-0 h-svh overflow-hidden bg-white">
        <div
          className={`grid h-full grid-rows-[58svh_1fr] md:grid-rows-1 ${charge ? "md:grid-cols-[1fr_minmax(420px,32%)]" : "md:grid-cols-[minmax(320px,25%)_1fr]"}`}
        >
          <motion.div
            initial={start(reduce)}
            animate={reached ? "show" : "hidden"}
            variants={group}
            className={`order-2 flex min-h-0 flex-col justify-between px-[15px] pb-5 pt-4 md:px-5 md:pb-10 md:pt-5 ${charge ? "md:order-2 md:pr-[180px]" : "md:order-1"}`}
          >
            <StepHead n={n} label={scene.label} lead={scene.lead} />

            {charge && <Meter p={p} label={scene.meter} />}

            <div>
              <motion.h2 id={`cd-${scene.id}`} variants={words} className={H2}>
                <Words text={scene.title} />
              </motion.h2>
              <motion.p variants={item} className="cb-muted mt-3 md:mt-5">
                {scene.body}
              </motion.p>
            </div>
          </motion.div>

          <motion.div className={`relative order-1 overflow-hidden bg-[#050505] ${charge ? "md:order-1" : "md:order-2"}`} style={{ clipPath: clip }}>
            <SceneMedia media={scene.media} scale={zoom} near={Math.abs(active - n) <= 1} playing={active === n} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** A charging bar and percentage that fill while the section is pinned. */
function Meter({ p, label }: { p: MotionValue<number>; label: string }) {
  const fill = useTransform(p, [0.2, 0.85], [0.06, 1]);
  const pct = useTransform(fill, (v) => `${Math.round(v * 100)}%`);
  return (
    <motion.div variants={item} className="my-6 md:my-0" aria-hidden>
      <div className="flex items-baseline justify-between">
        <span className="cb-muted">{label}</span>
        <motion.span className="cb-display text-[32px] tabular-nums leading-none md:text-[48px]">{pct}</motion.span>
      </div>
      <div className="mt-3 grid grid-cols-10 gap-[3px]">
        {Array.from({ length: 10 }, (_, i) => (
          <Segment key={i} fill={fill} i={i} />
        ))}
      </div>
    </motion.div>
  );
}

function Segment({ fill, i }: { fill: MotionValue<number>; i: number }) {
  const on = useTransform(fill, (v) => clamp01(v * 10 - i));
  return (
    <span className="relative h-[10px] bg-[#050505]/10">
      <motion.span className="absolute inset-0 origin-left bg-[#050505]" style={{ scaleX: on }} />
    </span>
  );
}

/* ======================================================================================
 * Grow (Solar): the headline on white beside a small picture; scrolling grows the picture
 * to full screen, the headline steps aside, and the text appears over the picture.
 * ==================================================================================== */
export function CdGrow({ scene, n }: { scene: Of<"grow">; n: number }) {
  const ref = useRef<HTMLElement>(null);
  const { p, reduce } = useSceneProgress(ref, 1);
  const active = useActiveStep();
  const reached = useReached(n);
  const wide = useMediaQuery("(min-width: 768px)", true);
  const s = wide ? { t: 16, r: 6, b: 16, l: 46 } : { t: 46, r: 5, b: 5, l: 5 };

  const clip = useTransform(p, (v) => {
    const e = 1 - easeOut((v - 0.1) / 0.42); // hold the small frame first, then grow
    return `inset(${s.t * e}% ${s.r * e}% ${s.b * e}% ${s.l * e}%)`;
  });
  const zoom = useTransform(p, [0.1, 0.52], [1.25, 1]);
  const introOpacity = useTransform(p, [0.1, 0.24], [1, 0]);
  const introY = useTransform(p, [0.1, 0.24], [0, -40]);
  const overOpacity = useTransform(p, [0.5, 0.62], [0, 1]);
  const overY = useTransform(p, [0.5, 0.66], [30, 0]);
  const shade = useTransform(p, [0.42, 0.6], [0, 1]);

  return (
    <section ref={ref} id={scene.id} data-step={n} aria-labelledby={`cd-${scene.id}`} className={`relative ${reduce ? "h-svh" : "h-[260svh]"}`}>
      <div className="sticky top-0 h-svh overflow-hidden bg-white">
        <motion.div className="absolute inset-0 bg-[#050505]" style={{ clipPath: clip }}>
          <SceneMedia media={scene.media} scale={zoom} near={Math.abs(active - n) <= 1} playing={active === n} />
          <motion.div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/40" style={{ opacity: shade }} />
        </motion.div>

        {/* before: headline on white beside the small picture */}
        <motion.div
          className="absolute inset-x-[15px] top-4 md:inset-x-auto md:left-5 md:top-1/2 md:w-[38%] md:-translate-y-1/2"
          style={{ opacity: introOpacity, y: introY }}
        >
          <motion.div initial={start(reduce)} animate={reached ? "show" : "hidden"} variants={group}>
            <StepHead n={n} label={scene.label} lead={scene.lead} />
            <motion.h2
              id={`cd-${scene.id}`}
              variants={words}
              className="cb-display mt-6 text-[40px] leading-[0.98] md:mt-10 md:text-[clamp(48px,5.2vw,88px)] md:leading-[0.95]"
            >
              <Words text={scene.title} />
            </motion.h2>
          </motion.div>
        </motion.div>

        {/* after: the text over the full-screen picture */}
        <motion.div
          className="absolute inset-0 flex flex-col justify-between px-[15px] pb-[30px] pt-5 text-white md:px-5 md:pb-10 md:pr-[180px]"
          style={{ opacity: overOpacity, y: overY }}
        >
          <p className="tabular-nums">
            {pad(n)} · {scene.label}
          </p>
          <div className="md:grid md:grid-cols-12 md:gap-5">
            <p aria-hidden className="cb-display text-[40px] leading-[0.98] md:col-span-7 md:text-[clamp(56px,6vw,104px)] md:leading-[0.95]">
              {scene.title}
            </p>
            <p className="mt-5 text-white/80 md:col-span-4 md:col-start-9 md:mt-0 md:self-end">{scene.body}</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ======================================================================================
 * Gallery (Batteries): scrolling down moves a row of panels sideways: the intro, a large
 * photo, then one card per benefit. A hairline at the bottom shows how far along you are.
 * Reduced motion: a normal sideways-scrolling row, not pinned.
 * ==================================================================================== */
export function CdGallery({ scene, n }: { scene: Of<"gallery">; n: number }) {
  const ref = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const { p, reduce } = useSceneProgress(ref, 0);
  const reached = useReached(n);
  const dist = useMotionValue(0);

  // how far the row has to travel: its width minus the screen
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const measure = () => dist.set(Math.max(0, el.scrollWidth - window.innerWidth));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, [dist]);

  const x = useTransform([p, dist], ([v, d]: number[]) => -d * clamp01((v - 0.04) / 0.9));
  const photoX = useTransform(p, [0, 1], ["-6%", "6%"]);

  const row = (
    <>
      <motion.div
        initial={start(reduce)}
        animate={reached ? "show" : "hidden"}
        variants={group}
        className="flex w-[85vw] shrink-0 flex-col justify-between md:w-[30vw] md:min-w-[360px]"
      >
        <StepHead n={n} label={scene.label} lead={scene.lead} />
        <div>
          <motion.h2 id={`cd-${scene.id}`} variants={words} className="cb-display text-[40px] leading-[0.98] md:text-[clamp(48px,4.6vw,80px)] md:leading-[0.95]">
            <Words text={scene.title} />
          </motion.h2>
          <motion.p variants={item} className="cb-muted mt-5 max-w-[420px]">
            {scene.body}
          </motion.p>
          <motion.p variants={item} className="mt-8 hidden md:block">
            Keep scrolling →
          </motion.p>
        </div>
      </motion.div>

      <div className="relative h-[52svh] w-[85vw] shrink-0 overflow-hidden bg-[#050505]/5 md:h-auto md:w-[52vw]">
        <motion.div className="absolute inset-y-0 -inset-x-[8%]" style={{ x: reduce ? 0 : photoX }}>
          <Image src={scene.image.src} alt={scene.image.alt} fill sizes="(min-width: 768px) 60vw, 100vw" placeholder="blur" className="object-cover" style={{ objectPosition: scene.image.position }} />
        </motion.div>
      </div>

      {scene.points.map((pt, i) => (
        <motion.article
          key={pt.title}
          className="flex w-[80vw] shrink-0 flex-col justify-between border-t border-[#050505] pt-5 md:w-[24vw] md:min-w-[300px]"
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="cb-display text-[96px] leading-[0.85] md:text-[clamp(120px,11vw,200px)]">{pad(i + 1)}</span>
          <div>
            <h3 className="cb-display text-[28px] leading-[1] md:text-[36px]">{pt.title}</h3>
            {/* every description takes the same height (the longest wraps to 3 lines, 4 on phones),
                so the titles sit on one line across the row */}
            <p className="cb-muted mt-3 min-h-[4lh] md:min-h-[3lh]">{pt.body}</p>
          </div>
        </motion.article>
      ))}
      <div aria-hidden className="w-[5vw] shrink-0" />
    </>
  );

  if (reduce) {
    return (
      <section ref={ref} id={scene.id} data-step={n} aria-labelledby={`cd-${scene.id}`} className="relative bg-white py-[60px]">
        <div className="flex h-[80svh] gap-5 overflow-x-auto px-[15px] md:px-5">{row}</div>
      </section>
    );
  }

  return (
    <section ref={ref} id={scene.id} data-step={n} aria-labelledby={`cd-${scene.id}`} className="relative h-[320svh]">
      <div className="sticky top-0 h-svh overflow-hidden border-t border-[#050505]/12 bg-white">
        <motion.div ref={rowRef} style={{ x }} className="flex h-full w-max gap-5 px-[15px] pb-[60px] pt-4 md:gap-10 md:px-5 md:pb-[70px] md:pt-5">
          {row}
        </motion.div>
        <div aria-hidden className="absolute inset-x-[15px] bottom-6 h-px bg-[#050505]/12 md:inset-x-5 md:bottom-8">
          <motion.div className="h-full origin-left bg-[#050505]" style={{ scaleX: p }} />
        </div>
      </div>
    </section>
  );
}

/* ======================================================================================
 * Wipes (eQ): a dark intro with the text on the left and our eQ dashboard on the right
 * (phones: below), which tilts up into place as the section scrolls in. Then each figure
 * wipes up over the last at full screen and counts up with your scroll. A counter
 * (01 / 04) shows where you are.
 * Reduced motion: the dashboard sits still; the slides are stacked as plain full-screen blocks.
 * ==================================================================================== */
const windowFor = (i: number) => {
  const a = 0.14 + (i - 1) * 0.27;
  return [a, a + 0.18] as const;
};

export function CdWipes({ scene, n }: { scene: Of<"wipes">; n: number }) {
  const ref = useRef<HTMLElement>(null);
  const { p, reduce } = useSceneProgress(ref, 1);
  const reached = useReached(n);
  const slides = scene.stats.length + 1;
  const counter = useTransform(p, (v) => {
    let k = 1;
    for (let i = 1; i < slides; i++) if (v >= windowFor(i)[0] + 0.09) k = i + 1;
    return `${pad(k)} / ${pad(slides)}`;
  });

  // the dashboard tilts up into place while the section scrolls in
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const tilt = useTransform(enter, [0.2, 1], [16, 0], { clamp: true });
  const lift = useTransform(enter, [0.2, 1], [90, 0], { clamp: true });
  const grow = useTransform(enter, [0.2, 1], [0.9, 1], { clamp: true });
  const hudIn = useTransform(enter, [0.5, 1], [0, 1], { clamp: true });

  const intro = (
    <>
      {/* a soft teal glow rising behind the dashboard, in the dashboard's own colours, and a
          dim heads-up-display backdrop (grid, floor, scan line) that fades in with it */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_68%_105%,rgba(56,178,206,0.22),transparent_70%)]" />
      <motion.div aria-hidden className="absolute inset-0" style={reduce ? undefined : { opacity: hudIn }}>
        <HudBackdrop />
      </motion.div>
      <motion.div
        initial={start(reduce)}
        animate={reached ? "show" : "hidden"}
        variants={group}
        className="relative flex h-full flex-col gap-8 px-[15px] pb-[30px] pt-5 text-white md:grid md:grid-cols-12 md:gap-5 md:px-5 md:pb-10 md:pr-[180px]"
      >
        <div className="flex flex-col justify-between gap-6 md:col-span-4">
          <StepHead n={n} label={scene.label} lead={scene.lead} dark />
          <div>
            <motion.h2 id={`cd-${scene.id}`} variants={words} className={H2}>
              <Words text={scene.title} />
            </motion.h2>
            <motion.p variants={item} className="mt-3 max-w-[420px] text-white/80 md:mt-5">
              {scene.body}
            </motion.p>
            {scene.link && (
              <motion.a variants={item} href={scene.link.href} className="cb-link mt-5 inline-block">
                {scene.link.label} →
              </motion.a>
            )}
            <motion.p variants={item} className="cb-muted-inv mt-8 hidden md:block">
              Scroll for the numbers ↓
            </motion.p>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 items-center md:col-span-8 md:[perspective:1600px]">
          <motion.div
            className="relative w-full origin-bottom"
            style={reduce ? undefined : { rotateX: tilt, y: lift, scale: grow }}
          >
            <HudFrame>
              <Image
                src={scene.image.src}
                alt={scene.image.alt}
                sizes="(min-width: 768px) 60vw, 100vw"
                placeholder="blur"
                className="h-auto w-full [filter:drop-shadow(0_0_0.75px_rgba(255,255,255,0.4))_drop-shadow(0_30px_60px_rgba(0,0,0,0.6))]"
              />
            </HudFrame>
          </motion.div>
        </div>
      </motion.div>
    </>
  );

  if (reduce) {
    return (
      <section ref={ref} id={scene.id} data-step={n} aria-labelledby={`cd-${scene.id}`} className="bg-[#050505]">
        <div className="relative h-svh overflow-hidden">{intro}</div>
        {scene.stats.map((s) => (
          <div key={s.label} className="relative h-svh overflow-hidden">
            <StatSlide stat={s} p={p} a={0} b={0} />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={ref} id={scene.id} data-step={n} aria-labelledby={`cd-${scene.id}`} className="relative" style={{ height: `${slides * 100 + 40}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden bg-[#050505]">
        <div className="absolute inset-0">{intro}</div>
        {scene.stats.map((s, i) => (
          <Wipe key={s.label} p={p} i={i + 1}>
            {(a, b) => <StatSlide stat={s} p={p} a={a} b={b} />}
          </Wipe>
        ))}
        <motion.p aria-hidden className="pointer-events-none absolute bottom-[30px] right-[15px] tabular-nums text-white md:bottom-auto md:right-5 md:top-5">
          {counter}
        </motion.p>
      </div>
    </section>
  );
}

function Wipe({ p, i, children }: { p: MotionValue<number>; i: number; children: (a: number, b: number) => React.ReactNode }) {
  const [a, b] = windowFor(i);
  const clip = useTransform(p, [a, b], ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  return (
    <motion.div className="absolute inset-0 overflow-hidden" style={{ clipPath: clip }}>
      {children(a, b)}
    </motion.div>
  );
}

function StatSlide({ stat, p, a, b }: { stat: Of<"wipes">["stats"][number]; p: MotionValue<number>; a: number; b: number }) {
  const imgY = useTransform(p, [a, b + 0.15], ["10%", "0%"]);
  const numeric = /^\s*[\d\s.,  ]+\s*$/.test(stat.value);
  const target = numeric ? parseFloat(stat.value.replace(/[\s,  ]/g, "")) : 0;
  const sep = stat.value.match(/\d([\s  ])\d/)?.[1];
  const shown = useTransform(p, (v) => {
    if (!numeric || b === 0) return stat.value;
    const k = Math.round(target * easeOut((v - a) / (b - a + 0.08)));
    return sep ? String(k).replace(/\B(?=(\d{3})+(?!\d))/g, sep) : String(k);
  });
  return (
    <>
      <motion.div className="absolute inset-x-0 -inset-y-[6%]" style={{ y: b === 0 ? 0 : imgY }}>
        <Image src={stat.image.src} alt={stat.image.alt} fill sizes="100vw" placeholder="blur" className="object-cover" style={{ objectPosition: stat.image.position }} />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/40" />
      <div className="absolute inset-x-0 bottom-0 px-[15px] pb-[70px] text-white md:px-5 md:pb-10">
        <p className="cb-display text-[88px] leading-[0.9] md:text-[clamp(120px,15vw,240px)]">
          <span className="sr-only">{stat.value}</span>
          <motion.span aria-hidden className="tabular-nums">
            {shown}
          </motion.span>
          {stat.unit && <span className="ml-2 text-[0.35em]">{stat.unit}</span>}
        </p>
        <p className="mt-3 md:mt-4">{stat.label}</p>
      </div>
    </>
  );
}
