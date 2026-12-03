"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Logo } from "../Logo";
import { EqooBadge } from "./EqooBadge";
import { ThemeToggle } from "./ThemeToggle";
import { discover, navCta, solutions, type NavGroup, type NavItem, type NavMenu } from "@/content/navigation";

type MenuId = NavMenu["id"];
const MENUS: Record<MenuId, NavMenu> = { solutions, discover };

/* ------------------------------------------------------------------ */
/* Mega menu content                                                   */
/* ------------------------------------------------------------------ */

function Item({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  return (
    <li>
      <a
        href={item.href}
        onClick={onNavigate}
        className="group/item -mx-3 block rounded-xl px-3 py-2.5 transition-colors hover:bg-ink/[0.04] focus-visible:bg-ink/[0.04]"
      >
        <span className="flex items-center gap-1.5 text-[15.5px] font-medium tracking-[-0.01em] text-ink">
          {item.label}
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            aria-hidden
            className="-translate-x-1 text-amber-deep opacity-0 transition duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100 group-focus-visible/item:translate-x-0 group-focus-visible/item:opacity-100"
          >
            <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {item.description && <span className="mt-0.5 block text-[13.5px] leading-snug text-body">{item.description}</span>}
      </a>
    </li>
  );
}

function GroupTitle({ children }: { children: string }) {
  return <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-amber-ink">{children}</p>;
}

function Group({ group, onNavigate }: { group: NavGroup; onNavigate: () => void }) {
  return (
    <div>
      <GroupTitle>{group.title}</GroupTitle>
      <ul className="space-y-0.5">
        {group.items.map((it) => (
          <Item key={it.label} item={it} onNavigate={onNavigate} />
        ))}
      </ul>
      {group.then && (
        <div className="mt-5 border-t border-ink/[0.06] pt-5">
          <GroupTitle>{group.then.title}</GroupTitle>
          <ul className="space-y-0.5">
            {group.then.items.map((it) => (
              <Item key={it.label} item={it} onNavigate={onNavigate} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

/**
 * Site header: [logo] Solutions ▾ · (eqoo) · Discover ▾  Talk to us  [Simulate your site ↗]
 * Desktop: mega menus open on hover (with intent delay) or click; Esc / outside click close.
 * Mobile: logo · eqoo · menu button → full-screen sheet with accordions.
 */
export function SiteHeader() {
  const reduce = useReducedMotion() ?? false;
  const [open, setOpen] = useState<MenuId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MenuId | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const triggers = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({});
  const hoverTimer = useRef<number | null>(null);
  const panelId = useId();

  const close = useCallback((refocus?: MenuId | null) => {
    setOpen(null);
    if (refocus) triggers.current[refocus]?.focus();
  }, []);

  const clearHover = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };
  const hoverOpen = (id: MenuId) => {
    clearHover();
    hoverTimer.current = window.setTimeout(() => setOpen(id), open ? 0 : 90);
  };
  const hoverClose = () => {
    clearHover();
    hoverTimer.current = window.setTimeout(() => setOpen(null), 220);
  };

  // Esc closes (captured before the 3D hero's own Esc handling); click outside closes.
  useEffect(() => {
    if (!open && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      if (mobileOpen) setMobileOpen(false);
      else close(open);
    };
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, mobileOpen, close]);

  // Slightly stronger glass once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll behind the mobile sheet.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [mobileOpen]);

  const menu = open ? MENUS[open] : null;

  const trigger = (id: MenuId) => {
    const isOpen = open === id;
    return (
      <button
        ref={(el) => void (triggers.current[id] = el)}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setOpen(isOpen ? null : id)}
        onPointerEnter={(e) => e.pointerType === "mouse" && hoverOpen(id)}
        onPointerLeave={(e) => e.pointerType === "mouse" && hoverClose()}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(id);
            requestAnimationFrame(() =>
              document.getElementById(panelId)?.querySelector<HTMLAnchorElement>("a")?.focus(),
            );
          }
        }}
        className={`group relative inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium transition-colors ${
          isOpen ? "bg-amber/15 text-amber-ink" : "text-amber-ink hover:bg-ink/[0.04]"
        }`}
      >
        {MENUS[id].label}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>
          <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    );
  };

  return (
    <>
      {/* dim the page behind an open mega menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-[#0f151c]/10 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
        <div
          className={`nav-glass relative mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 rounded-[22px] px-3 pl-5 transition-shadow duration-300 md:px-3 md:pl-6 ${
            scrolled || open ? "nav-glass-strong" : ""
          }`}
        >
          {/* left */}
          <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-5">
            <Link href="/" aria-label="enrouteQ home" className="flex shrink-0 items-center">
              <span className="hidden md:inline-flex">
                <Logo />
              </span>
              <span className="inline-flex md:hidden">
                <Logo compact />
              </span>
            </Link>
            <nav aria-label="Main" className="hidden md:block">{trigger("solutions")}</nav>
          </div>

          {/* centre: eqoo */}
          <div className="shrink-0">
            <EqooBadge />
          </div>

          {/* right */}
          <div className="flex flex-1 items-center justify-end gap-1.5">
            <div className="hidden items-center gap-1.5 md:flex">
              {trigger("discover")}
            </div>
            {/* one theme switch for every screen size */}
            <ThemeToggle />
            <div className="hidden items-center gap-1.5 md:flex">
              <a href={navCta.talk.href} className="inline-flex h-10 items-center rounded-full px-3.5 text-[15px] font-medium text-ink transition-colors hover:bg-ink/[0.04]">
                {navCta.talk.label}
              </a>
              <a href={navCta.simulate.href} className="nav-cta ml-1.5">
                {navCta.simulate.label}
                <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden>
                  <path d="M3 8 8 3M3.8 3H8v4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-ink/[0.05] md:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 h-[1.5px] w-5 rounded bg-current transition-all duration-300 ${mobileOpen ? "top-[5px] rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 top-[5px] h-[1.5px] w-5 rounded bg-current transition-opacity duration-200 ${mobileOpen ? "opacity-0" : ""}`} />
                <span className={`absolute left-0 h-[1.5px] w-5 rounded bg-current transition-all duration-300 ${mobileOpen ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
              </span>
            </button>
          </div>
        </div>

        {/* desktop mega menu */}
        <AnimatePresence>
          {menu && (
            <motion.div
              key="panel"
              id={panelId}
              role="region"
              aria-label={`${menu.label} menu`}
              initial={{ opacity: 0, y: reduce ? 0 : -8, scale: reduce ? 1 : 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduce ? 0 : -6, scale: reduce ? 1 : 0.99 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onPointerEnter={(e) => e.pointerType === "mouse" && clearHover()}
              onPointerLeave={(e) => e.pointerType === "mouse" && hoverClose()}
              className="nav-glass nav-panel mx-auto mt-2 hidden max-w-[1440px] origin-top overflow-hidden rounded-[22px] md:block"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={menu.id}
                  initial={{ opacity: 0, x: reduce ? 0 : menu.id === "discover" ? 12 : -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`grid gap-x-10 gap-y-8 px-8 py-8 lg:px-10 ${menu.groups.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-3"}`}
                >
                  {menu.groups.map((g) => (
                    <Group key={g.title} group={g} onNavigate={() => setOpen(null)} />
                  ))}
                </motion.div>
              </AnimatePresence>
              <div className="flex items-center justify-between border-t border-ink/[0.06] bg-ink/[0.015] px-8 py-3.5 text-[13px] lg:px-10">
                <span className="text-meta">Live in Sweden &amp; Estonia · Proven in our own operation first</span>
                <a href={navCta.simulate.href} onClick={() => setOpen(null)} className="font-medium text-amber-ink hover:text-ink">
                  Simulate your site — free, checked by a person →
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* mobile sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0, y: reduce ? 0 : -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 top-[76px] z-40 flex flex-col overflow-y-auto bg-page/95 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 backdrop-blur-xl md:hidden"
          >
            {[solutions, discover].map((m) => {
              const expanded = mobileSection === m.id;
              return (
                <div key={m.id} className="border-b border-ink/[0.08]">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setMobileSection(expanded ? null : m.id)}
                    className="flex w-full items-center justify-between py-4 text-left text-[22px] font-medium tracking-[-0.01em] text-ink"
                  >
                    {m.label}
                    <svg width="14" height="14" viewBox="0 0 10 10" aria-hidden className={`text-amber-ink transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}>
                      <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-6 pb-6 pl-3">
                          {m.groups.map((g) => (
                            <Group key={g.title} group={g} onNavigate={() => setMobileOpen(false)} />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
            <a href={navCta.talk.href} className="border-b border-ink/[0.08] py-4 text-[22px] font-medium tracking-[-0.01em] text-ink">
              {navCta.talk.label}
            </a>
            <div className="mt-auto pt-8">
              <a href={navCta.simulate.href} className="nav-cta w-full justify-center !py-4 !text-[16px]">
                {navCta.simulate.label}
                <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden>
                  <path d="M3 8 8 3M3.8 3H8v4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
