"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, type Variants } from "framer-motion";
import { cdMenu, type CdMenuGroup } from "@/content/concept-d";
import { EASE } from "./kit";

type MenuKey = "solutions" | "discover";
const MENUS: MenuKey[] = ["solutions", "discover"];

/**
 * Concept D header, after the navigation spec: three items with eqoo in the middle.
 * Desktop: enrouteQ and Solutions on the left, eqoo in the centre, Discover, Talk to us and
 * the Simulate button on the right. Solutions and Discover open a full-width panel under
 * the bar (on hover or click; Escape or leaving the header closes it).
 * Phones: the eQ mark, eqoo, Menu; the menu is a full-screen sheet with the two groups folding open.
 * The bar is fixed: it slides away when you scroll down and comes back when you scroll up.
 * Over the full-screen hero video it is transparent with white text; past the hero (or
 * with a menu open) it turns white with black text. The logo is the eQ mark only.
 * eQoo (orb + "eQoo – AI Assistant") is a separate glass pill fixed at the top centre: it
 * sits in the middle of the bar, and stays put when the bar slides away on scroll.
 * Reduced motion: no slide, no orb breathing, panels appear without movement.
 */
export function CdHeader() {
  const reduce = useReducedMotion() ?? false;
  const [open, setOpen] = useState<MenuKey | null>(null);
  const [sheet, setSheet] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const { scrollY } = useScroll();
  const uid = useId();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 8);
    // the hero is one screen tall (at least 560px); the bar is 64px
    setOverHero(y < Math.max(window.innerHeight, 560) - 64);
    if (open || sheet) return;
    if (y < 120 || y < prev - 4) setHidden(false);
    else if (y > prev + 4) setHidden(true);
  });

  // Escape closes whatever is open and puts focus back on its button
  useEffect(() => {
    if (!open && !sheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) document.getElementById(`${uid}-btn-${open}`)?.focus();
      setOpen(null);
      setSheet(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, sheet, uid]);

  // the phone sheet locks the page behind it
  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheet]);

  const light = overHero && !open && !sheet; // transparent bar, white text
  const line = !light && (scrolled || open || sheet);

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${light ? "text-white" : "text-[#050505]"}`}
        animate={{ y: hidden && !reduce ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE }}
        onMouseLeave={() => setOpen(null)}
        onFocus={() => setHidden(false)}
      >
        <div
          className={`relative z-10 transition-[background-color,box-shadow] duration-300 ${light ? "bg-transparent" : "bg-white"} ${line ? "shadow-[0_1px_0_rgba(5,5,5,0.12)]" : ""}`}
        >
          {/* a soft shade behind the white text so it reads over any frame of the video */}
          <span
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-[140%] bg-gradient-to-b from-[#050505]/45 to-transparent transition-opacity duration-300 ${light ? "opacity-100" : "opacity-0"}`}
          />
          {/* desktop */}
          <nav aria-label="Main" className="hidden h-16 grid-cols-[1fr_auto_1fr] items-center px-5 md:grid">
            <div className="flex items-center gap-10">
              <Logo />
              <Trigger k="solutions" open={open} setOpen={setOpen} uid={uid} />
            </div>
            <span aria-hidden className="w-[230px]" />
            <div className="flex items-center justify-end gap-8">
              <Trigger k="discover" open={open} setOpen={setOpen} uid={uid} />
              <a href={cdMenu.talk.href} className="cb-link" onMouseEnter={() => setOpen(null)}>
                {cdMenu.talk.label}
              </a>
              <a
                href={cdMenu.simulate.href}
                onMouseEnter={() => setOpen(null)}
                className={`group inline-flex items-center gap-2 px-4 py-2.5 transition-[background-color,color,opacity] duration-300 hover:opacity-85 ${light ? "bg-white text-[#050505]" : "bg-[#050505] text-white"}`}
              >
                {cdMenu.simulate.label}
                <span aria-hidden className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  ↗
                </span>
              </a>
            </div>
          </nav>

          {/* phones */}
          <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center px-[15px] md:hidden">
            <Logo />
            <span aria-hidden />
            <button
              type="button"
              className="justify-self-end"
              aria-expanded={sheet}
              aria-controls={`${uid}-sheet`}
              onClick={() => setSheet((s) => !s)}
            >
              {sheet ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {/* desktop panel */}
        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              className="absolute inset-x-0 top-full hidden bg-white shadow-[0_1px_0_rgba(5,5,5,0.12)] md:block"
              initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
              animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
              exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
              transition={{ duration: reduce ? 0.15 : 0.5, ease: EASE }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={open}
                  id={`${uid}-${open}`}
                  role="region"
                  aria-label={cdMenu[open].label}
                  className="grid grid-cols-12 gap-5 px-5 pb-12 pt-8"
                  variants={stagger}
                  initial={reduce ? "show" : "hidden"}
                  animate="show"
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                >
                  {cdMenu[open].columns.map((col, i) => (
                    <motion.div key={i} variants={rise} className="col-span-3 space-y-10">
                      {col.map((g) => (
                        <Group key={g.title} group={g} onPick={() => setOpen(null)} />
                      ))}
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* dims the page under an open panel; a click on it closes the panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="shade"
            aria-hidden
            className="fixed inset-0 z-40 hidden bg-[#050505]/20 md:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setOpen(null)}
          />
        )}
      </AnimatePresence>

      {/* eQoo stays pinned at the top centre while the bar slides away */}
      <Eqoo reduce={reduce} light={light} />

      <AnimatePresence>{sheet && <Sheet id={`${uid}-sheet`} reduce={reduce} close={() => setSheet(false)} />}</AnimatePresence>
    </>
  );
}

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } };
const rise: Variants = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

/** The eQ mark only (public/brand/enrouteq-mark.png, cut from the full logo), no wordmark. */
function Logo() {
  return (
    <Link href="/concept-d" aria-label="enrouteQ home" className="inline-flex">
      <Image src="/brand/enrouteq-mark.png" alt="enrouteQ" width={34} height={32} preload draggable={false} className="h-7 w-auto select-none md:h-8" />
    </Link>
  );
}

/**
 * eQoo, the AI assistant: the orb (public/brand/eqoo.webp, glow baked in) and its name in a
 * glass pill fixed at the top centre, above the bar, so it never slides away.
 * Over the hero video the glass is clear with white text; elsewhere it is frosted white
 * with black text, which reads over both light and dark sections. The orb breathes slowly.
 */
function Eqoo({ reduce, light }: { reduce: boolean; light: boolean }) {
  return (
    <Link
      href={cdMenu.eqoo.href}
      aria-label={`${cdMenu.eqoo.label}, ${cdMenu.eqoo.sub}`}
      className={`group fixed left-1/2 top-2.5 z-[60] flex h-9 -translate-x-1/2 items-center gap-2 rounded-full border pl-1 pr-3.5 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,color,box-shadow] duration-300 md:top-3 md:h-10 md:gap-2.5 md:pr-4 ${
        light
          ? "border-white/25 bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
          : "border-[#050505]/10 bg-white/70 text-[#050505] shadow-[0_8px_30px_rgba(5,5,5,0.10),inset_0_1px_0_rgba(255,255,255,0.8)]"
      }`}
    >
      <span className="relative h-7 w-7 shrink-0 md:h-8 md:w-8">
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[200%] w-[200%] -translate-x-1/2 -translate-y-1/2"
          animate={reduce ? undefined : { scale: [1, 1.06, 1], opacity: [0.9, 1, 0.9] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src="/brand/eqoo.webp"
            alt=""
            width={64}
            height={64}
            preload
            draggable={false}
            className="h-full w-full select-none transition-transform duration-500 ease-out group-hover:scale-110"
          />
        </motion.span>
      </span>
      <span className="whitespace-nowrap leading-none">
        <span className="font-medium">{cdMenu.eqoo.label}</span>
        <span aria-hidden className={`mx-1.5 ${light ? "text-white/45" : "text-[#050505]/30"}`}>
          –
        </span>
        <span className={light ? "text-white/75" : "text-[#050505]/60"}>{cdMenu.eqoo.sub}</span>
      </span>
    </Link>
  );
}

function Trigger({
  k,
  open,
  setOpen,
  uid,
}: {
  k: MenuKey;
  open: MenuKey | null;
  setOpen: (k: MenuKey | null) => void;
  uid: string;
}) {
  const on = open === k;
  const hoveredAt = useRef(0); // a click right after hover-open shouldn't close it again
  return (
    <button
      id={`${uid}-btn-${k}`}
      type="button"
      aria-expanded={on}
      aria-controls={on ? `${uid}-${k}` : undefined}
      onMouseEnter={() => {
        if (!on) hoveredAt.current = performance.now();
        setOpen(k);
      }}
      onClick={() => setOpen(on && performance.now() - hoveredAt.current > 500 ? null : k)}
      className={`inline-flex items-center gap-1.5 transition-opacity ${open && !on ? "opacity-50" : ""}`}
    >
      {cdMenu[k].label}
      <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" className={`transition-transform duration-300 ${on ? "rotate-180" : ""}`}>
        <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    </button>
  );
}

function Group({ group, onPick }: { group: CdMenuGroup; onPick?: () => void }) {
  return (
    <div>
      <p className="cb-muted mb-4 border-t border-[#050505]/12 pt-3">{group.title}</p>
      <ul className="space-y-4">
        {group.links.map((l) => (
          <li key={l.label}>
            <a href={l.href} onClick={onPick} className="group block">
              <span className="inline-flex items-baseline gap-2">
                {l.label}
                <span aria-hidden className="-translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                  →
                </span>
              </span>
              {l.note && <span className="cb-muted mt-1 block transition-colors group-hover:text-[#050505]">{l.note}</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Phones: a full-screen white sheet under the bar; Solutions and Discover fold open. */
function Sheet({ id, reduce, close }: { id: string; reduce: boolean; close: () => void }) {
  const [fold, setFold] = useState<MenuKey | null>(null);
  return (
    <motion.div
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-x-0 bottom-0 top-14 z-40 flex flex-col overflow-y-auto bg-white px-[15px] pb-[15px] text-[#050505] md:hidden"
      initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
      animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
      exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: reduce ? 0.15 : 0.5, ease: EASE }}
    >
      <ul className="mt-4">
        {MENUS.map((k) => {
          const on = fold === k;
          return (
            <li key={k} className="border-b border-[#050505]/12">
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setFold(on ? null : k)}
                className="cb-display flex w-full items-center justify-between py-4 text-left text-[32px] leading-[1.1]"
              >
                {cdMenu[k].label}
                <span aria-hidden className={`text-[24px] transition-transform duration-300 ${on ? "rotate-45" : ""}`}>
                  +
                </span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    key="body"
                    className="overflow-hidden"
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                  >
                    <div className="space-y-8 pb-8 pt-2">
                      {cdMenu[k].columns.flat().map((g) => (
                        <Group key={g.title} group={g} onPick={close} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
        <li className="border-b border-[#050505]/12">
          <a href={cdMenu.talk.href} onClick={close} className="cb-display block py-4 text-[32px] leading-[1.1]">
            {cdMenu.talk.label}
          </a>
        </li>
      </ul>
      <a href={cdMenu.simulate.href} onClick={close} className="mt-auto flex items-center justify-between bg-[#050505] px-4 py-3.5 text-white">
        {cdMenu.simulate.label}
        <span aria-hidden>↗</span>
      </a>
    </motion.div>
  );
}
