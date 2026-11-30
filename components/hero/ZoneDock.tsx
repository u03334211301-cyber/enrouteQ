"use client";

import { useRef, type KeyboardEvent } from "react";
import { zoneById, zoneOrder, type ZoneId } from "@/content/zones";

interface Props {
  activeId: ZoneId | null;
  hoveredId: ZoneId | null;
  onSelect: (id: ZoneId) => void;
  onHover: (id: ZoneId | null) => void;
  onTour: () => void;
  touring: boolean;
  chipRef: (id: ZoneId, el: HTMLButtonElement | null) => void;
}

/** Bottom dock of place chips: the keyboard and mobile path through the city. */
export function ZoneDock({ activeId, hoveredId, onSelect, onHover, onTour, touring, chipRef }: Props) {
  const list = useRef<HTMLDivElement>(null);

  // Arrow keys move focus between chips (roving within the toolbar).
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    const buttons = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    e.stopPropagation();
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % buttons.length;
    if (e.key === "ArrowLeft") n = (i - 1 + buttons.length) % buttons.length;
    if (e.key === "Home") n = 0;
    if (e.key === "End") n = buttons.length - 1;
    buttons[n].focus();
    buttons[n].scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div
      ref={list}
      role="toolbar"
      aria-label="Places in the city"
      onKeyDown={onKeyDown}
      className="glass no-scrollbar pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5"
    >
      <button
        type="button"
        onClick={onTour}
        className="flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-amber transition hover:bg-white/5"
        aria-label={touring ? "Restart guided tour" : "Take the guided tour"}
      >
        <svg width="9" height="10" viewBox="0 0 9 10" aria-hidden>
          <path d="M0 0l9 5-9 5z" fill="currentColor" />
        </svg>
        Tour
      </button>
      <span className="mx-1 h-5 w-px shrink-0 bg-white/10" aria-hidden />
      {zoneOrder.map((id) => {
        const z = zoneById[id];
        const active = id === activeId;
        const hovered = id === hoveredId;
        return (
          <button
            key={id}
            ref={(el) => chipRef(id, el)}
            type="button"
            aria-pressed={active}
            aria-label={`${z.name}${active ? " (open)" : ""}`}
            onClick={() => onSelect(id)}
            onMouseEnter={() => onHover(id)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(id)}
            onBlur={() => onHover(null)}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] transition ${
              active
                ? "bg-amber-deep/15 text-white ring-1 ring-amber/50"
                : hovered
                  ? "bg-white/[0.06] text-white"
                  : "text-body hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            <span
              aria-hidden
              className={`h-1.5 w-1.5 rounded-full transition ${active || hovered ? "bg-amber shadow-[0_0_8px_#FFB547]" : "bg-white/25"}`}
            />
            {z.name}
          </button>
        );
      })}
    </div>
  );
}
