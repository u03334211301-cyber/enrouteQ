"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { motion, useReducedMotion, type MotionValue } from "framer-motion";
import type { CbImage } from "@/content/concept-b";
import type { CcMedia } from "@/content/concept-c";

type Conn = Navigator & { connection?: { saveData?: boolean } };
const noop = () => () => {};

/** True when the visitor asked for reduced data (Save-Data). */
function useSaveData() {
  return useSyncExternalStore(
    noop,
    () => !!(navigator as Conn).connection?.saveData,
    () => false,
  );
}

function Still({ image, sizes, preload }: { image: CbImage; sizes: string; preload: boolean }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      preload={preload}
      placeholder="blur"
      className="object-cover"
      style={{ objectPosition: image.position }}
    />
  );
}

/**
 * The full-screen picture of a scene: one photo (or a looping muted video with the
 * photo as poster), or two photos side by side (stacked on phones). `scale` is the slow
 * zoom driven by scroll; reduced motion passes a fixed 1. Video is skipped on reduced
 * motion and Save-Data, which get the photo.
 * A clip only starts loading when its scene is next (`near`) and only plays while its
 * scene fills the screen (`playing`), so the page doesn't pull every video at once.
 */
export function SceneMedia({
  media,
  scale,
  preload = false,
  near = true,
  playing = true,
}: {
  media: CcMedia;
  scale: MotionValue<number>;
  preload?: boolean;
  near?: boolean;
  playing?: boolean;
}) {
  const reduce = useReducedMotion() ?? false;
  const saveData = useSaveData();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) v.play().catch(() => {}); // autoplay can be refused; the poster stays
    else v.pause();
  }, [playing]);

  if (media.kind === "split") {
    return (
      <div className="absolute inset-0 grid grid-rows-2 md:grid-cols-2 md:grid-rows-1">
        {media.images.map((img) => (
          <div key={img.alt} className="relative overflow-hidden">
            <motion.div className="absolute inset-0" style={{ scale }}>
              <Still image={img} sizes="(min-width: 768px) 50vw, 100vw" preload={preload} />
            </motion.div>
          </div>
        ))}
      </div>
    );
  }

  const playVideo = !!media.video && !reduce && !saveData;
  return (
    <motion.div className="absolute inset-0" style={{ scale }}>
      {playVideo ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: media.image.position }}
          poster={media.image.src.src}
          muted
          loop
          playsInline
          preload={near ? "auto" : "none"}
          aria-label={media.image.alt}
        >
          <source src={media.video} type="video/mp4" />
        </video>
      ) : (
        <Still image={media.image} sizes="100vw" preload={preload} />
      )}
    </motion.div>
  );
}
