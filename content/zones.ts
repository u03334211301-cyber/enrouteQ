/**
 * The places in the virtual city. Marketing edits copy here; no 3D code needed.
 *
 * Fields
 * - id            URL hash (#depot) and internal key. Don't rename without updating links.
 * - name          Short label used in the hover pill and the dock.
 * - eyebrow       Mono caps line above the title (◆ is added automatically).
 * - title         Panel headline. `highlight` (optional) must be an exact substring: shown in Amber.
 * - description   Two short lines.
 * - bullets       Exactly three points.
 * - stats         One or two key numbers. Values come from content/numbers.ts.
 * - cta           Primary button in the panel.
 * - extra         Optional extra block: "gridLimit" chart or eQ "modules" chips.
 * - position      Where the place sits in the 3D city (x, y, z). Changing it moves the model.
 * - cameraPosition / cameraTarget
 *                 The framed close-up shot when the place is opened (world units).
 *                 Tip: keep the camera ~12–16 units from the target, 5–8 units up.
 * - hotspot       Position (in % of a 16:9 frame) of the button on the no-WebGL fallback image.
 */
import { numbers } from "./numbers";
import { links } from "./site";

export type ZoneId = "depot" | "charging" | "solar" | "battery" | "grid" | "eq" | "wash";

export type Vec3 = [number, number, number];

export interface ZoneStat {
  value: string;
  unit?: string;
  label: string;
}

export interface Zone {
  id: ZoneId;
  name: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
  bullets: [string, string, string];
  stats: ZoneStat[];
  cta: { label: string; href: string };
  extra?: "gridLimit" | "modules";
  position: Vec3;
  cameraPosition: Vec3;
  cameraTarget: Vec3;
  hotspot: { x: number; y: number };
}

export const zones: Zone[] = [
  {
    id: "depot",
    name: "Electric depot",
    eyebrow: "Electric depot",
    title: "Every vehicle charged and ready for its next departure.",
    highlight: "ready for its next departure",
    description:
      "Every vehicle charged and ready for its next departure, within the grid you have. We plan the charging around your timetable, not the other way round.",
    bullets: [
      "Smart charging schedules",
      "Fits the existing grid connection",
      "Depots for bus, truck and logistics",
    ],
    stats: [
      { value: numbers.depot.vehiclesReady, label: "vehicles ready every morning" },
      { value: numbers.depot.peakManaged, unit: "kW", label: "peak kept inside the connection" },
    ],
    cta: { label: "See depots", href: links.depots },
    position: [5, 0, 3],
    cameraPosition: [13, 5.5, 18.5],
    cameraTarget: [5, 1.2, 3],
    hotspot: { x: 66, y: 75 },
  },
  {
    id: "charging",
    name: "Charging hub",
    eyebrow: "Charging hub",
    title: "Fast, reliable charging run by eQ every day.",
    highlight: "run by eQ every day",
    description:
      "Public or fleet fast charging with the load shared across every charger. Energy, charging and operation on one bill.",
    bullets: [
      "Uptime watched by eQ, every day",
      "Load balancing across all chargers",
      "One bill for energy and charging",
    ],
    stats: [
      { value: numbers.charging.uptime, unit: "%", label: "charger uptime" },
      { value: numbers.charging.chargerPower, unit: "kW", label: "per fast charger" },
    ],
    cta: { label: "Simulate your fleet", href: links.simulate },
    position: [16.5, 0, 1],
    cameraPosition: [23.5, 6.5, 13],
    cameraTarget: [16.5, 1, 1],
    hotspot: { x: 85, y: 67 },
  },
  {
    id: "solar",
    name: "Solar",
    eyebrow: "Solar",
    title: "Your own energy, used first.",
    highlight: "used first",
    description:
      "Solar canopies and roofs over your site. What you produce goes to your vehicles and your battery before you buy from the grid.",
    bullets: [
      "A lower energy bill",
      "Feeds the battery during the day",
      "Run by eQ together with the rest of the site",
    ],
    stats: [
      { value: numbers.solar.capacity, unit: "kWp", label: "installed on site" },
      { value: numbers.solar.selfUse, unit: "%", label: "of solar used on site" },
    ],
    cta: { label: "Simulate your site", href: links.simulate },
    position: [4, 0, -6.5],
    // high front view: panel faces visible, sunbeams come in from the top of the frame
    cameraPosition: [13, 11.5, 7.5],
    cameraTarget: [2.5, 2.5, -8],
    hotspot: { x: 63, y: 55 },
  },
  {
    id: "battery",
    name: "Battery site",
    eyebrow: "Battery site (BESS)",
    title: "Lower peaks and a lower energy bill first. Market income on top.",
    highlight: "Market income on top.",
    description:
      "Batteries shave the peaks on your own site first. When you don't need them, they earn on the grid markets.",
    bullets: [
      "Peak shaving",
      "Grid-market trading",
      "Commercial, industrial and grid-scale",
    ],
    stats: [
      { value: numbers.battery.capacity, unit: "MWh", label: "storage on site" },
      { value: numbers.battery.peakReduction, unit: "%", label: "lower peaks" },
    ],
    cta: { label: "See battery sites", href: links.batterySites },
    position: [-8, 0, -0.5],
    cameraPosition: [-2, 5.5, 10.5],
    cameraTarget: [-8, 1, -0.5],
    hotspot: { x: 44, y: 65 },
  },
  {
    id: "grid",
    name: "Grid connection",
    eyebrow: "Grid connection",
    title: "The grid can't take your fleet? Managed, it fits.",
    highlight: "Managed, it fits.",
    description:
      "Unmanaged charging spikes above your connection limit. eQ schedules every charger and battery so the site stays under it.",
    bullets: [
      "Stay within the connection you have",
      "Avoid or delay a costly grid upgrade",
      "Simulated before anything is built",
    ],
    stats: [
      { value: numbers.grid.limit, unit: "kW", label: "grid limit" },
      { value: numbers.grid.peakAvoided, unit: "kW", label: "peak avoided" },
    ],
    cta: { label: "Simulate before you ask for a grid upgrade", href: links.simulate },
    extra: "gridLimit",
    position: [-19, 0, -3],
    cameraPosition: [-8.5, 8, 10.5],
    cameraTarget: [-19, 2.2, -3],
    hotspot: { x: 30, y: 58 },
  },
  {
    id: "eq",
    name: "eQ control centre",
    eyebrow: "eQ platform",
    title: "eQ runs every site. You stay in control.",
    highlight: "You stay in control.",
    description:
      "Our own AI platform operates depots, chargers, solar and batteries every day. Ask eQoo, our AI assistant, anything about your site.",
    bullets: [
      "Every site run on one platform",
      "Live data and full control for you",
      "eQoo answers in plain words",
    ],
    stats: [
      { value: numbers.eq.sitesRun, label: "sites run on eQ" },
      { value: numbers.eq.dataPoints, label: "decisions per day" },
    ],
    cta: { label: "Talk to eQoo", href: links.eqoo },
    extra: "modules",
    position: [-5, 0, -12.5],
    cameraPosition: [7.5, 9, 6.5],
    cameraTarget: [-5, 5.2, -12.5],
    hotspot: { x: 52, y: 45 },
  },
  {
    id: "wash",
    name: "Wash & workshop",
    eyebrow: "Reference / Staffanstorp, Sweden",
    title: "Solar, battery, charging and wash on one site.",
    highlight: "on one site",
    description:
      "Our reference site in Staffanstorp runs everything together on eQ. Proven in our own operation first.",
    bullets: [
      "Solar, battery, charging and wash",
      "Operated every day on eQ",
      "The same setup we build for you",
    ],
    stats: [
      { value: numbers.wash.vehiclesPerDay, label: "vehicles per day" },
      { value: numbers.wash.energyPerYear, unit: "MWh", label: "per year" },
    ],
    cta: { label: "See Staffanstorp", href: links.staffanstorp },
    position: [16.5, 0, -8.5],
    cameraPosition: [8, 6, -17.5],
    cameraTarget: [16.8, 1.2, -8.5],
    hotspot: { x: 82, y: 51 },
  },
];

/** Tour / "Next place" order. */
export const zoneOrder: ZoneId[] = ["depot", "charging", "solar", "battery", "grid", "eq", "wash"];

export const zoneById = Object.fromEntries(zones.map((z) => [z.id, z])) as Record<ZoneId, Zone>;

export function isZoneId(v: string): v is ZoneId {
  return (zoneOrder as string[]).includes(v);
}

export function nextZone(id: ZoneId, step = 1): ZoneId {
  const i = zoneOrder.indexOf(id);
  return zoneOrder[(i + step + zoneOrder.length) % zoneOrder.length];
}
