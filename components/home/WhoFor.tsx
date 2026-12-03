import { whoFor } from "@/content/home";
import { Reveal } from "@/components/ui/Reveal";
import { Highlight } from "@/components/hero/Highlight";
import { PhotoStack, type StackItem } from "@/components/ui/PhotoStack";

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 3 · Who it's for — "Two things.": electric depots and battery sites as two full-screen
 * photo cards that stack while you scroll, then the public-tender line.
 */
export function WhoFor() {
  const { eyebrow, title, cards, tender } = whoFor;

  const items: StackItem[] = cards.map((c) => ({
    id: c.id,
    photo: c.photo,
    kicker: c.name,
    content: (
      <div className="max-w-3xl">
        <h3 className="font-display text-[clamp(34px,5.2vw,76px)] font-light leading-[1.02] tracking-[-0.035em] text-white [&_span]:text-amber">
          <Highlight text={c.headline} highlight={c.highlight} />
        </h3>
        <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/80 md:mt-5 md:text-[19px]">{c.body}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-8">
          <a href={c.cta.href} className="btn-primary group/cta">
            {c.cta.label}
            <span className="transition-transform duration-200 group-hover/cta:translate-x-0.5">
              <Arrow />
            </span>
          </a>
          <ul className="flex flex-wrap gap-2" aria-label="For">
            {c.tags.map((t) => (
              <li key={t} className="rounded-full bg-white/10 px-3 py-1 text-[12.5px] text-white/85 ring-1 ring-white/20 backdrop-blur-sm">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    ),
  }));

  return (
    <section aria-labelledby="who-title" className="bg-page">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-24 md:px-10 md:pb-14 md:pt-32 lg:px-16">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
          <h2 id="who-title" className="mt-4 font-display text-[40px] font-light leading-none tracking-[-0.03em] text-ink md:text-[64px]">
            {title}
          </h2>
        </Reveal>
      </div>

      <PhotoStack items={items} className="bg-page" />

      <div className="px-5 pb-24 pt-10 md:px-10 md:pb-32 md:pt-14 lg:px-16">
        <Reveal className="flex justify-center">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full px-5 py-3 text-center text-[14.5px] text-body ring-1 ring-ink/10">
            {tender.lead}{" "}
            <a href={tender.href} className="group inline-flex items-center gap-1.5 font-medium text-amber-ink hover:text-ink">
              {tender.link}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                <Arrow />
              </span>
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
