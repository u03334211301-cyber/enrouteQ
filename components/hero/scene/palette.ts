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
 * Scene themes, set in Sweden. Light = a clear Nordic afternoon: low warm sun, pale cool
 * sky, soft haze, Scandinavian off-whites and muted greens. Dark = the Swedish blue hour:
 * deep blue sky with a last warm line on the horizon, lit windows, street lamps on. `THEME` is the active one: CityHero calls
 * applySceneTheme(mode) and remounts the scene when the site theme changes.
 */
const LIGHT_THEME = {
  mode: "light" as "light" | "dark",
  background: "#E6ECEF",
  /** Nordic haze: matches the sky's horizon so the distance melts into it. */
  fog: { color: "#E6ECEF", near: 95, far: 200 },
  /** Procedural sky (Environment → Sky): gradient, low-sun glow, thin stratus clouds. */
  sky: {
    top: "#8FB0CF",
    horizon: "#E6ECEF",
    glow: "#FFD6A3",
    below: "#E6ECEF",
    cloud: "#FBF8F3",
    cloudShade: "#C9D3DC",
    clouds: 0.75,
  },
  ground: "#D3D8D2",
  /** Off in daylight: the grid overlay paints over the ground and hides the long shadows. */
  grid: { show: false, cell: "#D6DCD8", section: "#C7CFCC" },
  road: "#6A7076",
  roadMark: "#FFFFFF",
  sidewalk: "#E3E4DF",
  curb: "#C6C8C3",
  building: "#F3F2EE",
  buildingEmissive: "#FFFFFF",
  base: "#C3CACD",
  vehicle: "#FFFFFF",
  glass: "#3E4E60",
  edgeIdle: "#A9B4BF",
  line: "#94A0AD",
  plate: "#FFFFFF",
  skyline: "#DEE5EA",
  treeCrown: ["#6E8A5E", "#5E7B51", "#7F986B"],
  treeTrunk: "#6A5848",
  leafTint: "#93AA7E",
  solarPanel: "#2B3846",
  solarCell: "#5E7186",
  overLimit: "#7C8895",
  dataLine: "#3A6FB0",
  grass: "#9DAF89",
  /** Ground surface under each place (zone footprint). */
  surface: {
    asphalt: "#787F85",
    gravel: "#BCBFBA",
    grass: "#9DAF89",
    paving: "#E6E6E1",
  },
  facade: { wall: "#F0EFEA", glassA: "#56636F", glassB: "#7D8A95", blind: "#DCD8CF", lit: 0 },
  wheel: "#2B3036",
  /** Paint colours for cars (traffic and charging hub). */
  carPaint: ["#F2F3F4", "#B9BEC3", "#4A4F55", "#23272C", "#8E2F2A", "#CDBFA6", "#FFFFFF"],
  /** Low warm sun + a strong cool skylight (Nordic light is soft and blue in the shade). */
  light: { ambient: 0.08, hemi: 0.55, sun: 4.4, fill: 0.22, sunColor: "#FFE1B8", hemiSky: "#DCE7F1", fillColor: "#DDE7F2" },
  stars: 0,
  /** Swedish set dressing (Details.tsx, Landscape.tsx). */
  nordic: {
    birchBark: "#ECE9E1",
    birchLeaf: ["#A6B871", "#97AC66", "#B3C27C"],
    spruce: ["#3E5B46", "#34503D", "#486650"],
    spruceTrunk: "#5A4636",
    /** Falu red (faluröd) wooden houses with white trim. */
    falu: "#8E2B22",
    trim: "#F4F0E7",
    /** Plastered apartment blocks: ochre, pale yellow, off-white, dusty pink, grey-green. */
    plaster: ["#DDBB74", "#EBDCAA", "#EFEAE0", "#DDB39C", "#CCD4C3", "#E8D5B7"],
    roof: "#454B51",
    houseRoof: "#33383D",
    rock: "#9C9E99",
    water: "#86A6BF",
    waterSheen: "#B9CEDD",
    shore: "#CFCBBD",
    turbine: "#F3F4F2",
  },
  /** Poly Haven daylight HDRI as lighting + visible sky. */
  hdri: true,
  /** Kept low: the HDRI has its own (unshadowed) sun, which would wash out the long shadows. */
  envIntensity: 0.22,
  exposure: 0.95,
  /** Max glow multiplier: 1 on light backgrounds; a little over 1 at dusk so lines glow. */
  glowCap: 1,
  /** Sunbeam strength (additive beams read much stronger against a dark sky). */
  beams: 1,
  ao: { intensity: 2.2, color: "#5a6472" },
};

export type SceneTheme = typeof LIGHT_THEME;

const DARK_THEME: SceneTheme = {
  mode: "dark",
  background: "#121722",
  fog: { color: "#1E2A40", near: 85, far: 220 },
  sky: {
    top: "#08101F",
    horizon: "#1E2A40",
    glow: "#E0925A",
    below: "#121722",
    cloud: "#2B3A55",
    cloudShade: "#141C2C",
    clouds: 0.45,
  },
  ground: "#15191F",
  grid: { show: true, cell: "#1c222b", section: "#232a35" },
  road: "#1a2129",
  roadMark: "#566472",
  sidewalk: "#161e27",
  curb: "#222c37",
  building: "#202a36",
  buildingEmissive: "#33465A",
  base: "#121a23",
  vehicle: "#2a3a4d",
  glass: "#0d141c",
  edgeIdle: "#3b5066",
  line: "#3b5066",
  plate: "#1a2430",
  skyline: "#18223A",
  treeCrown: ["#263d2f", "#21372a", "#2d4634"],
  treeTrunk: "#3a2f27",
  leafTint: "#4d6a45",
  solarPanel: "#121b25",
  solarCell: "#38506a",
  overLimit: "#8A96A3",
  dataLine: "#9CC9FF",
  grass: "#1b2a1f",
  surface: {
    asphalt: "#19212a",
    gravel: "#222a33",
    grass: "#1b2a1f",
    paving: "#212a35",
  },
  facade: { wall: "#1c2530", glassA: "#0c131b", glassB: "#18222d", blind: "#2a2620", lit: 0.38 },
  wheel: "#0d1014",
  carPaint: ["#d9dde1", "#8f969d", "#3a4047", "#1b1e22", "#7a2824", "#a99b83", "#e9ecef"],
  /** Blue hour: the sun is just down; cool skylight, a faint warm key from the horizon. */
  light: { ambient: 0.32, hemi: 0.55, sun: 0.9, fill: 0.5, sunColor: "#F2B08A", hemiSky: "#4C6EA8", fillColor: "#8FA8D6" },
  stars: 0.5,
  nordic: {
    birchBark: "#7E848C",
    birchLeaf: ["#2F4634", "#2A4030", "#36513C"],
    spruce: ["#1D2D23", "#1A2920", "#223428"],
    spruceTrunk: "#2A221B",
    falu: "#4E1C18",
    trim: "#9095A0",
    plaster: ["#5A4F3A", "#5C5646", "#55565A", "#574842", "#4A524C", "#585044"],
    roof: "#161A1F",
    houseRoof: "#121519",
    rock: "#3C4148",
    water: "#1C2B42",
    waterSheen: "#24385A",
    shore: "#252C35",
    turbine: "#8C96A3",
  },
  hdri: false,
  envIntensity: 0.35,
  exposure: 1.05,
  glowCap: 1.35,
  beams: 0.4,
  ao: { intensity: 1.4, color: "#000000" },
};

/** The active scene theme (mutated in place by applySceneTheme). */
export const THEME: SceneTheme = structuredClone(LIGHT_THEME);

export function applySceneTheme(mode: "light" | "dark") {
  if (THEME.mode === mode) return;
  Object.assign(THEME, structuredClone(mode === "dark" ? DARK_THEME : LIGHT_THEME));
}

/**
 * Glow strength. Values well above 1 clip toward white, so the amber accents are capped:
 * full amber in light mode, slightly over-bright (glowing) amber at dusk.
 */
export function glowGain(k: number) {
  return THEME.glowCap <= 1 ? Math.min(1, 0.5 + 0.38 * k) : Math.min(THEME.glowCap, 0.6 + 0.3 * k);
}
