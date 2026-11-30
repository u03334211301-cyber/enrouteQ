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
