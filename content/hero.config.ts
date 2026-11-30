/**
 * Homepage hero: copy, links and media. Marketing can edit this file freely.
 *
 * - `headline.lines` renders as one <h1>; each entry is one visual line on desktop
 *   (it may wrap further on small screens). Alternative headline:
 *   ["Proven in our own", "operation first."]
 * - Media paths are relative to /public. The poster images are the LCP element, so keep
 *   the source JPGs sharp but reasonable (Next serves resized AVIF/WebP from them).
 *   See content/hero-media-brief.md for the shots we still need to produce.
 */
import { links } from "@/content/site";

export const heroConfig = {
  brand: {
    name: "enrouteQ",
    logoWhite: "/brand/enrouteq-logo-white.svg",
    homeHref: "/",
  },

  nav: [
    { label: "Fleets", href: "/fleets" },
    { label: "Batteries", href: "/batteries" },
    { label: "Build", href: "/build" },
    { label: "How we pay", href: "/how-we-pay" },
    { label: "About", href: "/about" },
  ],

  headline: {
    lines: ["Electric depots", "that just work."],
  },
  supporting: "We design, build and operate electric depots and battery sites — live in Sweden and Estonia.",

  primaryCta: { label: "Simulate your site", href: links.simulate },
  secondaryCta: { label: "Talk to us", href: links.talk },
  scrollCue: { label: "Scroll", target: "#explore" },

  media: {
    alt: "Electric buses charging at an enrouteQ depot at dusk, mirrored in wet asphalt",
    poster: { src: "/media/hero-depot-dusk.jpg", width: 2560, height: 1440 },
    posterMobile: { src: "/media/hero-depot-dusk-mobile.jpg", width: 1080, height: 1920 },
    /**
     * Looping, muted background video (8–12 s). Set `video` to null to show the poster only.
     * `srcLarge` (optional) is only loaded on wide screens over a fast connection.
     * Video is never loaded on phones, with Save-Data on, or with reduced motion.
     */
    video: {
      src: "/media/hero-depot-dusk.mp4",
      srcLarge: undefined as string | undefined,
      type: "video/mp4",
    } as { src: string; srcLarge?: string; type: string } | null,
  },
} as const;

export type HeroConfig = typeof heroConfig;
