"use client";

import { motion } from "framer-motion";
import { Logo } from "../Logo";

/** Horizon line + logo + progress shimmer while the 3D city boots. Never a blank canvas. */
export function HeroLoader() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="pointer-events-none absolute inset-0 z-10 bg-deep"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_60%_62%,#1b2c44_0%,#0B0F14_60%)]" />
      <div className="horizon-line absolute inset-x-0 top-[62%]" />
      <div className="absolute left-1/2 top-[62%] flex -translate-x-1/2 translate-y-8 flex-col items-center gap-4 md:left-[64%]">
        <Logo className="opacity-80" />
        <div className="relative h-px w-40 overflow-hidden bg-white/10">
          <div className="loader-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber to-transparent" />
        </div>
      </div>
    </motion.div>
  );
}
