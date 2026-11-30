"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

type Video = { src: string; srcLarge?: string; type: string } | null;

type Props = {
  /** srcSet for the desktop poster (from next/image getImageProps). */
  desktopSrcSet: string;
  /** srcSet for the portrait mobile poster. */
  mobileSrcSet: string;
  /** Remaining <img> props for the fallback image (src, width, height, alt, sizes…). */
  img: ImgHTMLAttributes<HTMLImageElement>;
  video: Video;
};

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

/** Picks a video source for this device, or null to stay on the poster. */
function pickVideoSource(video: Video): string | null {
  if (!video) return null;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  // Phones get the portrait poster only: a landscape loop would be cropped to a sliver.
  if (window.matchMedia("(max-width: 767px)").matches) return null;
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (conn?.saveData) return null;
  const slow = conn?.effectiveType && conn.effectiveType !== "4g";
  if (slow) return null;
  const wide = window.matchMedia("(min-width: 1440px)").matches;
  // The larger source only on wide screens where the connection reports as fast.
  if (video.srcLarge && wide && conn?.effectiveType === "4g") return video.srcLarge;
  return video.src;
}

/**
 * Full-bleed poster + optional looping video, with a slow scroll parallax.
 * The poster is real HTML (<picture>) so it paints before hydration and is the LCP element;
 * the video is attached only after mount, and fades in once it is actually playing.
 */
export function HeroBackground({ desktopSrcSet, mobileSrcSet, img, video }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Background travels at ~70% of scroll speed, i.e. it lags behind the content.
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  useEffect(() => {
    // Defer so the video never competes with the poster for bandwidth during load.
    const start = () => setVideoSrc(pickVideoSource(video));
    if (document.readyState === "complete") {
      const id = window.setTimeout(start, 200);
      return () => window.clearTimeout(id);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [video]);

  // Pause when the hero is off-screen or the tab is hidden; resume when back.
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !ref.current) return;
    let visible = true;
    const sync = () => {
      if (visible && !document.hidden) el.play().catch(() => {});
      else el.pause();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(ref.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [videoSrc]);

  return (
    <div ref={ref} className="hero-bg absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-x-0 -top-[2%] h-[104%] will-change-transform" style={reduce ? undefined : { y }}>
        {/* Painted fallback: the same dusk palette, shown until (or if) the poster loads. */}
        <div className="hero-sky absolute inset-0" />
        <picture>
          <source media="(max-width: 767px)" srcSet={mobileSrcSet} />
          <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
          <img {...img} alt={img.alt ?? ""} className="absolute inset-0 h-full w-full object-cover object-center" />
        </picture>
        {videoSrc && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000"
            style={{ opacity: playing ? 1 : 0 }}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            tabIndex={-1}
            onPlaying={() => setPlaying(true)}
            onError={() => setVideoSrc(null)}
          >
            <source src={videoSrc} type={video?.type} onError={() => setVideoSrc(null)} />
          </video>
        )}
      </motion.div>
    </div>
  );
}
