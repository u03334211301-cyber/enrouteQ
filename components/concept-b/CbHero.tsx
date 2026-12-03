import Image from "next/image";
import { cbHero, cbStatement, cbTopBar } from "@/content/concept-b";
import { CbNav } from "./CbNav";

/**
 * Top of the page: a 43px black news bar, the full-screen photo with the nav on top,
 * a black info strip that peeks above the fold, then the intro line and the big
 * statement in large type on white.
 */
export function CbHero() {
  const photo = cbHero.image;
  return (
    <>
      <div className="flex h-[43px] items-center justify-center gap-3 border-b border-white/10 bg-[#050505] text-white">
        <a href={cbTopBar.news.href} className="cb-link">
          {cbTopBar.news.label}
        </a>
        <a href={cbTopBar.secondary.href} className="cb-muted-inv underline underline-offset-2 transition-colors hover:text-white">
          {cbTopBar.secondary.label}
        </a>
      </div>

      <section id="top" aria-label="Introduction" className="relative h-[calc(100svh-90px)] overflow-hidden bg-[#050505] md:h-[calc(100svh-58px)]">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          preload
          sizes="100vw"
          placeholder="blur"
          className="object-cover"
          style={{ objectPosition: photo.position }}
        />
        <div aria-hidden className="absolute inset-0 bg-black/15" />
        <CbNav />
      </section>

      <div className="bg-[#050505] px-[15px] py-5 text-white md:grid md:grid-cols-[1fr_2fr_1fr] md:gap-5 md:px-5">
        <p>{cbHero.live}</p>
        <p className="cb-muted-inv md:col-span-2">{cbHero.line}</p>
      </div>

      <div className="px-[15px] pt-[10px] md:grid md:grid-cols-[1fr_2fr_1fr] md:gap-5 md:px-5 md:pt-5">
        <p className="cb-muted ml-[86px] md:col-span-2 md:col-start-2 md:ml-0 md:max-w-[793px]">{cbHero.intro}</p>
      </div>

      <h1 className="cb-display mt-[60px] px-[15px] text-[35px] leading-[1] md:mt-[229px] md:px-5 md:text-[clamp(48px,5.56vw,80px)] md:leading-[0.98]">
        {cbStatement}
      </h1>
    </>
  );
}
