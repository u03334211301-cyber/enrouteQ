import { whatYouGet } from "@/content/home";
import { Reveal } from "@/components/ui/Reveal";
import { Highlight } from "@/components/hero/Highlight";
import { ArtPanel, PackageArt } from "./CardArt";

function Tick() {
  return (
    <span aria-hidden className="mt-[3px] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-amber/15 text-amber-deep">
      <svg width="8" height="8" viewBox="0 0 10 10">
        <path d="M2 5.2 4.1 7.2 8 2.9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** 5 · What you get — "One package. One partner.": three cards that reveal one after another. */
export function WhatYouGet() {
  const { eyebrow, title, highlight, cards, summary } = whatYouGet;
  return (
    <section aria-labelledby="get-title" className="bg-page px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
          <h2 id="get-title" className="mt-4 font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-[56px]">
            <Highlight text={title} highlight={highlight} />
          </h2>
        </Reveal>

        <ol className="relative mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-5">
          {cards.map((c, i) => (
            <Reveal as="li" key={c.id} delay={0.15 + i * 0.18} className="relative">
              <article className="section-card flex h-full flex-col rounded-[26px] p-3">
                <ArtPanel className="h-[150px] px-3 py-3">
                  <PackageArt id={c.id} />
                </ArtPanel>
                <div className="flex flex-1 flex-col px-4 pb-5 pt-6 md:px-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[24px] font-medium tracking-[-0.02em] text-ink">{c.title}</h3>
                  <span className="font-mono text-[12px] tabular-nums text-meta">{c.number}</span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-body">{c.lead}</p>
                <ul className="mt-6 space-y-2.5 border-t border-ink/[0.07] pt-6">
                  {c.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-[14px] leading-snug text-ink-2">
                      <Tick />
                      {p}
                    </li>
                  ))}
                </ul>
                </div>
              </article>

              {/* connector to the next card (desktop): it's one continuous package */}
              {i < cards.length - 1 && (
                <span
                  aria-hidden
                  className="absolute -right-[18px] top-[86px] z-10 hidden h-6 w-6 place-items-center rounded-full bg-page text-amber-deep ring-1 ring-amber-deep/40 md:grid"
                >
                  <svg width="10" height="10" viewBox="0 0 12 12">
                    <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </Reveal>
          ))}
        </ol>

        <Reveal delay={0.7} className="mt-8 flex justify-center">
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-full px-6 py-3 text-[14px] font-medium text-ink-2 ring-1 ring-ink/10">
            {summary.map((s, i) => (
              <li key={s} className="flex items-center gap-6">
                {i > 0 && <span aria-hidden className="h-1 w-1 rotate-45 bg-amber-deep" />}
                {s}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
