import { howYouPay } from "@/content/home";
import { Reveal } from "@/components/ui/Reveal";
import { Highlight } from "@/components/hero/Highlight";
import { ArtPanel, PayArt } from "./CardArt";

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 9 · How you pay: We finance it vs You finance it, and "energy included either way". */
export function HowYouPay() {
  const { eyebrow, title, highlight, rowLabels, options, either } = howYouPay;
  const rows = ["upfront", "monthly", "owner", "fit"] as const;
  return (
    <section aria-labelledby="pay-title" className="bg-page px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
          <h2 id="pay-title" className="mt-4 font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-[52px]">
            <Highlight text={title} highlight={highlight} />
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2">
          {options.map((o, i) => (
            <Reveal key={o.id} delay={i * 0.12} className="h-full">
              <article className={`section-card flex h-full flex-col rounded-[28px] p-7 md:p-9 ${i === 0 ? "ring-1 ring-amber-deep/40" : ""}`}>
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-full text-[14px] font-semibold ${
                      i === 0 ? "bg-amber-deep text-[#1a1206]" : "text-ink ring-1 ring-ink/20"
                    }`}
                    aria-hidden
                  >
                    {o.letter}
                  </span>
                  <h3 className="text-[15px] font-medium uppercase tracking-[0.14em] text-ink-2">{o.name}</h3>
                </div>

                <p className="mt-6 font-display text-[34px] font-light leading-tight tracking-[-0.03em] text-ink md:text-[40px]">{o.promise}</p>

                <ArtPanel className="mt-6 h-[120px] px-4 py-3">
                  <PayArt id={o.id} />
                </ArtPanel>

                <dl className="mt-7 divide-y divide-ink/[0.07] border-y border-ink/[0.07]">
                  {rows.map((r) => (
                    <div key={r} className="grid grid-cols-[120px_1fr] gap-4 py-3.5 md:grid-cols-[140px_1fr]">
                      <dt className="text-[13px] text-meta">{rowLabels[r]}</dt>
                      <dd className="text-[14.5px] leading-snug text-ink-2">{o[r]}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-auto pt-8">
                  <a href={o.cta.href} className={`${i === 0 ? "btn-primary" : "btn-secondary"} group`}>
                    {o.cta.label}
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                      <Arrow />
                    </span>
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* either way */}
        <Reveal delay={0.25} className="mt-5">
          <p className="section-card flex flex-col items-center justify-center gap-3 rounded-[22px] px-6 py-6 text-center sm:flex-row sm:gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber/15 text-amber-deep ring-1 ring-amber-deep/30" aria-hidden>
              <svg width="16" height="16" viewBox="0 0 16 16">
                <path d="M9.5 1.5 3.5 9h4l-1 5.5L12.5 7h-4Z" fill="currentColor" />
              </svg>
            </span>
            <span className="text-[19px] font-light tracking-[-0.01em] text-ink md:text-[22px]">{either}</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
