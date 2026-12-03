import { partners } from "@/content/home";
import { Reveal } from "@/components/ui/Reveal";

/** Simple geometric marks so placeholder tiles don't all look identical. */
function PlaceholderMark({ i }: { i: number }) {
  const shapes = [
    <circle key="c" cx="10" cy="10" r="7" />,
    <rect key="s" x="3.5" y="3.5" width="13" height="13" rx="3" />,
    <path key="t" d="M10 3 17 16H3Z" />,
    <path key="d" d="M10 2.5 17.5 10 10 17.5 2.5 10Z" />,
  ];
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden className="shrink-0 fill-none stroke-current" strokeWidth="1.6">
      {shapes[i % shapes.length]}
    </svg>
  );
}

function Logo({ name, logo, i }: { name: string; logo?: string; i: number }) {
  return (
    <li className="partner-tile flex h-[60px] w-[156px] shrink-0 items-center justify-center rounded-2xl px-4 md:h-[72px] md:w-[200px] md:px-6">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- partner SVGs, any size
        <img src={logo} alt={name} className="max-h-8 w-auto max-w-[140px] object-contain" />
      ) : (
        <span className="flex items-center gap-2.5 text-meta">
          <PlaceholderMark i={i} />
          <span className="font-display text-[17px] font-medium tracking-[-0.01em]">{name}</span>
        </span>
      )}
    </li>
  );
}

/**
 * 2 · Partners: a slow, continuous logo marquee. Pauses on hover/focus; with
 * prefers-reduced-motion it becomes a static, centred row. Logos in content/home.ts.
 */
export function Partners() {
  const { eyebrow, title, logos } = partners;
  return (
    <section aria-labelledby="partners-title" className="bg-page-2 pb-20 md:pb-24">
      <Reveal className="mx-auto max-w-6xl px-5 md:px-10 lg:px-16 xl:px-0">
        <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
            <h2 id="partners-title" className="mt-3 font-display text-[24px] font-light leading-snug tracking-[-0.02em] text-ink md:text-[28px]">
              {title}
            </h2>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.1} className="marquee mt-10" y={0}>
        <div className="marquee-inner">
          <ul className="marquee-track" aria-label="Partner companies">
            {logos.map((l, i) => (
              <Logo key={l.name} name={l.name} logo={l.logo} i={i} />
            ))}
          </ul>
          {/* second copy makes the loop seamless; hidden from screen readers */}
          <ul className="marquee-track marquee-copy" aria-hidden>
            {logos.map((l, i) => (
              <Logo key={l.name} name={l.name} logo={l.logo} i={i} />
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
