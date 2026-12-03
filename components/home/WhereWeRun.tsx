"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { whereWeRun } from "@/content/home";
import { Reveal } from "@/components/ui/Reveal";
import { Highlight } from "@/components/hero/Highlight";
import { DOTS, LABELS, MAP_H, MAP_W, project } from "./mapData";

type SiteId = (typeof whereWeRun.sites)[number]["id"];

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 7 · Where we run: Sweden & Estonia dot map; site markers pulse in on scroll; Staffanstorp highlighted. */
export function WhereWeRun() {
  const reduce = useReducedMotion() ?? false;
  const { eyebrow, title, highlight, body, countries, sites } = whereWeRun;
  const [active, setActive] = useState<SiteId | null>(null);
  const featured = sites.find((s) => "featured" in s && s.featured);
  const others = sites.filter((s) => s !== featured);

  return (
    <section aria-labelledby="where-title" className="bg-page px-5 py-24 md:px-10 md:py-32 lg:px-16">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* ---------- text + sites ---------- */}
        <div>
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ {eyebrow}</p>
            <h2 id="where-title" className="mt-4 font-display text-[36px] font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-[52px]">
              <Highlight text={title} highlight={highlight} />
            </h2>
            <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-body">{body}</p>
          </Reveal>

          {featured && "cta" in featured && (
            <Reveal delay={0.1} className="mt-9">
              <article
                onMouseEnter={() => setActive(featured.id)}
                onMouseLeave={() => setActive(null)}
                className="section-card rounded-[24px] p-6 ring-1 ring-amber-deep/45 md:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-amber/[0.12] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-amber-ink ring-1 ring-amber-deep/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-deep" aria-hidden />
                    {featured.kind}
                  </span>
                  <span className="flex items-center gap-1.5 text-[12px] text-meta">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_6px_#00DBDB]" aria-hidden />
                    Live
                  </span>
                </div>
                <h3 className="mt-4 text-[24px] font-medium tracking-[-0.02em] text-ink">{featured.name}</h3>
                <p className="text-[14px] text-meta">{featured.place}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-body">{featured.text}</p>
                <a href={featured.cta.href} className="group mt-5 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-amber-ink hover:text-ink">
                  {featured.cta.label}
                  <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                    <Arrow />
                  </span>
                </a>
              </article>
            </Reveal>
          )}

          <ul className="mt-3 divide-y divide-ink/[0.07] rounded-[20px] px-2 ring-1 ring-ink/[0.07]">
            {others.map((s, i) => (
              <Reveal as="li" key={s.id} delay={0.15 + i * 0.06} y={10}>
                <div
                  onMouseEnter={() => setActive(s.id)}
                  onMouseLeave={() => setActive(null)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors ${
                    active === s.id ? "bg-ink/[0.04]" : ""
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-amber-deep/80" aria-hidden />
                    <span className="text-[14.5px] text-ink">
                      {s.name} <span className="text-meta">· {s.place}</span>
                    </span>
                  </span>
                  <span className="rounded-full px-2.5 py-0.5 text-[12px] text-body ring-1 ring-ink/10">{s.kind}</span>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* ---------- map ---------- */}
        <Reveal delay={0.1}>
          <figure className="section-card relative overflow-hidden rounded-[28px] p-4 md:p-6">
            <svg
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              className="mx-auto block h-auto w-full max-w-[460px]"
              role="img"
              aria-label={`Map of ${countries.se} and ${countries.ee} with ${sites.length} sites, including the Staffanstorp reference site in southern Sweden.`}
            >
              {/* country dots */}
              <g className="fill-ink/[0.16]">
                {DOTS.se.map(([x, y], i) => (
                  <circle key={`se${i}`} cx={x} cy={y} r={1.7} />
                ))}
                {DOTS.ee.map(([x, y], i) => (
                  <circle key={`ee${i}`} cx={x} cy={y} r={1.7} />
                ))}
              </g>
              <text x={LABELS.se[0]} y={LABELS.se[1]} className="fill-meta" fontSize="11" letterSpacing="2.5" fontWeight="600">
                {countries.se.toUpperCase()}
              </text>
              <text x={LABELS.ee[0]} y={LABELS.ee[1] - 40} textAnchor="middle" className="fill-meta" fontSize="11" letterSpacing="2.5" fontWeight="600">
                {countries.ee.toUpperCase()}
              </text>

              {/* site markers pulse in one after another */}
              {sites.map((s, i) => {
                const [x, y] = project(s.lon, s.lat);
                const isFeatured = "featured" in s && s.featured;
                const on = active === s.id;
                return (
                  <motion.g
                    key={s.id}
                    initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.2 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.4 + i * 0.22, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }}
                    onMouseEnter={() => setActive(s.id)}
                    onMouseLeave={() => setActive(null)}
                  >
                    {/* pulse ring */}
                    {!reduce && (
                      <motion.circle
                        cx={x}
                        cy={y}
                        r={isFeatured ? 10 : 7}
                        className="fill-none stroke-amber-deep"
                        strokeWidth="1.5"
                        initial={{ opacity: 0.7, scale: 1 }}
                        animate={{ opacity: 0, scale: 2.4 }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: i * 0.3 }}
                        style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }}
                      />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={(isFeatured ? 7 : 5) + (on ? 2 : 0)}
                      className={isFeatured ? "fill-amber-deep" : "fill-amber-deep/80"}
                      style={{ transition: "r 0.25s" }}
                    />
                    <circle cx={x} cy={y} r={isFeatured ? 2.6 : 1.8} className="fill-page" />
                    {(isFeatured || on) &&
                      (() => {
                        const label = isFeatured ? s.name : s.place;
                        const w = label.length * 7 + 22;
                        // labels near the right edge go on the left of the marker
                        const lx = x + 12 + w > MAP_W - 4 ? x - 12 - w : x + 12;
                        return (
                          <g>
                            <rect x={lx} y={y - 13} width={w} height="26" rx="13" className={isFeatured ? "fill-amber-deep" : "fill-ink"} />
                            <text x={lx + 11} y={y + 4.5} fontSize="12.5" fontWeight="600" className={isFeatured ? "fill-[#1a1206]" : "fill-page"}>
                              {label}
                            </text>
                          </g>
                        );
                      })()}
                  </motion.g>
                );
              })}
            </svg>
            <figcaption className="mt-2 text-center text-[12px] text-meta">Simplified map. Sites shown approximately.</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
