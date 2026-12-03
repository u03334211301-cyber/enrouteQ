/**
 * Hero copy, links and eQ modules. Marketing can edit this file freely.
 * `highlight` must be an exact substring of the headline: it is rendered in Amber
 * (one highlighted phrase per headline only).
 */

export const links = {
  simulate: "/simulate",
  talk: "/contact",
  eqoo: "/eq#eqoo",
  depots: "/depots",
  batterySites: "/battery-sites",
  staffanstorp: "/references/staffanstorp",
  tenders: "/public-tenders",
} as const;

export const hero = {
  eyebrow: "ENROUTEQ / ENERGY INFRASTRUCTURE FOR ELECTRIC FLEETS & BATTERIES",
  headline: "We design, build and operate electric depots and battery sites.",
  highlight: "electric depots and battery sites",
  sub: "Proven in our own operation first.",
  primaryCta: { label: "Simulate your site", href: links.simulate },
  secondaryCta: { label: "Talk to us", href: links.talk },
  tourLabel: "Take the tour",
  hint: "Click any place in the city to explore ↗",
  hintTouch: "Tap any place in the city to explore",
  markets: "Live in Sweden & Estonia",
} as const;

export type ModuleStatus = "live" | "coming";

/** eQ platform modules. TODO(marketing): confirm which modules are live today. */
export const eqModules: { name: string; status: ModuleStatus }[] = [
  { name: "Design", status: "live" },
  { name: "Optimizer", status: "live" },
  { name: "Control", status: "live" },
  { name: "Market", status: "live" },
  { name: "Connect", status: "live" },
  { name: "Route", status: "coming" },
  { name: "Project", status: "coming" },
  { name: "Forecast", status: "coming" },
  { name: "Care", status: "live" },
  { name: "Commerce", status: "coming" },
  { name: "Insight", status: "live" },
];

/** Tour timing (seconds per place). */
export const tour = { secondsPerZone: 6 } as const;
