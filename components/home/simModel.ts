import { finalCta } from "@/content/home";

/**
 * Tiny illustrative load model behind the homepage "Quick estimate".
 * 24 hourly points of grid demand (kW): `before` = today, `after` = with enrouteQ.
 * All rates come from content/home.ts (finalCta.simulator.rates) and are placeholders.
 */
export type ModeId = (typeof finalCta.simulator.modes)[number]["id"];
export type SimResult = {
  before: number[];
  after: number[];
  limit: number;
  limitLabel: string;
  savings: number;
  stats: { label: string; value: string }[];
};

const R = finalCta.simulator.rates;
const H = Array.from({ length: 24 }, (_, h) => h);
const max = (a: number[]) => Math.max(...a);
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
const fmt = (n: number, d = 0) => n.toLocaleString("en-GB", { maximumFractionDigits: d, minimumFractionDigits: d });

/** business-day load shape, mean = 1 */
const SHAPE = (() => {
  const raw = H.map((h) => 0.55 + 0.75 * Math.exp(-(((h - 12.5) / 4.2) ** 2)));
  const m = sum(raw) / 24;
  return raw.map((v) => v / m);
})();

/** spread `energy` kWh evenly over the night hours (00–05), without passing `cap` */
function recharge(after: number[], energy: number, cap: number) {
  const night = [0, 1, 2, 3, 4, 5];
  const per = energy / night.length;
  return after.map((v, h) => (night.includes(h) ? Math.min(cap, v + per) : v));
}

function fleet(vehicles: number, km: number): SimResult {
  const energy = vehicles * km * R.kwhPerKm; // kWh charged per day
  const base = 15 + vehicles * 0.8;
  const load = H.map((h) => base * (h >= 6 && h <= 18 ? 1.4 : 1));
  // unmanaged: everyone plugs in on return (17–22); managed: spread over the night (20–05)
  const before = load.map((v, h) => v + (h >= 17 && h <= 22 ? energy / 6 : 0));
  const after = load.map((v, h) => v + (h >= 20 || h < 6 ? energy / 10 : 0));
  const cut = max(before) - max(after);
  return {
    before,
    after,
    limit: max(after) * 1.08,
    limitLabel: "Grid connection you need",
    savings: cut * R.peakTariffPerKwYear + energy * 365 * R.shiftValuePerKwh * 0.6,
    stats: [
      { label: "Peak power cut", value: `${fmt(cut)} kW · ${fmt((cut / max(before)) * 100)}%` },
      { label: "Charged every night", value: `${fmt(energy / 1000, 1)} MWh` },
    ],
  };
}

function site(mwh: number, grid: number): SimResult {
  const avg = (mwh * 1000) / 8760;
  const before = SHAPE.map((s) => avg * s);
  const solar = H.map((h) => (h >= 7 && h <= 19 ? avg * 0.6 * Math.cos(((h - 13) / 6) * (Math.PI / 2)) : 0)).map((v) => Math.max(0, v));
  const net = before.map((v, h) => Math.max(avg * 0.25, v - solar[h]));
  const cap = max(net) * 0.82;
  const clipped = sum(net.map((v) => Math.max(0, v - cap)));
  const after = recharge(net.map((v) => Math.min(v, cap)), clipped, cap);
  const cut = max(before) - max(after);
  const solarYear = sum(solar) * 365;
  return {
    before,
    after,
    limit: grid,
    limitLabel: "Your grid connection",
    savings: cut * R.peakTariffPerKwYear + solarYear * R.solarValuePerKwh,
    stats: [
      { label: "Peak power cut", value: `${fmt(cut)} kW · ${fmt((cut / max(before)) * 100)}%` },
      { label: "Solar used on site", value: `${fmt(solarYear / 1000)} MWh / yr` },
    ],
  };
}

function battery(kwh: number, peak: number): SimResult {
  const top = max(SHAPE);
  const before = SHAPE.map((s) => (s / top) * peak);
  const shave = Math.min(kwh / 3, peak * 0.45);
  const cap = peak - shave;
  const clipped = sum(before.map((v) => Math.max(0, v - cap)));
  const after = recharge(before.map((v) => Math.min(v, cap)), clipped, cap);
  const market = kwh * R.marketIncomePerKwhYear;
  return {
    before,
    after,
    limit: cap,
    limitLabel: "New peak with battery",
    savings: shave * R.peakTariffPerKwYear + market,
    stats: [
      { label: "Peak power cut", value: `${fmt(shave)} kW · ${fmt((shave / peak) * 100)}%` },
      { label: "Grid-market income", value: `${finalCta.simulator.currency}${fmt(market / 1000)}k / yr` },
    ],
  };
}

export function simulate(mode: ModeId, v: Record<string, number>): SimResult {
  if (mode === "fleet") return fleet(v.vehicles, v.km);
  if (mode === "site") return site(v.mwh, v.grid);
  return battery(v.kwh, v.peak);
}

export { fmt };
