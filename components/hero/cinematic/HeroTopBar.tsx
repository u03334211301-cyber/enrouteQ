"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

type Props = {
  brand: { name: string; logoWhite: string; homeHref: string };
  nav: readonly { label: string; href: string }[];
  talk: { label: string; href: string };
};

/** Transparent, overlaid top bar. Below `md` the nav collapses into a menu icon + sheet. */
export function HeroTopBar({ brand, nav, talk }: Props) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    sheetRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    // Opacity-only entrance: a transform here would trap the fixed mobile sheet inside the header.
    <header className="hero-fade absolute inset-x-0 top-0 z-30 [--hero-delay:300ms]">
      <div className="flex items-center justify-between px-4 pt-[max(16px,env(safe-area-inset-top))] pb-4 md:px-10 md:py-7 lg:px-14">
        <Link href={brand.homeHref} className="relative z-50 -m-2 rounded-md p-2" aria-label={`${brand.name} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG */}
          <img src={brand.logoWhite} alt={brand.name} width={152} height={24} className="h-[22px] w-auto md:h-6" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7 text-[14px] text-white/80">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={talk.href}
            className="rounded-full border border-white/40 px-4 py-2 font-mono text-[11.5px] uppercase tracking-[0.14em] text-white transition-colors hover:border-white hover:bg-white/10"
          >
            {talk.label}
          </Link>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="relative z-50 -mr-2 grid h-11 w-11 place-items-center rounded-full text-white md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span aria-hidden className="relative block h-3 w-6">
            <span className={`absolute left-0 block h-px w-6 bg-current transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 block h-px w-6 bg-current transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </div>

      {/* Mobile sheet */}
      <div
        id={menuId}
        ref={sheetRef}
        hidden={!open}
        className="fixed inset-0 z-40 bg-[#0F151C]/92 backdrop-blur-xl md:hidden"
      >
        <nav aria-label="Main" className="flex h-full flex-col justify-between px-4 pt-28 pb-[max(24px,env(safe-area-inset-bottom))]">
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block py-2 font-serif text-[40px] font-light leading-tight tracking-[-0.02em] text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={talk.href}
            onClick={() => setOpen(false)}
            className="rounded-full border border-white/40 py-3.5 text-center font-mono text-[12px] uppercase tracking-[0.14em] text-white"
          >
            {talk.label}
          </Link>
        </nav>
      </div>
    </header>
  );
}
