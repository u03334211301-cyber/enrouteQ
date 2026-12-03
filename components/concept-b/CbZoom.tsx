"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useTransform } from "framer-motion";
import { cbZoom } from "@/content/concept-b";
import { useMediaQuery } from "@/lib/hooks";
import { easeOut, useSceneProgress } from "./useSceneProgress";

/**
 * Scene 1: a small framed photo in empty white space grows to full screen while you
 * scroll, shows a caption, then shrinks back into a frame and scrolls away.
 * Reduced motion: one full-screen frame with the caption, no pinning.
 */
export function CbZoom() {
  const ref = useRef<HTMLElement>(null);
  const { p, reduce } = useSceneProgress(ref, 0.5);
  const wide = useMediaQuery("(min-width: 768px)", true);

  // frame insets in % of the screen: start (small), full (0), end (framed)
  const start = wide ? { y: 30, x: 38 } : { y: 28, x: 22 };
  const end = wide ? { y: 10, x: 24 } : { y: 16, x: 6 };

  const clip = useTransform(p, (v) => {
    let y: number;
    let x: number;
    if (v < 0.6) {
      const t = easeOut((v - 0.04) / 0.4);
      y = start.y * (1 - t);
      x = start.x * (1 - t);
    } else {
      const t = easeOut((v - 0.62) / 0.33);
      y = end.y * t;
      x = end.x * t;
    }
    return `inset(${y}% ${x}% ${y}% ${x}%)`;
  });
  const scale = useTransform(p, [0, 0.44], [1.3, 1]);
  const caption = useTransform(p, [0.38, 0.48, 0.58, 0.66], [0, 1, 1, 0]);
  const captionY = useTransform(p, [0.38, 0.5], [24, 0]);

  const { image, label, title } = cbZoom;

  return (
    <section ref={ref} aria-label={label} className={`relative mt-[60px] md:mt-[120px] ${reduce ? "h-svh" : "h-[300svh]"}`}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div className="absolute inset-0 overflow-hidden bg-[#050505]" style={{ clipPath: clip }}>
          <motion.div className="absolute inset-0" style={{ scale }}>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="100vw"
              placeholder="blur"
              className="object-cover"
              style={{ objectPosition: image.position }}
            />
          </motion.div>

          <motion.div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" style={{ opacity: caption }} />
          <motion.div
            className="absolute inset-x-0 bottom-0 px-[15px] pb-[30px] text-white md:px-5 md:pb-10"
            style={{ opacity: caption, y: captionY }}
          >
            <p>{label}</p>
            <p className="cb-display mt-3 max-w-[900px] text-[35px] leading-[1] md:text-[clamp(40px,4.4vw,64px)]">{title}</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
