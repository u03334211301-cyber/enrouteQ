/**
 * Stylised map of Sweden and Estonia, built from simplified outlines (lon, lat).
 * Outlines are approximate on purpose: the map is drawn as a dot grid, which reads as
 * the countries without needing survey-accurate coastlines or a map library.
 */

type Ring = [number, number][];

const SWEDEN: Ring = [
  [13.35, 55.34], [12.98, 55.6], [12.69, 56.05], [12.85, 56.67], [12.25, 57.1], [11.9, 57.7], [11.5, 58.3],
  [11.17, 58.93], [11.45, 59.4], [12.05, 59.9], [12.5, 60.5], [12.3, 61.0], [12.85, 61.35], [12.15, 61.7],
  [12.4, 62.3], [12.05, 62.6], [12.25, 63.0], [12.0, 63.4], [12.65, 64.0], [13.6, 64.6], [14.1, 65.1],
  [14.5, 65.7], [15.4, 66.2], [16.1, 67.0], [16.8, 67.9], [17.9, 68.4], [18.4, 68.6], [19.9, 68.4],
  [20.55, 69.06], [21.6, 68.6], [22.5, 68.44], [23.6, 67.9], [23.5, 67.2], [23.8, 66.5], [24.15, 65.82],
  [22.15, 65.58], [21.5, 65.32], [21.0, 64.75], [20.3, 63.82], [18.7, 63.29], [17.95, 62.63], [17.3, 62.39],
  [17.1, 61.73], [17.15, 60.67], [18.45, 60.34], [18.9, 59.76], [18.8, 59.3], [17.95, 58.9], [16.8, 58.6],
  [16.6, 57.75], [16.36, 56.66], [15.6, 56.16], [14.7, 56.15], [14.3, 55.93], [14.35, 55.55], [13.82, 55.43],
];
const GOTLAND: Ring = [[18.1, 56.9], [18.7, 57.25], [19.1, 57.75], [18.9, 57.95], [18.25, 57.6], [18.1, 57.2]];
const OLAND: Ring = [[16.4, 56.2], [16.75, 56.6], [17.1, 57.35], [16.9, 57.3], [16.45, 56.7]];

const ESTONIA: Ring = [
  [28.2, 59.4], [27.4, 59.45], [26.5, 59.55], [25.5, 59.55], [24.75, 59.47], [24.05, 59.35], [23.5, 59.2],
  [23.5, 58.95], [23.7, 58.7], [23.6, 58.5], [24.5, 58.38], [24.37, 57.87], [25.3, 57.9], [26.05, 57.78],
  [27.0, 57.55], [27.55, 57.55], [27.8, 58.0], [27.5, 58.4], [27.65, 58.9], [28.0, 59.2],
];
const SAAREMAA: Ring = [[21.95, 58.4], [22.6, 58.6], [23.3, 58.5], [22.8, 58.2], [22.1, 57.95]];
const HIIUMAA: Ring = [[22.2, 58.9], [22.9, 59.05], [23.0, 58.8], [22.4, 58.7]];

const COUNTRIES = {
  se: [SWEDEN, GOTLAND, OLAND],
  ee: [ESTONIA, SAAREMAA, HIIUMAA],
} as const;

/* projection: equirectangular, scaled for ~62°N so shapes aren't stretched */
const LON0 = 10.6;
const LAT1 = 69.4;
const K = 34;
const COS = Math.cos((62 * Math.PI) / 180);
const PAD = 14;

export function project(lon: number, lat: number): [number, number] {
  return [PAD + (lon - LON0) * COS * K, PAD + (LAT1 - lat) * K];
}

export const MAP_W = Math.ceil(project(28.6, 0)[0] + PAD);
export const MAP_H = Math.ceil(project(0, 55.1)[1] + PAD);

function inside(lon: number, lat: number, ring: Ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Dot grid (projected px) for each country. */
function dots(rings: readonly Ring[], step = 7) {
  const out: [number, number][] = [];
  for (let py = PAD; py < MAP_H; py += step) {
    for (let px = PAD; px < MAP_W; px += step) {
      const lon = (px - PAD) / (COS * K) + LON0;
      const lat = LAT1 - (py - PAD) / K;
      if (rings.some((r) => inside(lon, lat, r))) out.push([px, py]);
    }
  }
  return out;
}

export const DOTS = { se: dots(COUNTRIES.se), ee: dots(COUNTRIES.ee) };

/** Label anchors for the country names. */
export const LABELS = { se: project(15.2, 63.4), ee: project(25.6, 58.8) };
