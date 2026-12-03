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

const ease = [0.22, 1, 0.36, 1] as const;

function Check() {
  return (
    <span aria-hidden className="mt-[1px] grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber/15 text-amber-deep">
      <svg width="10" height="10" viewBox="0 0 10 10">
        <path d="M2 5.2 4.1 7.2 8 2.9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function Arrow({ dir = "right" }: { dir?: "right" | "left" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={dir === "left" ? "rotate-180" : ""}>
      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Modules() {
  return (
    <div>
      <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-meta">eQ modules</p>
      <ul className="flex flex-wrap gap-1.5">
        {eqModules.map((m) => (
          <li
            key={m.name}
            className={
              m.status === "live"
                ? "flex items-center gap-1.5 rounded-full bg-amber/[0.12] px-2.5 py-1 text-[12px] font-medium text-ink-2 ring-1 ring-amber-deep/35"
                : "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] text-meta ring-1 ring-ink/10"
            }
          >
            {m.status === "live" && <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_6px_#00DBDB]" aria-hidden />}
            {m.name}
            <span className="sr-only">{m.status === "live" ? "(live)" : "(coming soon)"}</span>
            {m.status === "coming" && (
              <span aria-hidden className="font-mono text-[9px] uppercase tracking-wider opacity-70">
                soon
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Segmented progress across all places; during the tour the current segment fills as a timer. */
function Progress({ index, tour, tourRunning }: { index: number; tour: TourState; tourRunning: boolean }) {
  return (
    <div className="flex flex-1 items-center gap-1" aria-hidden>
      {zoneOrder.map((id, i) => (
        <span key={id} className="relative h-1 flex-1 overflow-hidden rounded-full bg-ink/10">
          {i < index && <span className="absolute inset-0 rounded-full bg-amber-deep/45" />}
          {i === index &&
            (tour.on ? (
              <span
                key={id}
                className="tour-progress absolute inset-y-0 left-0 rounded-full bg-amber-deep"
                style={{ animationDuration: `${tourCfg.secondsPerZone}s`, animationPlayState: tourRunning ? "running" : "paused" }}
              />
            ) : (
              <span className="absolute inset-0 rounded-full bg-amber-deep" />
            ))}
        </span>
      ))}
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

  const initial = reducedMotion ? { opacity: 0 } : mobile ? { y: "100%", opacity: 1 } : { x: 40, opacity: 0, scale: 0.98 };
  const exit = reducedMotion ? { opacity: 0 } : mobile ? { y: "100%", opacity: 1 } : { x: 40, opacity: 0, scale: 0.98 };

  const card = (
    <motion.aside
      aria-labelledby={titleId}
      initial={initial}
      animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
      exit={exit}
      transition={{ duration: reducedMotion ? 0.2 : 0.55, ease, delay: reducedMotion || mobile ? 0 : 0.2 }}
      className={
        mobile
          ? "info-card pointer-events-auto absolute inset-x-0 bottom-0 z-30 flex max-h-[66svh] flex-col rounded-b-none rounded-t-[26px]"
          : "info-card pointer-events-auto relative flex max-h-full w-[440px] flex-col rounded-[26px]"
      }
    >
      {/* amber hairline accent */}
      <span aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-amber-deep/70 to-transparent" />

      {/* ---------- header: progress · counter · close ---------- */}
      <div className={`shrink-0 ${mobile ? "px-5 pt-2.5" : "px-6 pt-5"}`}>
        {mobile && <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-ink/15" aria-hidden />}
        <div className="flex items-center gap-3">
          <Progress index={index} tour={tour} tourRunning={tourRunning} />
          <span className="font-mono text-[11px] tabular-nums text-meta">
            {String(index + 1).padStart(2, "0")}
            <span className="opacity-50"> / {String(zoneOrder.length).padStart(2, "0")}</span>
          </span>
          <button
            type="button"
            onClick={onBack}
            aria-label="Close and go back to city"
            className="-mr-1.5 grid h-8 w-8 place-items-center rounded-full text-meta transition hover:bg-ink/[0.06] hover:text-ink"
          >
            <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
              <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {tour.on && (
          <div className="mt-2.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-meta">
            <span className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${tourRunning ? "animate-pulse bg-amber-deep" : "bg-meta"}`} aria-hidden />
              Guided tour
            </span>
            <span className="flex gap-3">
              <button type="button" onClick={onToggleTour} className="text-ink-2 hover:text-amber-ink">
                {tour.paused ? "▶ Resume" : "❚❚ Pause"}
              </button>
              <button type="button" onClick={onStopTour} className="hover:text-amber-ink">
                Stop
              </button>
            </span>
          </div>
        )}
      </div>

      {/* ---------- body ---------- */}
      <div
        className={`scroll-fade min-h-0 flex-1 overflow-y-auto overscroll-contain ${mobile ? "px-5 pb-6 pt-4" : "px-6 pb-7 pt-4"}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={zone.id}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -6 }}
            transition={{ duration: 0.28, ease }}
          >
            <p className="inline-flex items-center gap-2 rounded-full bg-amber/[0.12] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-amber-ink ring-1 ring-amber-deep/25">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-deep" aria-hidden />
              {zone.eyebrow}
            </p>

            <h2
              id={titleId}
              ref={headingRef}
              tabIndex={-1}
              className="mt-4 font-display text-[26px] font-light leading-[1.12] tracking-[-0.02em] text-ink outline-none focus-visible:outline-none md:text-[30px]"
            >
              <Highlight text={zone.title} highlight={zone.highlight} />
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-body">{zone.description}</p>

            <ul className="mt-5 space-y-2.5">
              {zone.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-[14px] leading-snug text-ink-2">
                  <Check />
                  {b}
                </li>
              ))}
            </ul>

            <dl className="mt-5 grid grid-cols-2 gap-2.5">
              {zone.stats.map((s) => (
                <div key={s.label} className="rounded-2xl bg-ink/[0.03] px-4 py-3.5 ring-1 ring-ink/[0.07]">
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="flex items-baseline gap-1">
                      <span className="font-display text-[30px] font-light leading-none tracking-[-0.02em] text-amber-ink tabular-nums">
                        {s.value}
                      </span>
                      {s.unit && <span className="font-mono text-[11px] uppercase text-meta">{s.unit}</span>}
                    </span>
                    <span aria-hidden className="mt-2 block text-[12.5px] leading-snug text-body">
                      {s.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            {zone.extra === "gridLimit" && (
              <div className="mt-4">
                <GridLimitChart />
              </div>
            )}
            {zone.extra === "modules" && (
              <div className="mt-5">
                <Modules />
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={zone.cta.href} className="btn-primary group">
                {zone.cta.label}
                <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                  <Arrow />
                </span>
              </a>
              <a href={links.talk} className="text-[14px] font-medium text-ink-2 underline decoration-ink/20 underline-offset-4 transition hover:text-amber-ink hover:decoration-amber-deep">
                Talk to us
              </a>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ---------- footer: city · prev · next ---------- */}
      <nav
        aria-label="Places"
        className={`flex shrink-0 items-center gap-2 border-t border-ink/[0.07] ${
          mobile ? "px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3" : "px-4 py-3"
        }`}
      >
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-medium text-body transition hover:bg-ink/[0.05] hover:text-ink"
        >
          <Arrow dir="left" /> City
        </button>
        <span className="flex-1" />
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous place"
          className="grid h-10 w-10 place-items-center rounded-full text-body ring-1 ring-ink/10 transition hover:bg-ink/[0.05] hover:text-ink"
        >
          <Arrow dir="left" />
        </button>
        <button
          type="button"
          onClick={onNext}
          className="group inline-flex h-10 items-center gap-2 rounded-full bg-ink/[0.05] pl-4 pr-3.5 text-[13.5px] ring-1 ring-ink/10 transition hover:bg-amber/15 hover:ring-amber-deep/40"
        >
          <span className="text-meta">Next</span>
          <span className="max-w-[150px] truncate font-medium text-ink">{next.name}</span>
          <span className="text-amber-deep transition-transform duration-200 group-hover:translate-x-0.5">
            <Arrow />
          </span>
        </button>
      </nav>
    </motion.aside>
  );

  if (mobile) return card;

  // Desktop: vertically centred on the right, between the menu bar and the dock.
  return (
    <div className="pointer-events-none absolute inset-y-0 right-6 z-30 flex items-center pb-[88px] pt-24 xl:right-10">{card}</div>
  );
});
