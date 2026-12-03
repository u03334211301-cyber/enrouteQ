"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { zoomThrough } from "@/content/home";
import { photos, type PhotoId } from "@/content/photos";
import { Highlight } from "@/components/hero/Highlight";

/**
 * 4b · Zoom-through interlude. A pinned screen: photo tiles sit around the question and
 * fly outward as you scroll, the question fades, and the centre photo opens from a small
 * card to full screen with the answer on it. Reduced motion gets a plain stacked layout.
 */

/* Where each tile sits at spread = 1 (x in vw, y in vh from the centre), its width
 * (vw), and depth (how much faster it flies out). Order matches zoomThrough.tiles. */
const LAYOUT = [
  { x: -36, y: -28, w: 11, d: 1.15, r: -3 },
  { x: -12, y: -38, w: 7, d: 0.9, r: 2 },
  { x: 14, y: -35, w: 9, d: 1.05, r: -2 },
  { x: 37, y: -24, w: 10, d: 1.2, r: 3 },
  { x: 44, y: 3, w: 7, d: 0.85, r: -2 },
  { x: 33, y: 28, w: 11, d: 1.1, r: 2 },
  { x: 10, y: 38, w: 8, d: 0.95, r: -3 },
  { x: -15, y: 35, w: 10, d: 1.15, r: 2 },
  { x: -37, y: 26, w: 8, d: 1, r: -2 },
  { x: -45, y: 0, w: 9, d: 1.25, r: 3 },
  { x: 46, y: -42, w: 6, d: 1.3, r: 0 },
];

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export function ZoomThrough() {
  const reduce = useReducedMotion() ?? false;
  return reduce ? <ZoomStatic /> : <ZoomScroll />;
}

function ZoomScroll() {
  const { eyebrow, title, highlight, tiles, centre, reveal } = zoomThrough;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const photo = photos[centre];

  // question: holds, then lifts away
  const qOpacity = useTransform(p, [0, 0.18, 0.33], [1, 1, 0]);
  const qY = useTransform(p, [0.14, 0.33], [0, -60]);
  const qScale = useTransform(p, [0.14, 0.33], [1, 0.94]);

  // centre photo: a small card that opens to the full screen
  const clip = useTransform(p, (v) => {
    const t = ease((v - 0.33) / 0.4);
    const iy = 39 * (1 - t);
    const ix = 41 * (1 - t);
    return `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${28 * (1 - t)}px)`;
  });
  const centreOpacity = useTransform(p, [0.3, 0.37], [0, 1]);
  const centreScale = useTransform(p, [0.3, 0.85], [1.35, 1]);
  const shade = useTransform(p, [0.66, 0.8], [0, 1]);

  // the answer on the full-screen photo
  const aOpacity = useTransform(p, [0.74, 0.86], [0, 1]);
  const aY = useTransform(p, [0.74, 0.9], [50, 0]);

  return (
    <section ref={ref} aria-labelledby="zoom-title" className="relative h-[360svh] bg-page">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* tiles */}
        <div aria-hidden className="absolute inset-0">
          {tiles.map((id, i) => (
            <Tile key={id} id={id} i={i} p={p} />
          ))}
        </div>

        {/* the question */}
        <motion.div
          style={{ opacity: qOpacity, y: qY, scale: qScale }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-8 text-center"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
          <h2
            id="zoom-title"
            className="mt-5 max-w-[15ch] font-display text-[clamp(34px,5vw,72px)] font-light leading-[1.02] tracking-[-0.035em] text-ink"
          >
            <Highlight text={title} highlight={highlight} />
          </h2>
        </motion.div>

        {/* centre photo → full screen */}
        <motion.div style={{ clipPath: clip, opacity: centreOpacity }} className="absolute inset-0 z-20 bg-[#14110D]">
          <motion.div style={{ scale: centreScale }} className="absolute inset-0">
            <Image src={photo.src} alt={photo.alt} fill sizes="100vw" placeholder="blur" className="object-cover" />
          </motion.div>
          <motion.div
            aria-hidden
            style={{ opacity: shade }}
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20"
          />

          <motion.div
            style={{ opacity: aOpacity, y: aY }}
            className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-6 pb-14 md:px-10 md:pb-20 lg:px-16"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber">◆ {reveal.eyebrow}</p>
            <p className="mt-4 max-w-3xl font-display text-[clamp(32px,4.6vw,66px)] font-light leading-[1.04] tracking-[-0.03em] text-white">
              {reveal.title}
            </p>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-white/80 md:text-[19px]">{reveal.body}</p>
          </motion.div>

          <a
            href={photo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-3 right-4 text-[10.5px] text-white/45 hover:text-white/80 md:bottom-5 md:right-6"
          >
            Photo: {photo.author} / Unsplash
          </a>
        </motion.div>
      </div>
    </section>
  );
}

function Tile({ id, i, p }: { id: PhotoId; i: number; p: MotionValue<number> }) {
  const L = LAYOUT[i % LAYOUT.length];
  const photo = photos[id];
  // spread: 0.7 = gathered round the question, then flies out past the edges
  const spread = useTransform(p, [0, 0.62], [0.7, 0.7 + 1.5 * L.d]);
  const x = useTransform(spread, (s) => `${L.x * s}vw`);
  const y = useTransform(spread, (s) => `${L.y * s}vh`);
  const opacity = useTransform(p, [0.48, 0.62], [1, 0]);
  const rotate = useTransform(p, [0, 0.62], [L.r, L.r * 2.5]);

  return (
    <motion.div
      style={{ x, y, opacity, rotate, width: `max(${L.w}vw, ${Math.round(L.w * 8)}px)` }}
      className={`absolute left-1/2 top-1/2 aspect-[4/3] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[10px] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] ring-1 ring-ink/10 md:rounded-[14px] ${
        i >= 8 || Math.abs(L.y) < 10 ? "hidden md:block" : ""
      }`}
    >
      <Image src={photo.src} alt="" fill sizes="(max-width: 768px) 120px, 180px" placeholder="blur" className="object-cover" />
    </motion.div>
  );
}

function ZoomStatic() {
  const { eyebrow, title, highlight, tiles, centre, reveal } = zoomThrough;
  const photo = photos[centre];
  return (
    <section aria-labelledby="zoom-title" className="bg-page px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
        <h2
          id="zoom-title"
          className="mt-4 max-w-3xl font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-[56px]"
        >
          <Highlight text={title} highlight={highlight} />
        </h2>
        <ul aria-hidden className="mt-10 grid grid-cols-3 gap-3 md:grid-cols-6">
          {tiles.slice(0, 6).map((id) => (
            <li key={id} className="relative aspect-[4/3] overflow-hidden rounded-[12px]">
              <Image src={photos[id].src} alt="" fill sizes="200px" className="object-cover" />
            </li>
          ))}
        </ul>
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-[24px] bg-[#14110D]">
          <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1200px) 100vw, 1150px" className="object-cover" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-12">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber">◆ {reveal.eyebrow}</p>
            <p className="mt-3 max-w-3xl font-display text-[28px] font-light leading-[1.05] tracking-[-0.03em] text-white md:text-[52px]">
              {reveal.title}
            </p>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/80">{reveal.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
