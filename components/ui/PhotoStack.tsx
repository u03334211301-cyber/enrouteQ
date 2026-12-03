"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { photos, type PhotoId } from "@/content/photos";

export type StackItem = { id: string; photo: PhotoId; kicker: ReactNode; content: ReactNode };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Full-screen photo cards that stack while you scroll: each card is sticky, the next one
 * slides up over it, and the covered card shrinks back and dims. Used by the proof strip
 * and "Who it's for". With reduced motion the cards still stack, without zoom or fades.
 */
export function PhotoStack({
  items,
  ariaLabel,
  ariaLabelledBy,
  className = "bg-page-2",
}: {
  items: StackItem[];
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <div ref={ref} role="group" aria-label={ariaLabel} aria-labelledby={ariaLabelledBy} className={`relative ${className}`}>
      {items.map((item, i) => (
        <StackCard key={item.id} item={item} i={i} n={items.length} progress={scrollYProgress} reduce={reduce} />
      ))}
    </div>
  );
}

function StackCard({
  item,
  i,
  n,
  progress,
  reduce,
}: {
  item: StackItem;
  i: number;
  n: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const photo = photos[item.photo];
  const steps = Math.max(1, n - 1);
  // 0 → 1 while the next card slides over this one
  const covered = useTransform(progress, (v) => (i === n - 1 ? 0 : clamp01(v * steps - i)));
  // 0 → 1 while this card slides in over the previous one (the first one is already in)
  const entered = useTransform(progress, (v) => (i === 0 ? 1 : clamp01(v * steps - (i - 1))));

  const cardScale = useTransform(covered, [0, 1], [1, reduce ? 1 : 0.9]);
  const dim = useTransform(covered, [0, 1], [0, reduce ? 0 : 0.65]);
  const photoScale = useTransform(entered, [0, 1], [reduce ? 1.04 : 1.3, 1.04]);
  const textY = useTransform(entered, [0.35, 1], [reduce ? 0 : 70, 0]);
  const textOpacity = useTransform(entered, [0.35, 0.9], [reduce ? 1 : 0, 1]);

  return (
    <div className="sticky top-0 h-[100svh] p-2.5 md:p-4" style={{ zIndex: i + 1 }}>
      <motion.div
        style={{ scale: cardScale }}
        className="relative h-full overflow-hidden rounded-[22px] bg-[#14110D] shadow-[0_-24px_70px_-24px_rgba(0,0,0,0.55)] md:rounded-[32px]"
      >
        <motion.div style={{ scale: photoScale }} className="absolute inset-0">
          <Image src={photo.src} alt={photo.alt} fill sizes="100vw" placeholder="blur" className="object-cover" />
        </motion.div>

        {/* legibility: darken bottom-left, warm glow behind the text */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(60%_55%_at_12%_90%,rgba(242,169,59,0.22),transparent_70%)]"
        />

        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6 pb-10 md:gap-6 md:p-12 md:pb-14 lg:p-16"
        >
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-white/70">
            <span className="tabular-nums text-white/45">
              {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <span aria-hidden className="h-px w-8 bg-white/30" />
            {item.kicker}
          </p>
          {item.content}
        </motion.div>

        {/* stack position */}
        <ol aria-hidden className="absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col gap-2 md:flex lg:right-8">
          {Array.from({ length: n }, (_, k) => (
            <li key={k} className={`h-6 w-[3px] rounded-full ${k === i ? "bg-amber" : "bg-white/25"}`} />
          ))}
        </ol>

        <a
          href={photo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-3 right-4 text-[10.5px] text-white/45 hover:text-white/80 md:bottom-5 md:right-6"
        >
          Photo: {photo.author} / Unsplash
        </a>

        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-[#0b0906]" />
      </motion.div>
    </div>
  );
}
