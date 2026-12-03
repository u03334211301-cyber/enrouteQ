"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cbNav } from "@/content/concept-b";

function LiveDot() {
  return <span aria-hidden className="ml-1.5 inline-block h-1.5 w-1.5 translate-y-[-2px] rounded-full bg-signal" />;
}

type NavItem = { label: string; href: string; live?: boolean };

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Image
      src={dark ? "/brand/enrouteq-logo.png" : "/brand/enrouteq-logo-dark.png"}
      alt="enrouteQ"
      width={80}
      height={20}
      preload
      draggable={false}
      className="h-5 w-20 select-none"
    />
  );
}

/**
 * Nav row that sits on top of the hero (scrolls away with it, not sticky).
 * Desktop: three links on the left, logo at column 9 of a 12-column grid, CTA on the right.
 * Phones: logo + "Menu", which opens a full-screen black menu.
 * `tone="dark"` is black text for a white hero (Concept C); `items`/`home` let other
 * concepts reuse it with their own anchors.
 */
export function CbNav({
  tone = "light",
  items = cbNav.items,
  home = "/concept-b",
}: {
  tone?: "light" | "dark";
  items?: readonly NavItem[];
  home?: string;
}) {
  const dark = tone === "dark";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <nav aria-label="Main" className={`absolute inset-x-0 top-0 z-20 ${dark ? "text-[#050505]" : "text-white"}`}>
      {/* desktop */}
      <div className="hidden h-[59px] grid-cols-12 items-start gap-5 px-5 pt-5 md:grid">
        <ul className="col-span-8 flex gap-5">
          {items.map((item) => (
            <li key={item.label} className="w-[144px]">
              <a href={item.href} className="cb-link">
                {item.label}
                {item.live && <LiveDot />}
              </a>
            </li>
          ))}
        </ul>
        <Link href={home} aria-label="enrouteQ home" className="col-span-2 -mt-px inline-flex">
          <Logo dark={dark} />
        </Link>
        <a href={cbNav.cta.href} className="cb-link col-span-2 justify-self-end">
          {cbNav.cta.label}
        </a>
      </div>

      {/* phones */}
      <div className="grid h-[52px] grid-cols-2 items-center gap-[15px] px-[15px] md:hidden">
        <Link href={home} aria-label="enrouteQ home" className="inline-flex">
          <Logo dark={dark} />
        </Link>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="cb-menu" className="justify-self-start">
          {cbNav.menu}
        </button>
      </div>

      {open && (
        <div id="cb-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-[#050505] px-[15px] pb-[15px] text-white">
          <div className="grid h-[52px] grid-cols-2 items-center gap-[15px]">
            <Logo />
            <button type="button" onClick={() => setOpen(false)} className="justify-self-start" autoFocus>
              {cbNav.close}
            </button>
          </div>
          <ul className="cb-display mt-10 space-y-2 text-[35px] leading-[1.2]">
            {items.map((item) => (
              <li key={item.label}>
                <a href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={cbNav.cta.href} className="mt-auto">
            {cbNav.cta.label} →
          </a>
        </div>
      )}
    </nav>
  );
}
