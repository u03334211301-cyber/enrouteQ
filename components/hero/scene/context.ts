"use client";

import { createContext, useContext, type RefObject } from "react";
import type * as THREE from "three";
import type { ZoneId } from "@/content/zones";

export interface SceneState {
  activeId: ZoneId | null;
  hoveredId: ZoneId | null;
  setHovered: (id: ZoneId | null) => void;
  select: (id: ZoneId) => void;
  reducedMotion: boolean;
  mobile: boolean;
}

export const SceneContext = createContext<SceneState | null>(null);

export function useScene() {
  const s = useContext(SceneContext);
  if (!s) throw new Error("useScene must be used inside <SceneContext>");
  return s;
}

/** Live animation values for one zone, updated every frame by <ZoneShell>. */
export interface ZoneAnim {
  /** 0..1 hover highlight */
  h: number;
  /** 0..1 selected (camera is on this zone) */
  a: number;
  /** 0..1 dimmed because another zone has focus */
  d: number;
  /** Combined "how lit" level used by most materials. */
  lvl: number;
}

export interface ZoneMaterials {
  body: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  light: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  glow: THREE.MeshBasicMaterial;
  live: THREE.MeshBasicMaterial;
  /** thin bars / markings (Border colour, brightens with focus) */
  line: THREE.MeshBasicMaterial;
  edge: THREE.LineBasicMaterial;
  edgeSoft: THREE.LineBasicMaterial;
}

export interface ZoneKit {
  id: ZoneId;
  anim: RefObject<ZoneAnim>;
  mats: ZoneMaterials;
}

export const ZoneKitContext = createContext<ZoneKit | null>(null);

export function useZoneKit() {
  const k = useContext(ZoneKitContext);
  if (!k) throw new Error("useZoneKit must be used inside <ZoneShell>");
  return k;
}
