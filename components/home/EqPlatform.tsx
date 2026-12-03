import { eqPlatform } from "@/content/home";
import { eqModules } from "@/content/site";
import { Reveal } from "@/components/ui/Reveal";
import { Highlight } from "@/components/hero/Highlight";
import { EqConsole } from "./EqConsole";

/** 6 · eQ platform: copy, module chips (live lit / coming dim), CTAs and the console mock. */
export function EqPlatform() {
  const { eyebrow, title, highlight, body, modulesLabel, legend, ctas } = eqPlatform;
  return (
    <section aria-labelledby="eq-title" className="bg-page-2 px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
            <h2 id="eq-title" className="mt-4 font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-[52px]">
              <Highlight text={title} highlight={highlight} />
            </h2>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-body">{body}</p>
          </Reveal>

          <Reveal delay={0.1} className="mt-9">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-meta">◆ {modulesLabel}</p>
              <p className="flex items-center gap-4 text-[12px] text-meta">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_6px_#00DBDB]" aria-hidden />
                  {legend.live}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-ink/25" aria-hidden />
                  {legend.coming}
                </span>
              </p>
            </div>
          </Reveal>

          {/* chips light up one after another */}
          <ul className="mt-4 flex flex-wrap gap-2">
            {eqModules.map((m, i) => (
              <Reveal as="li" key={m.name} delay={0.15 + i * 0.05} y={8}>
                {m.status === "live" ? (
                  <span className="flex items-center gap-2 rounded-full bg-amber/[0.12] px-3.5 py-1.5 text-[14px] font-medium text-ink ring-1 ring-amber-deep/40">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_6px_#00DBDB]" aria-hidden />
                    {m.name}
                    <span className="sr-only"> (live)</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[14px] text-meta ring-1 ring-ink/10">
                    {m.name}
                    <span className="text-[10px] uppercase tracking-wider opacity-70">soon</span>
                  </span>
                )}
              </Reveal>
            ))}
          </ul>

          <Reveal delay={0.3} className="mt-9 flex flex-wrap items-center gap-3">
            <a href={ctas.explore.href} className="btn-primary">
              {ctas.explore.label}
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <a href={ctas.eqoo.href} className="btn-secondary">
              {ctas.eqoo.label}
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <EqConsole />
        </Reveal>
      </div>
    </section>
  );
}
