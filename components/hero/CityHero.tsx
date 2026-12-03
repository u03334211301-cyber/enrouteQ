"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { hero, tour as tourCfg } from "@/content/site";
import { isZoneId, nextZone, zoneById, zoneOrder, type ZoneId } from "@/content/zones";
import { detectWebGL, useMediaQuery } from "@/lib/hooks";
import { useThemeMode } from "@/lib/theme";
import { applySceneTheme } from "./scene/palette";
import { Highlight } from "./Highlight";
import { ExplainerPanel, type TourState } from "./ExplainerPanel";
import { ZoneDock } from "./ZoneDock";
import { HeroLoader } from "./HeroLoader";
import { FallbackCity } from "./FallbackCity";

const CityScene = dynamic(() => import("./scene/CityScene"), { ssr: false });

/** Scroll steps: 0 = city overview, 1..N = each place in zoneOrder. */
const STEPS = zoneOrder.length + 1;

function writeHash(id: ZoneId | null) {
  const url = id ? `#${id}` : window.location.pathname + window.location.search;
  if (id ? window.location.hash === url : !window.location.hash) return;
  window.history.replaceState(window.history.state, "", url);
}

const stepOf = (id: ZoneId | null) => (id ? zoneOrder.indexOf(id) + 1 : 0);
const idOf = (step: number): ZoneId | null => (step <= 0 ? null : zoneOrder[Math.min(step, STEPS - 1) - 1]);

/**
 * The interactive "virtual city" hero, driven by scroll.
 *
 * The section is STEPS screens tall; the 3D stage is pinned (position: sticky) while you
 * scroll through it. Each screen of scroll is one step: overview → depot → charging →
 * solar → battery → grid → eQ → wash. The camera flies to each place and its panel
 * slides in. After the last place the page scrolls on normally (never trapped).
 *
 * Scroll position is the single source of truth: clicks, the dock, Next/Back, arrow keys,
 * the guided tour and #hash links all just scroll to the right step.
 */
export function CityHero() {
  const reducedMotion = useReducedMotion() ?? false;
  const mobile = useMediaQuery("(max-width: 767px)");
  const coarse = useMediaQuery("(pointer: coarse)");
  const themeMode = useThemeMode();
  // The 3D scene reads its colours from the active scene theme; switch it before rendering
  // and remount the scene (key) so every material is rebuilt in the new palette.
  applySceneTheme(themeMode);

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
  const railRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const chips = useRef(new Map<ZoneId, HTMLButtonElement>());
  const activeRef = useRef<ZoneId | null>(null);
  const lastActive = useRef<ZoneId | null>(null);
  /** Move keyboard focus into the panel on the next open (set for clicks/keys, not scroll). */
  const focusIntent = useRef(false);
  /** Return focus to the place's dock chip on the next close. */
  const restoreIntent = useRef(false);
  /** While a programmatic scroll runs, hold the target step (ignore steps passed on the way). */
  const lock = useRef<{ step: number; until: number } | null>(null);
  const inViewRef = useRef(true);
  const tourRef = useRef(tour);
  useEffect(() => {
    tourRef.current = tour;
  }, [tour]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client capability check
    setWebgl(detectWebGL() ? "yes" : "no");
  }, []);

  const ready = webgl === "no" || (webgl === "yes" && sceneReady);

  /* ---------- scroll geometry ---------- */

  const stepTop = useCallback((step: number) => {
    const el = sectionRef.current;
    if (!el) return 0;
    const top = el.getBoundingClientRect().top + window.scrollY;
    return top + step * window.innerHeight;
  }, []);

  const applyStep = useCallback((step: number) => {
    const id = idOf(step);
    if (id === activeRef.current) return;
    if (activeRef.current) lastActive.current = activeRef.current;
    activeRef.current = id;
    setActiveId(id);
    writeHash(id);
  }, []);

  const scrollToStep = useCallback(
    (step: number, instant = false) => {
      const s = Math.max(0, Math.min(STEPS - 1, step));
      lock.current = { step: s, until: performance.now() + 1600 };
      applyStep(s);
      window.scrollTo({ top: stepTop(s), behavior: instant || reducedMotion ? "auto" : "smooth" });
    },
    [applyStep, stepTop, reducedMotion],
  );

  // Scroll → step (and progress rail).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const vh = window.innerHeight;
      const raw = (window.scrollY - (el.getBoundingClientRect().top + window.scrollY)) / vh;
      railRef.current?.style.setProperty("--p", String(Math.max(0, Math.min(1, raw / (STEPS - 1)))));
      const past = raw > STEPS - 0.4; // scrolled beyond the city into the rest of the page
      const step = Math.max(0, Math.min(STEPS - 1, Math.round(raw)));
      const l = lock.current;
      if (l) {
        const arrived = Math.abs(window.scrollY - stepTop(l.step)) < 4;
        if (arrived || performance.now() > l.until) lock.current = null;
        else return; // mid-flight: keep showing the target
      }
      applyStep(step);
      // keep the URL in sync: the place while inside the city, nothing once past it
      writeHash(past ? null : idOf(step));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [applyStep, stepTop]);

  /* ---------- core actions (all via scroll) ---------- */

  const open = useCallback(
    (id: ZoneId, opts: { fromTour?: boolean } = {}) => {
      if (!opts.fromTour) setTour((t) => (t.on ? { on: false, paused: false } : t));
      focusIntent.current = !opts.fromTour;
      scrollToStep(stepOf(id));
    },
    [scrollToStep],
  );

  const back = useCallback(() => {
    setTour({ on: false, paused: false });
    restoreIntent.current = true;
    scrollToStep(0);
  }, [scrollToStep]);

  const step = useCallback(
    (dir: 1 | -1) => {
      const cur = activeRef.current;
      open(cur ? nextZone(cur, dir) : zoneOrder[0]);
    },
    [open],
  );

  const startTour = useCallback(() => {
    setTour({ on: true, paused: false });
    focusIntent.current = true;
    scrollToStep(1);
  }, [scrollToStep]);

  const setHovered = useCallback((id: ZoneId | null) => setHoveredId(id), []);
  const select = useCallback((id: ZoneId) => open(id), [open]);

  // Any manual scrolling stops the guided tour.
  useEffect(() => {
    const stop = () => {
      if (tourRef.current.on) setTour({ on: false, paused: false });
    };
    const onKey = (e: KeyboardEvent) => {
      if (["PageDown", "PageUp", " ", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) stop();
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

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

  /* ---------- focus management (only for clicks / keyboard, never for scrolling) ---------- */

  useEffect(() => {
    if (activeId) {
      if (!focusIntent.current) return;
      focusIntent.current = false;
      // wait for the panel's content swap (exit + enter ≈ 0.3 s) so we focus the new heading
      const t = window.setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 380);
      return () => clearTimeout(t);
    }
    if (!restoreIntent.current) return;
    restoreIntent.current = false;
    const target = lastActive.current ? chips.current.get(lastActive.current) : null;
    target?.focus({ preventScroll: true });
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

  /* ---------- deep links (#depot …) ---------- */

  useEffect(() => {
    const fromHash = (initial: boolean) => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (!isZoneId(h)) return;
      if (initial) scrollToStep(stepOf(h), true);
      else open(h);
    };
    // wait one frame so layout (section height) is final before jumping
    const r = requestAnimationFrame(() => fromHash(true));
    const onHash = () => fromHash(false);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(r);
      window.removeEventListener("hashchange", onHash);
    };
    // run once on mount (scrollToStep/open are stable enough for listeners)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- keyboard: Esc / left-right while a place is open ---------- */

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

  /* ---------- pause rendering when the hero is off-screen ---------- */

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
  const currentStep = stepOf(activeId);

  return (
    <section
      ref={sectionRef}
      id="city"
      aria-label="The enrouteQ energy district"
      className="relative isolate w-full bg-page"
      style={{ height: `${STEPS * 100}svh` }}
    >
      {/* Snap points: one per step, so each place settles into view (proximity, never trapped). */}
      {Array.from({ length: STEPS }, (_, i) => (
        <div
          key={i}
          aria-hidden
          className="pointer-events-none absolute left-0 h-[100svh] w-px snap-start"
          style={{ top: `${i * 100}svh` }}
        />
      ))}

      {/* Pinned stage: everything below stays on screen while the section scrolls. */}
      <div className="sticky top-0 h-[100svh] min-h-[620px] w-full overflow-hidden">
        {/* ---------- stage ---------- */}
        <div className="absolute inset-0">
          {webgl === "yes" && (
            <CityScene
              key={themeMode}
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
            <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3 md:mt-8">
              <a href={hero.primaryCta.href} className="btn-primary">
                {hero.primaryCta.label}
                <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden>
                  <path d="M3 8 8 3M3.8 3H8v4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a href={hero.secondaryCta.href} className="btn-secondary">
                {hero.secondaryCta.label}
              </a>
            </div>
            <p className="mt-8 hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-meta md:flex">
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

        {/* ---------- scroll progress rail (desktop) ---------- */}
        <div
          ref={railRef}
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 z-20 hidden h-[38vh] -translate-y-1/2 md:block lg:left-6"
          style={{ ["--p" as string]: 0 }}
        >
          <div className="absolute left-[3px] top-0 h-full w-px bg-ink/10" />
          <div className="absolute left-[3px] top-0 h-full w-px origin-top bg-amber-deep" style={{ transform: "scaleY(var(--p))" }} />
          {Array.from({ length: STEPS }, (_, i) => (
            <span
              key={i}
              className={`absolute left-0 h-[7px] w-[7px] -translate-y-1/2 rounded-full border transition-colors duration-300 ${
                i <= currentStep ? "border-amber-deep bg-amber-deep" : "border-ink/25 bg-page"
              }`}
              style={{ top: `${(i / (STEPS - 1)) * 100}%` }}
            />
          ))}
        </div>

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
          <button
            type="button"
            onClick={() => scrollToStep(1)}
            className="absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-meta transition hover:text-ink md:bottom-28"
          >
            Scroll to explore
            <span className="relative h-8 w-px overflow-hidden bg-ink/15" aria-hidden>
              <span className="scroll-cue-dot absolute inset-x-0 top-0 h-3 bg-amber-deep" />
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
