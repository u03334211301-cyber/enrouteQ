"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { hero, tour as tourCfg } from "@/content/site";
import { isZoneId, nextZone, zoneById, zoneOrder, type ZoneId } from "@/content/zones";
import { detectWebGL, useMediaQuery } from "@/lib/hooks";
import { Highlight } from "./Highlight";
import { ExplainerPanel, type TourState } from "./ExplainerPanel";
import { ZoneDock } from "./ZoneDock";
import { HeroLoader } from "./HeroLoader";
import { FallbackCity } from "./FallbackCity";

const CityScene = dynamic(() => import("./scene/CityScene"), { ssr: false });

function writeHash(id: ZoneId | null) {
  const url = id ? `#${id}` : window.location.pathname + window.location.search;
  window.history.replaceState(window.history.state, "", url);
}

/**
 * The interactive "virtual city" hero. Owns all state (open place, hover, tour,
 * visibility) and renders: 3D stage (or static fallback) · hero copy · explainer panel ·
 * dock · loader. Real HTML text everywhere, so copy is indexable and accessible.
 */
export function CityHero() {
  const reducedMotion = useReducedMotion() ?? false;
  const mobile = useMediaQuery("(max-width: 767px)");
  const coarse = useMediaQuery("(pointer: coarse)");

  const [webgl, setWebgl] = useState<"unknown" | "yes" | "no">("unknown");
  const [sceneReady, setSceneReady] = useState(false);
  const [activeId, setActiveId] = useState<ZoneId | null>(null);
  const [hoveredId, setHoveredId] = useState<ZoneId | null>(null);
  const [tour, setTour] = useState<TourState>({ on: false, paused: false });
  const [inView, setInView] = useState(true);
  // Reduced motion: the scene cuts to the next shot behind a quick cross-fade veil.
  const [sceneId, setSceneId] = useState<ZoneId | null>(null);
  const [veil, setVeil] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const chips = useRef(new Map<ZoneId, HTMLButtonElement>());
  const activeRef = useRef<ZoneId | null>(null);
  const lastActive = useRef<ZoneId | null>(null);
  const autoAdvance = useRef(false);
  const inViewRef = useRef(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client capability check
    setWebgl(detectWebGL() ? "yes" : "no");
  }, []);

  const ready = webgl === "no" || (webgl === "yes" && sceneReady);

  /* ---------- core actions ---------- */

  const open = useCallback((id: ZoneId, opts: { fromTour?: boolean } = {}) => {
    if (!opts.fromTour) setTour((t) => (t.on ? { on: false, paused: false } : t));
    if (activeRef.current === null) {
      const el = document.activeElement as HTMLElement | null;
      openerRef.current = el && el !== document.body ? el : null;
    }
    autoAdvance.current = !!opts.fromTour;
    activeRef.current = id;
    setActiveId(id);
    writeHash(id);
  }, []);

  const back = useCallback(() => {
    if (activeRef.current) lastActive.current = activeRef.current;
    activeRef.current = null;
    setTour({ on: false, paused: false });
    setActiveId(null);
    writeHash(null);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      const cur = activeRef.current;
      open(cur ? nextZone(cur, dir) : zoneOrder[0]);
    },
    [open],
  );

  const startTour = useCallback(() => {
    setTour({ on: true, paused: false });
    open(zoneOrder[0], { fromTour: true });
    autoAdvance.current = false; // first stop: move focus into the panel
  }, [open]);

  const setHovered = useCallback((id: ZoneId | null) => setHoveredId(id), []);
  const select = useCallback((id: ZoneId) => open(id), [open]);

  /* ---------- reduced-motion cross-fade ---------- */

  useEffect(() => {
    if (!reducedMotion || sceneId === activeId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- drives a timed veil
    setVeil(true);
    const t = setTimeout(() => setSceneId(activeId), 220);
    return () => clearTimeout(t);
  }, [activeId, reducedMotion, sceneId]);

  useEffect(() => {
    if (!veil || sceneId !== activeId) return;
    const t = setTimeout(() => setVeil(false), 90);
    return () => clearTimeout(t);
  }, [veil, sceneId, activeId]);

  const shownId = reducedMotion ? sceneId : activeId;

  /* ---------- focus management ---------- */

  useEffect(() => {
    if (activeId) {
      if (autoAdvance.current) return; // don't yank focus during the auto tour
      const r = requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(r);
    }
    // closed: return focus to where it came from (or the place's dock chip)
    const target =
      (openerRef.current && document.contains(openerRef.current) ? openerRef.current : null) ??
      (lastActive.current ? chips.current.get(lastActive.current) : null);
    if (target && sectionRef.current?.contains(document.activeElement ?? null) !== false) {
      target.focus({ preventScroll: true });
    }
    openerRef.current = null;
  }, [activeId]);

  /* ---------- guided tour timer ---------- */

  const tourRemaining = useRef(tourCfg.secondsPerZone * 1000);
  const tourZone = useRef<ZoneId | null>(null);
  const tourRunning = tour.on && !tour.paused && inView;

  useEffect(() => {
    if (!tour.on) {
      tourZone.current = null;
      return;
    }
    if (tourZone.current !== activeId) {
      tourZone.current = activeId;
      tourRemaining.current = tourCfg.secondsPerZone * 1000;
    }
    if (!tourRunning || !activeId) return;
    const started = performance.now();
    const id = window.setTimeout(() => {
      const i = zoneOrder.indexOf(activeId);
      if (i === zoneOrder.length - 1) back();
      else open(zoneOrder[i + 1], { fromTour: true });
    }, tourRemaining.current);
    return () => {
      clearTimeout(id);
      tourRemaining.current -= performance.now() - started;
    };
  }, [tour.on, tourRunning, activeId, open, back]);

  /* ---------- deep links ---------- */

  useEffect(() => {
    const fromHash = (scroll: boolean) => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (isZoneId(h)) {
        open(h);
        if (scroll) sectionRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    };
    fromHash(false);
    const onHash = () => fromHash(true);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [open, reducedMotion]);

  /* ---------- keyboard: Esc / arrows while a place is open ---------- */

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!activeRef.current || !inViewRef.current || e.defaultPrevented) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      if (e.key === "Escape") {
        e.preventDefault();
        back();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, step]);

  /* ---------- pause everything when the hero is off-screen ---------- */

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      inViewRef.current = entry.isIntersecting;
      setInView(entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const activeZone = activeId ? zoneById[activeId] : null;
  const showDock = !(mobile && activeId);

  return (
    <section
      ref={sectionRef}
      id="city"
      aria-label="The enrouteQ energy district"
      className="relative isolate h-[100svh] min-h-[620px] w-full overflow-hidden bg-page"
    >
      {/* ---------- stage ---------- */}
      <div className="absolute inset-0">
        {webgl === "yes" && (
          <CityScene
            activeId={shownId}
            hoveredId={hoveredId}
            setHovered={setHovered}
            select={select}
            reducedMotion={reducedMotion}
            mobile={mobile}
            running={inView}
            onReady={() => setSceneReady(true)}
          />
        )}
        {webgl === "no" && (
          <FallbackCity activeId={activeId} hoveredId={hoveredId} onSelect={select} onHover={setHovered} />
        )}
      </div>

      <AnimatePresence>{!ready && <HeroLoader key="loader" />}</AnimatePresence>

      {/* readability scrims */}
      <div
        className={`hero-scrim pointer-events-none absolute inset-0 z-[11] transition-opacity duration-700 ${activeId ? "opacity-0" : "opacity-100"}`}
        aria-hidden
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 z-[12] bg-page transition-opacity duration-200 ${veil ? "opacity-100" : "opacity-0"}`}
      />

      {/* ---------- hero copy (overview) ---------- */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 px-5 pt-24 md:px-10 md:pt-0 lg:px-16 md:absolute md:inset-y-0 md:flex md:items-center"
        animate={{ opacity: activeId ? 0 : 1, x: activeId && !reducedMotion ? -24 : 0 }}
        transition={{ duration: reducedMotion ? 0.15 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        inert={!!activeId}
        aria-hidden={!!activeId}
      >
        <div className="max-w-[560px] md:pt-10">
          <p className="font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.16em] text-amber-ink md:text-[11.5px]">
            ◆ {hero.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-[34px] font-light leading-[1.06] tracking-[-0.025em] text-ink sm:text-[44px] md:mt-6 md:text-[56px] xl:text-[64px]">
            <Highlight text={hero.headline} highlight={hero.highlight} />
          </h1>
          <p className="mt-4 text-[16px] text-body md:mt-6 md:text-[19px]">{hero.sub}</p>
          <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3 md:mt-9">
            <a href={hero.primaryCta.href} className="btn-primary">
              {hero.primaryCta.label}
            </a>
            <a href={hero.secondaryCta.href} className="btn-secondary">
              {hero.secondaryCta.label}
            </a>
            <button type="button" onClick={startTour} className="btn-ghost hidden sm:inline-flex">
              <svg width="9" height="10" viewBox="0 0 9 10" aria-hidden>
                <path d="M0 0l9 5-9 5z" fill="currentColor" />
              </svg>
              {hero.tourLabel}
            </button>
          </div>
          <p className="mt-6 hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-meta md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_8px_#00DBDB]" aria-hidden />
            {coarse ? hero.hintTouch : hero.hint}
          </p>
        </div>
      </motion.div>

      {/* ---------- explainer panel ---------- */}
      <AnimatePresence>
        {activeZone && (
          <ExplainerPanel
            key="panel"
            ref={headingRef}
            zone={activeZone}
            mobile={mobile}
            reducedMotion={reducedMotion}
            tour={tour}
            tourRunning={tourRunning}
            onBack={back}
            onNext={() => step(1)}
            onPrev={() => step(-1)}
            onToggleTour={() => setTour((t) => ({ ...t, paused: !t.paused }))}
            onStopTour={() => setTour({ on: false, paused: false })}
          />
        )}
      </AnimatePresence>

      {/* ---------- dock ---------- */}
      {showDock && (
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-3 md:bottom-6 ${
            activeId ? "md:justify-start md:pl-10 lg:pl-16" : ""
          }`}
        >
          <ZoneDock
            activeId={activeId}
            hoveredId={hoveredId}
            onSelect={select}
            onHover={setHovered}
            onTour={startTour}
            touring={tour.on}
            chipRef={(id, el) => {
              if (el) chips.current.set(id, el);
              else chips.current.delete(id);
            }}
          />
        </div>
      )}

      {/* scroll cue */}
      {!activeId && (
        <a
          href="#explore"
          className="absolute bottom-24 left-1/2 z-20 hidden -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.2em] text-meta transition hover:text-ink md:block lg:left-16 lg:translate-x-0"
        >
          Scroll ↓
        </a>
      )}
    </section>
  );
}
