import { problem } from "@/content/home";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollWords } from "@/components/ui/ScrollWords";
import { Highlight } from "@/components/hero/Highlight";
import { GridLimitDraw } from "./GridLimitDraw";
import { ArtPanel, ProblemArt } from "./CardArt";

/** 4 · The problem: three numbered problems, then the animated grid-limit chart. */
export function Problem() {
  const { eyebrow, title, highlight, items, chart, answer } = problem;
  return (
    <section aria-labelledby="problem-title" className="bg-page-2 px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
          <h2
            id="problem-title"
            className="mt-4 max-w-4xl font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-[56px]"
          >
            <Highlight text={title} highlight={highlight} />
          </h2>
        </Reveal>

        {/* three numbered problems */}
        <ol className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-5">
          {items.map((p, i) => (
            <Reveal as="li" key={p.number} delay={i * 0.1} className="problem-item flex flex-col rounded-[24px] p-3">
              <ArtPanel className="h-[132px] px-3 py-3">
                <ProblemArt index={i} />
              </ArtPanel>
              <div className="px-4 pb-4 pt-6">
              <span className="font-display text-[36px] font-light leading-none tracking-[-0.04em] text-amber-ink tabular-nums">
                {p.number}
              </span>
              <h3 className="mt-4 text-[19px] font-medium leading-snug tracking-[-0.01em] text-ink">{p.title}</h3>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-body">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        {/* grid-limit chart */}
        <Reveal delay={0.1} className="mt-5">
          <figure className="problem-chart rounded-[28px] p-6 md:p-9">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-meta">◆ {chart.eyebrow}</p>
                <p className="mt-2 font-display text-[24px] font-light tracking-[-0.02em] text-ink md:text-[28px]">{chart.title}</p>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-body" aria-label="Legend">
                <li className="flex items-center gap-2">
                  <span className="h-[3px] w-6 rounded-full bg-ink/45" aria-hidden />
                  {chart.unmanaged}
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-[3px] w-6 rounded-full bg-amber-deep" aria-hidden />
                  {chart.managed}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-6 border-t-[1.5px] border-dashed border-amber-deep" aria-hidden />
                  Grid limit
                </li>
              </ul>
            </div>
            {/* phones: keep the chart legible and let it scroll sideways */}
            <div className="no-scrollbar -mx-6 mt-6 overflow-x-auto px-6 md:mx-0 md:mt-8 md:overflow-visible md:px-0">
              <div className="min-w-[640px] md:min-w-0">
                <GridLimitDraw />
              </div>
            </div>
            <figcaption className="mt-4 text-[13px] leading-relaxed text-meta">{chart.caption}</figcaption>
          </figure>
        </Reveal>

        <ScrollWords
          text={answer.lead}
          accent={answer.emphasis}
          className="mx-auto mt-16 max-w-4xl text-center font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:mt-24 md:text-[64px]"
        />
      </div>
    </section>
  );
}
