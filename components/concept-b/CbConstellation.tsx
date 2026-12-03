"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { cbConstellation, type CbImage } from "@/content/concept-b";
import { useMediaQuery } from "@/lib/hooks";
import { useSceneProgress } from "./useSceneProgress";

/* Where each photo sits at spread = 1 (x in vw, y in vh from the centre), its width in vw
 * and depth (how much faster it moves). Every spot keeps clear of the centre text.
 * `my` replaces y on narrow screens, where the text fills the width and the side spots would cover it. */
const LAYOUT: { x: number; y: number; my?: number; w: number; d: number }[] = [
  { x: -36, y: -30, w: 11, d: 1.15 },
  { x: -10, y: -40, w: 7, d: 0.9 },
  { x: 16, y: -37, w: 9, d: 1.05 },
  { x: 38, y: -24, w: 10, d: 1.2 },
  { x: 45, y: 4, my: 22, w: 7, d: 0.85 },
  { x: 34, y: 30, w: 11, d: 1.1 },
  { x: 9, y: 40, w: 8, d: 0.95 },
  { x: -17, y: 37, w: 10, d: 1.15 },
  { x: -38, y: 27, w: 8, d: 1 },
  { x: -46, y: 0, my: -20, w: 9, d: 1.25 },
  { x: 47, y: -42, w: 6, d: 1.3 },
  { x: -47, y: -45, w: 6, d: 1.2 },
];

/**
 * Scene 3: "Depots. Batteries. Charging. Software." in the centre while photos of every
 * part spread out from behind it, then "One partner." appears.
 * Reduced motion: one still frame with the photos spread and both lines shown.
 */
export function CbConstellation() {
  const ref = useRef<HTMLElement>(null);
  const { p, reduce } = useSceneProgress(ref, 0.62);
  const spread = useTransform(p, [0, 1], [0.7, 1.55]);
  const linesOpacity = useTransform(p, [0, 0.12], [0, 1]);
  const answerOpacity = useTransform(p, [0.4, 0.52], [0, 1]);
  const answerY = useTransform(p, [0.4, 0.55], [20, 0]);
  const wide = useMediaQuery("(min-width: 768px)", true);

  return (
    <section
      ref={ref}
      aria-label={`${cbConstellation.lines.join(" ")} ${cbConstellation.answer}`}
      className={`relative mt-[160px] ${reduce ? "h-svh" : "h-[260svh]"}`}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className="absolute inset-0">
          {cbConstellation.images.slice(0, LAYOUT.length).map((img, i) => (
            <Tile key={i} img={img} spot={LAYOUT[i]} wide={wide} spread={spread} p={p} />
          ))}
        </div>

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-[15px] text-center">
          <motion.p className="cb-display text-[35px] leading-[1] md:text-[clamp(40px,4.4vw,64px)]" style={{ opacity: linesOpacity }}>
            {cbConstellation.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </motion.p>
          <motion.p
            className="cb-display cb-muted mt-4 text-[35px] leading-[1] md:text-[clamp(40px,4.4vw,64px)]"
            style={{ opacity: answerOpacity, y: answerY }}
          >
            {cbConstellation.answer}
          </motion.p>
        </div>
      </div>
    </section>
  );
}

type TileProps = { img: CbImage; spot: (typeof LAYOUT)[number]; wide: boolean; spread: MotionValue<number>; p: MotionValue<number> };

function Tile({ img, spot, wide, spread, p }: TileProps) {
  const sy = wide ? spot.y : (spot.my ?? spot.y);
  const x = useTransform(spread, (s) => `calc(-50% + ${spot.x * s * spot.d}vw)`);
  const y = useTransform(spread, (s) => `calc(-50% + ${sy * s * spot.d}vh)`);
  const opacity = useTransform(p, [0, 0.1, 0.85, 1], [0, 1, 1, 0]);
  return (
    <motion.div
      className="absolute left-1/2 top-1/2 aspect-[4/5] overflow-hidden bg-[#050505]/5"
      style={{ x, y, opacity, width: `clamp(56px, ${spot.w}vw, 180px)` }}
    >
      <Image src={img.src} alt="" fill sizes="180px" placeholder="blur" className="object-cover" style={{ objectPosition: img.position }} />
    </motion.div>
  );
}
