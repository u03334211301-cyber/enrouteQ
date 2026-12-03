"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { caseStudies } from "@/content/home";
import { photos } from "@/content/photos";
import { Reveal } from "@/components/ui/Reveal";
import { Highlight } from "@/components/hero/Highlight";

type Case = (typeof caseStudies.items)[number];
type Kind = Case["kind"];
type Filter = "all" | Kind;

const EASE = [0.22, 1, 0.36, 1] as const;
/** seconds each case stays featured before the next one plays */
const DWELL = 6.5;

function Arrow() {
  return (
    <svg width="13" height="13" viewBox="0 0 12 12" aria-hidden>
      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 8 · Case studies as a case explorer: one featured case on a large photo (result, summary,
 * link) beside an index of all cases. It plays through the cases on its own while in view
 * and pauses on hover or focus; the index and the Depot / Battery / Solar filter pick one.
 * Reduced motion: no autoplay and no photo wipe.
 */
export function CaseStudies() {
  const { eyebrow, title, highlight, allLink, items, kinds } = caseStudies;
  const reduce = useReducedMotion() ?? false;
  const section = useRef<HTMLElement>(null);
  const inView = useInView(section, { amount: 0.35 });

  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState(0); // index into `list`
  const [paused, setPaused] = useState(false);

  const list = items.map((c, i) => ({ c, i })).filter(({ c }) => filter === "all" || c.kind === filter);
  const current = list[Math.min(active, list.length - 1)];

  // autoplay: progress 0 → 1 over DWELL seconds, then the next case
  const progress = useMotionValue(0);
  useAnimationFrame((_, delta) => {
    if (reduce || paused || !inView || list.length < 2) return;
    const next = progress.get() + delta / 1000 / DWELL;
    if (next >= 1) {
      progress.set(0);
      setActive((a) => (a + 1) % list.length);
    } else {
      progress.set(next);
    }
  });

  const pick = (k: number) => {
    progress.set(0);
    setActive(k);
  };
  const pickFilter = (f: Filter) => {
    progress.set(0);
    setActive(0);
    setFilter(f);
  };

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...(Object.keys(kinds) as Kind[]).map((k) => ({ id: k, label: kinds[k] })),
  ];

  return (
    <section ref={section} aria-labelledby="cases-title" className="overflow-x-clip bg-page-2 px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
            <h2 id="cases-title" className="mt-4 font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-[52px]">
              <Highlight text={title} highlight={highlight} />
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <div role="radiogroup" aria-label="Filter cases" className="flex rounded-full bg-ink/[0.05] p-1 ring-1 ring-ink/[0.06]">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={filter === f.id}
                  onClick={() => pickFilter(f.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    filter === f.id ? "text-[#1a1206]" : "text-body hover:text-ink"
                  }`}
                >
                  {filter === f.id && (
                    <motion.span
                      layoutId="case-filter"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-amber-deep"
                    />
                  )}
                  <span className="relative">{f.label}</span>
                </button>
              ))}
            </div>
            <a href={allLink.href} className="group inline-flex items-center gap-1.5 text-[14.5px] font-medium text-amber-ink hover:text-ink">
              {allLink.label}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                <Arrow />
              </span>
            </a>
          </div>
        </Reveal>

        <div
          className="mt-10 grid gap-5 md:mt-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-6"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {/* featured case */}
          <Reveal y={40}>
            <Feature
              item={current.c}
              n={current.i}
              total={items.length}
              kindLabel={kinds[current.c.kind]}
              progress={progress}
              reduce={reduce}
              autoplay={!reduce && list.length > 1}
            />
          </Reveal>

          {/* index */}
          <ol aria-label="Case studies" className="flex flex-col gap-2 lg:h-full">
            {list.map(({ c, i }, k) => {
              const on = k === active;
              return (
                <motion.li
                  key={i}
                  layout={!reduce}
                  initial={{ opacity: 0, x: reduce ? 0 : 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.55, delay: reduce ? 0 : k * 0.06, ease: EASE }}
                  className="lg:max-h-[110px] lg:flex-1"
                >
                  <button
                    type="button"
                    onClick={() => pick(k)}
                    aria-current={on ? "true" : undefined}
                    className={`group relative flex h-full w-full items-center gap-4 overflow-hidden rounded-[18px] px-4 py-3.5 text-left transition-all duration-300 ${
                      on ? "section-card ring-1 ring-amber-deep/40" : "hover:bg-ink/[0.035]"
                    }`}
                  >
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={photos[c.photo].src}
                        alt=""
                        fill
                        sizes="48px"
                        className={`object-cover transition duration-500 ${on ? "" : "grayscale-[60%] group-hover:grayscale-0"}`}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[15px] font-medium ${on ? "text-ink" : "text-ink-2"}`}>{c.customer}</span>
                      <span className="block truncate text-[12.5px] text-meta">
                        {kinds[c.kind]} · {c.place}
                      </span>
                    </span>
                    <span className={`font-display text-[22px] font-light tracking-[-0.02em] tabular-nums transition-colors ${on ? "text-amber-ink" : "text-meta"}`}>
                      {c.result}
                    </span>
                    {on && !reduce && list.length > 1 && <RowProgress progress={progress} />}
                  </button>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function RowProgress({ progress }: { progress: MotionValue<number> }) {
  return (
    <span aria-hidden className="absolute inset-x-4 bottom-0 h-[2px] overflow-hidden rounded-full bg-ink/[0.06]">
      <motion.span style={{ scaleX: progress }} className="block h-full origin-left bg-amber-deep" />
    </span>
  );
}

function Feature({
  item,
  n,
  total,
  kindLabel,
  progress,
  reduce,
  autoplay,
}: {
  item: Case;
  n: number;
  total: number;
  kindLabel: string;
  progress: MotionValue<number>;
  reduce: boolean;
  autoplay: boolean;
}) {
  const photo = photos[item.photo];
  return (
    <article className="relative h-[540px] overflow-hidden rounded-[28px] bg-[#14110D] shadow-[0_30px_80px_-40px_rgba(0,0,0,0.6)] md:h-[600px] md:rounded-[32px]">
      {/* photo: each new case wipes in over the last one */}
      <AnimatePresence initial={false}>
        <motion.div
          key={item.photo}
          initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 0% 100%)" }}
          animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ opacity: 0, transition: { duration: 0.01, delay: 0.9 } }}
          transition={{ duration: reduce ? 0.3 : 0.9, ease: EASE }}
          className="absolute inset-0"
        >
          <motion.div
            initial={reduce ? false : { scale: 1.18 }}
            animate={{ scale: 1.03 }}
            transition={{ duration: 1.6, ease: EASE }}
            className="absolute inset-0"
          >
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1024px) 100vw, 720px" placeholder="blur" className="object-cover" />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_10%_95%,rgba(242,169,59,0.22),transparent_70%)]" />

      {/* top bar */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 md:p-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-[12px] font-medium text-white ring-1 ring-white/20 backdrop-blur">
          <span className="relative flex h-1.5 w-1.5" aria-hidden>
            {!reduce && <span className="live-ping absolute inset-0 rounded-full bg-amber/70" />}
            <span className="relative h-1.5 w-1.5 rounded-full bg-amber" />
          </span>
          {kindLabel}
        </span>
        <span className="font-mono text-[11px] tabular-nums tracking-[0.18em] text-white/60">
          {String(n + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      {/* the case */}
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-9">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.customer + item.place}
            initial="hidden"
            animate="show"
            exit="exit"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: reduce ? 0 : 0.07, delayChildren: reduce ? 0 : 0.25 } },
              exit: { opacity: 0, y: reduce ? 0 : -12, transition: { duration: 0.25 } },
            }}
          >
            {[
              <p key="who" className="text-[14px] text-white/70">
                <span className="font-medium text-white">{item.customer}</span> · {item.place}
              </p>,
              <p key="res" className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-display text-[clamp(64px,9vw,112px)] font-light leading-[0.9] tracking-[-0.045em] text-amber">{item.result}</span>
                <span className="max-w-[16ch] text-[17px] leading-snug text-white/85 md:text-[19px]">{item.resultLabel}</span>
              </p>,
              <p key="sum" className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/75 md:text-[16.5px]">
                {item.summary}
              </p>,
              <a
                key="cta"
                href={item.href}
                className="group mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-medium text-[#14110D] transition hover:bg-amber"
              >
                Read the case
                <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                  <Arrow />
                </span>
              </a>,
            ].map((node) => (
              <motion.div
                key={node.key}
                variants={{
                  hidden: { opacity: 0, y: reduce ? 0 : 22 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
                }}
              >
                {node}
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <a
        href={photo.url}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3 right-4 text-[10.5px] text-white/40 hover:text-white/80 md:right-6"
      >
        Photo: {photo.author} / Unsplash
      </a>

      {/* autoplay timer */}
      {autoplay && (
        <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-white/10">
          <motion.span style={{ scaleX: progress }} className="block h-full origin-left bg-amber" />
        </span>
      )}
    </article>
  );
}
