"use client";

import { forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { zoneById, zoneOrder, nextZone, type Zone } from "@/content/zones";
import { eqModules, links, tour as tourCfg } from "@/content/site";
import { Highlight } from "./Highlight";
import { GridLimitChart } from "./GridLimitChart";

export interface TourState {
  on: boolean;
  paused: boolean;
}

interface Props {
  zone: Zone;
  mobile: boolean;
  reducedMotion: boolean;
  tour: TourState;
  tourRunning: boolean;
  onBack: () => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleTour: () => void;
  onStopTour: () => void;
}

function Modules() {
  return (
    <div>
      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-meta">◆ eQ modules</p>
      <ul className="flex flex-wrap gap-1.5">
        {eqModules.map((m) => (
          <li
            key={m.name}
            className={
              m.status === "live"
                ? "flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/[0.07] px-2.5 py-1 text-[12px] text-ink-2"
                : "flex items-center gap-1.5 rounded-full border border-white/8 px-2.5 py-1 text-[12px] text-meta/70"
            }
          >
            {m.status === "live" ? (
              <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_6px_#00DBDB]" aria-hidden />
            ) : null}
            {m.name}
            <span className="sr-only">{m.status === "live" ? "(live)" : "(coming soon)"}</span>
            {m.status === "coming" && (
              <span aria-hidden className="font-mono text-[9px] uppercase tracking-wider text-meta/60">
                soon
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export const ExplainerPanel = forwardRef<HTMLHeadingElement, Props>(function ExplainerPanel(
  { zone, mobile, reducedMotion, tour, tourRunning, onBack, onNext, onPrev, onToggleTour, onStopTour },
  headingRef,
) {
  const index = zoneOrder.indexOf(zone.id);
  const next = zoneById[nextZone(zone.id)];
  const titleId = `zone-title-${zone.id}`;

  const initial = reducedMotion ? { opacity: 0 } : mobile ? { y: "100%", opacity: 1 } : { x: 48, opacity: 0 };
  const exit = reducedMotion ? { opacity: 0 } : mobile ? { y: "100%", opacity: 1 } : { x: 48, opacity: 0 };

  return (
    <motion.aside
      aria-labelledby={titleId}
      initial={initial}
      animate={{ x: 0, y: 0, opacity: 1 }}
      exit={exit}
      transition={{ duration: reducedMotion ? 0.2 : 0.55, ease: [0.22, 1, 0.36, 1], delay: reducedMotion || mobile ? 0 : 0.25 }}
      className={
        mobile
          ? "glass absolute inset-x-0 bottom-0 z-30 max-h-[64svh] overflow-y-auto rounded-b-none rounded-t-[24px] px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3"
          : "glass absolute bottom-6 right-6 top-24 z-30 flex w-[420px] flex-col overflow-y-auto px-7 py-6 xl:right-10"
      }
    >
      {mobile && <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" aria-hidden />}

      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber">◆ {zone.eyebrow}</p>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] tabular-nums text-meta">
            {String(index + 1).padStart(2, "0")} / {String(zoneOrder.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={onBack}
            aria-label="Close and go back to city"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-body transition hover:border-white/25 hover:text-white"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
              <path d="M1 1l10 10M11 1 1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={zone.id}
          initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reducedMotion ? 0 : -6 }}
          transition={{ duration: 0.28 }}
          className="flex flex-1 flex-col"
        >
          <h2
            id={titleId}
            ref={headingRef}
            tabIndex={-1}
            className="mt-4 font-display text-[26px] font-light leading-[1.15] tracking-[-0.015em] text-white outline-none focus-visible:outline-none md:text-[30px]"
          >
            <Highlight text={zone.title} highlight={zone.highlight} />
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-body md:text-[15px]">{zone.description}</p>

          <ul className="mt-5 space-y-2.5">
            {zone.bullets.map((b) => (
              <li key={b} className="flex items-start gap-3 text-[14px] text-ink-2">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-amber" aria-hidden />
                {b}
              </li>
            ))}
          </ul>

          <dl className="mt-6 grid grid-cols-2 gap-3">
            {zone.stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="font-display text-[28px] font-light leading-none text-amber tabular-nums">
                    {s.value}
                  </span>
                  {s.unit && <span className="ml-1 font-mono text-[12px] text-amber/80">{s.unit}</span>}
                  <span aria-hidden className="mt-1.5 block text-[12px] leading-snug text-meta">
                    {s.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          {zone.extra === "gridLimit" && (
            <div className="mt-5">
              <GridLimitChart />
            </div>
          )}
          {zone.extra === "modules" && (
            <div className="mt-5">
              <Modules />
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a href={zone.cta.href} className="btn-primary">
              {zone.cta.label}
            </a>
            {zone.extra === "modules" && (
              <a href={links.talk} className="btn-secondary">
                Talk to us
              </a>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {tour.on && (
        <div className="mt-6">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              key={zone.id}
              className="tour-progress h-full bg-amber"
              style={{
                animationDuration: `${tourCfg.secondsPerZone}s`,
                animationPlayState: tourRunning ? "running" : "paused",
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-meta">
            <span>Guided tour</span>
            <span className="flex gap-3">
              <button type="button" onClick={onToggleTour} className="text-ink-2 hover:text-amber">
                {tour.paused ? "▶ Resume" : "❚❚ Pause"}
              </button>
              <button type="button" onClick={onStopTour} className="hover:text-amber">
                Stop
              </button>
            </span>
          </div>
        </div>
      )}

      <nav
        aria-label="Places"
        className={`mt-6 flex items-center justify-between gap-2 border-t border-white/8 pt-4 text-[14px] ${
          mobile ? "sticky -bottom-5 -mx-5 bg-[#0d1319]/95 px-5 pb-5 backdrop-blur-xl" : ""
        }`}
      >
        <button type="button" onClick={onBack} className="text-body transition hover:text-white">
          ← Back to city
        </button>
        <span className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous place"
            className="grid h-8 w-8 place-items-center rounded-full text-body hover:text-white"
          >
            ‹
          </button>
          <button type="button" onClick={onNext} className="font-medium text-amber transition hover:text-white">
            Next place → <span className="sr-only">{next.name}</span>
          </button>
        </span>
      </nav>
    </motion.aside>
  );
});
