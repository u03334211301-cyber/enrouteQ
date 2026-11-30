import * as THREE from "three";

/** Brand palette as three.js colours (keep in sync with app/globals.css). */
export const C = {
  ground: new THREE.Color("#0F151C"),
  deep: new THREE.Color("#0B0F14"),
  surface: new THREE.Color("#1A2430"),
  raised: new THREE.Color("#223040"),
  border: new THREE.Color("#33465A"),
  amber: new THREE.Color("#FFB547"),
  amberDeep: new THREE.Color("#F59E2B"),
  sky: new THREE.Color("#9CC9FF"),
  blue: new THREE.Color("#3A6FB0"),
  signal: new THREE.Color("#00DBDB"),
  lime: new THREE.Color("#EBF25E"),
  meta: new THREE.Color("#8A96A3"),
  white: new THREE.Color("#F1F4F7"),
} as const;

export const hex = {
  ground: "#0F151C",
  deep: "#0B0F14",
  surface: "#1A2430",
  raised: "#223040",
  border: "#33465A",
  amber: "#FFB547",
  sky: "#9CC9FF",
  blue: "#3A6FB0",
  signal: "#00DBDB",
  lime: "#EBF25E",
} as const;

/** Frame-rate independent exponential smoothing. */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Scene theme: light ("white mode") daylight look.
 * All scene surface colours come from here so the look can be tuned in one place.
 * (The original dark night theme is in git history: commit b9d8be5.)
 */
export const THEME = {
  background: "#EEF2F5",
  fog: { color: "#EEF2F5", near: 70, far: 190 },
  sky: { top: "#D9E3EC", horizon: "#F8F4EE", glow: "#FFD9A0", below: "#EEF2F5" },
  ground: "#D8DCD9",
  grid: { cell: "#DCE2E7", section: "#CBD3DA" },
  road: "#6E767E",
  roadMark: "#FFFFFF",
  sidewalk: "#E6E8E6",
  building: "#F4F6F8",
  buildingEmissive: "#FFFFFF",
  base: "#C2CAD2",
  vehicle: "#FFFFFF",
  glass: "#3E4E60",
  edgeIdle: "#A9B4BF",
  line: "#94A0AD",
  plate: "#FFFFFF",
  skyline: "#D5DCE3",
  treeCrown: ["#7F9C66", "#6F8D59", "#8DA873"],
  treeTrunk: "#6E5A4A",
  solarPanel: "#2B3846",
  solarCell: "#5E7186",
  overLimit: "#7C8895",
  dataLine: "#3A6FB0",
  grass: "#A3B78C",
  /** Ground surface under each place (zone footprint). */
  surface: {
    asphalt: "#7C848B",
    gravel: "#BDC1BE",
    grass: "#A3B78C",
    paving: "#E9EAE6",
  },
  wheel: "#2B3036",
  /** Paint colours for cars (traffic and charging hub). */
  carPaint: ["#F2F3F4", "#B9BEC3", "#4A4F55", "#23272C", "#8E2F2A", "#CDBFA6", "#FFFFFF"],
  light: { ambient: 0.15, hemi: 0.45, sun: 3, fill: 0.4 },
} as const;

/**
 * Glow strength. On a light background values above 1 just clip to white, so the
 * amber accents are capped at full amber instead of "blooming".
 */
export function glowGain(k: number) {
  return Math.min(1, 0.5 + 0.38 * k);
}
