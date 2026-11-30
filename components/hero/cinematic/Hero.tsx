import type { CSSProperties } from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import { heroConfig as defaultConfig, type HeroConfig } from "@/content/hero.config";
import { HeroBackground } from "./HeroBackground";
import { HeroTopBar } from "./HeroTopBar";

/**
 * Cinematic homepage hero: full-bleed depot-at-dusk poster/video, quiet top bar,
 * one large serif headline, one small CTA and a scroll cue.
 *
 * Entrance motion is plain CSS (see `.hero-*` in globals.css) so the headline and poster
 * animate from the first paint without waiting for hydration (keeps LCP fast).
 * Framer Motion drives the scroll parallax in <HeroBackground>.
 */
export function Hero({ config = defaultConfig }: { config?: HeroConfig }) {
  const { media } = config;
  const common = { alt: media.alt, sizes: "100vw", quality: 75 };
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, ...media.poster, fetchPriority: "high" });
  const {
    props: { srcSet: mobileSrcSet, ...img },
  } = getImageProps({ ...common, ...media.posterMobile, fetchPriority: "high" });

  return (
    <div className="relative isolate h-[100svh] min-h-[560px] overflow-hidden bg-[#0F151C] text-white">
      <div className="hero-fade absolute inset-0 [--hero-delay:0ms] [--hero-duration:600ms]">
        <HeroBackground
          desktopSrcSet={desktopSrcSet ?? ""}
          mobileSrcSet={mobileSrcSet ?? ""}
          img={img}
          video={media.video}
        />
      </div>

      {/* Legibility: soft top-to-middle shade behind the headline, and a low one behind the CTA. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.12)_30%,rgba(0,0,0,0)_55%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(11,15,20,0.45),rgba(11,15,20,0))]" />

      <HeroTopBar brand={config.brand} nav={config.nav} talk={config.secondaryCta} />

      <section aria-labelledby="hero-title" className="relative z-10 flex h-full flex-col items-center px-4 md:px-10">
        {/* Headline block sits in the upper third */}
        <div className="mt-[max(104px,18svh)] flex max-w-[1200px] flex-col items-center text-center md:mt-[17svh]">
          <h1
            id="hero-title"
            className="font-serif text-[48px] font-light leading-[1.02] tracking-[-0.025em] text-balance md:text-[80px] md:leading-none lg:text-[120px] lg:tracking-[-0.03em] 2xl:text-[140px]"
          >
            {config.headline.lines.map((line, i) => (
              // The leading space keeps the accessible name "…depots that…" (spans are display:block).
              <span
                key={line}
                className="hero-rise block [--hero-duration:900ms]"
                style={{ "--hero-delay": `${250 + i * 100}ms` } as CSSProperties}
              >
                {i > 0 ? " " : null}
                {line}
              </span>
            ))}
          </h1>
          <p
            className="hero-rise mt-6 max-w-[34ch] text-[16px] leading-relaxed text-white/75 md:mt-8 md:max-w-none md:text-[18px] md:text-white/70"
            style={{ "--hero-delay": `${250 + config.headline.lines.length * 100 + 100}ms` } as CSSProperties}
          >
            {config.supporting}
          </p>
        </div>

        {/* CTA + scroll cue, bottom centre */}
        <div className="hero-fade mt-auto flex w-full flex-col items-center pb-[max(16px,env(safe-area-inset-bottom))] [--hero-delay:900ms] [--hero-duration:700ms] md:w-auto md:pb-4">
          <div className="flex w-full flex-col items-center gap-3 md:w-auto md:flex-row md:gap-6">
            <Link
              href={config.primaryCta.href}
              className="group flex w-full items-center justify-between gap-4 rounded-full bg-white py-1.5 pr-1.5 pl-6 text-[#0F151C] shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-transform duration-300 hover:-translate-y-0.5 md:w-auto"
            >
              <span className="font-mono text-[12.5px] font-medium uppercase tracking-[0.14em]">{config.primaryCta.label}</span>
              <span aria-hidden className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#F59E2B] text-[#0F151C] transition-transform duration-300 group-hover:translate-x-0.5">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 11 11 3M5 3h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              </span>
            </Link>
            <Link
              href={config.secondaryCta.href}
              className="py-2 text-[14px] text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              {config.secondaryCta.label}
            </Link>
          </div>

          <a
            href={config.scrollCue.target}
            className="mt-5 hidden flex-col items-center gap-2 text-white/60 transition-colors hover:text-white md:flex"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.24em]">{config.scrollCue.label}</span>
            <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-white/15">
              <span className="hero-scroll-line absolute inset-x-0 top-0 block h-full bg-white/80" />
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}
