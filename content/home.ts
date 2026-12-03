/**
 * Homepage copy for the sections below the 3D city (in page order).
 * Marketing can edit everything here. Numbers marked DEMO are realistic illustrations,
 * not confirmed figures: replace them before launch. Plain numbers (e.g. "38" or
 * "1 200") count up on scroll automatically.
 */

/* 1 · Proof strip */
/* Shown as full-screen photo panels that stack over each other while you scroll.
 * `photo` is a key of `photos` in content/photos.ts. */
export const proofStrip = {
  live: { label: "Live", markets: "Sweden & Estonia", lead: "Electric depots we build, own and run.", photo: "nordicDepot" },
  stats: [
    { value: "12", label: "sites we run ourselves", photo: "busChargers" }, // DEMO
    { value: "38", unit: "MW", label: "we own and operate", photo: "solarDusk" }, // DEMO
    { value: "1 240", label: "vehicles charged today", photo: "evNight" }, // DEMO
  ],
} as const;

/* 4b · Zoom-through interlude (between The problem and What you get)
 * Photo tiles fly out from the question, then the centre photo opens to full screen. */
export const zoomThrough = {
  eyebrow: "Five jobs",
  title: "What does it take to run a depot on electricity?",
  highlight: "on electricity?",
  tiles: [
    "greenBuses",
    "pylons",
    "plugIn",
    "solar",
    "breakers",
    "busYard",
    "gridSunset",
    "powerCabinets",
    "blueBus",
    "depotBuses",
  ],
  centre: "chargingNight",
  reveal: {
    eyebrow: "The answer",
    title: "Grid, energy, chargers, batteries and software. Working as one.",
    body: "Planned, built and run by one team, on one contract.",
  },
} as const;

/* 2 · Partners (logo marquee)
 * Placeholders until real logos are approved. To add a real logo, put the file in
 * public/partners/ (SVG preferred, single colour works best) and set `logo`, e.g.
 * { name: "Acme Charging", logo: "/partners/acme.svg" }.
 */
export const partners = {
  eyebrow: "Partners",
  title: "Built with the companies behind the hardware.",
  logos: [
    { name: "Partner A" },
    { name: "Partner B" },
    { name: "Partner C" },
    { name: "Partner D" },
    { name: "Partner E" },
    { name: "Partner F" },
    { name: "Partner G" },
    { name: "Partner H" },
  ] as { name: string; logo?: string }[],
};

/* 3 · Who it's for */
export const whoFor = {
  eyebrow: "Who it's for",
  title: "Two things.",
  cards: [
    {
      id: "depots",
      number: "01",
      name: "Electric depots",
      headline: "Every vehicle charged and ready for its next departure.",
      highlight: "ready for its next departure",
      body: "Within the grid you have. We plan the charging around your timetable, not the other way round.",
      tags: ["Bus", "Truck", "Logistics"],
      photo: "whoDepots",
      cta: { label: "See depots", href: "/depots" },
    },
    {
      id: "batteries",
      number: "02",
      name: "Battery sites",
      headline: "Lower peaks and a lower energy bill first. Market income on top.",
      highlight: "Market income on top.",
      body: "Batteries shave the peaks on your own site first. When you don't need them, they earn on the grid markets.",
      tags: ["Commercial", "Industrial", "Grid-scale"],
      photo: "whoBatteries",
      cta: { label: "See battery sites", href: "/battery-sites" },
    },
  ],
  tender: {
    lead: "Buying through a public tender?",
    link: "Our certifications and references",
    href: "/public-tenders",
  },
} as const;

/* 4 · The problem */
export const problem = {
  eyebrow: "The problem",
  title: "Going electric turns one job into five.",
  highlight: "one job into five",
  items: [
    {
      number: "01",
      title: "The grid can't take your fleet.",
      body: "Charge everything when the vehicles come home and you spike above your connection. Asking for a bigger one takes time and money.",
    },
    {
      number: "02",
      title: "Energy costs you can't plan.",
      body: "Prices move by the hour and peaks are billed by the month. Without control, the energy bill becomes a guess.",
    },
    {
      number: "03",
      title: "Five suppliers, nobody owns the result.",
      body: "Grid, energy, vehicles, chargers and software, maintenance. Many suppliers, and nobody answers for the whole site.",
    },
  ],
  chart: {
    eyebrow: "A depot over 24 hours",
    title: "Same fleet, same connection.",
    limitLabel: "GRID LIMIT 1 200 kW", // DEMO: same as numbers.grid.limit
    unmanaged: "Unmanaged charging",
    managed: "With enrouteQ",
    overLabel: "Over the limit",
    caption: "Illustrative load profile. eQ moves charging to when the grid has room, so the site stays under its connection.",
  },
  answer: { lead: "One partner does all five.", emphasis: "That's us." },
} as const;

/* 5 · What you get */
export const whatYouGet = {
  eyebrow: "What you get",
  title: "One package. One partner.",
  highlight: "One partner.",
  cards: [
    {
      id: "build",
      number: "01",
      title: "Design & build",
      lead: "Turnkey and ISO-certified, from first study to a running site.",
      points: ["Simulated before anything is built", "One team for grid, civil, electrical and chargers", "ISO-certified delivery"],
    },
    {
      id: "operate",
      number: "02",
      title: "Operate",
      lead: "Every day on eQ, our own AI platform.",
      points: ["Day and night, our people behind it", "Care per asset: service and repairs", "Charging planned around your timetable"],
    },
    {
      id: "energy",
      number: "03",
      title: "Energy included",
      lead: "On the same bill. The battery earns on the market.",
      points: ["Energy bought and planned for you", "Your own solar used first", "Battery income on top"],
    },
  ],
  summary: ["One contract", "One bill", "One partner accountable"],
} as const;

/* 6 · eQ platform
 * Module list and live/coming status come from `eqModules` in content/site.ts (shared
 * with the 3D city's eQ panel), so they are edited in one place.
 */
export const eqPlatform = {
  eyebrow: "eQ platform",
  title: "eQ runs every site. You stay in control.",
  highlight: "You stay in control.",
  body: "Our own AI platform plans, runs and settles every depot, charger, solar array and battery, every day. You see everything and decide what matters. Ask eQoo, our AI assistant, anything about your site.",
  modulesLabel: "Modules",
  legend: { live: "Live", coming: "Coming" },
  ctas: {
    explore: { label: "Explore eQ", href: "/eq" },
    eqoo: { label: "Talk to eQoo", href: "/eq#eqoo" },
  },
  /* Illustrative console (DEMO values) */
  console: {
    title: "eQ · Your sites",
    status: "All systems normal",
    rows: [
      { name: "Depot", detail: "Charging to timetable", value: "118 / 120", unit: "vehicles" }, // DEMO
      { name: "Battery · BESS 01", detail: "Shaving the evening peak", value: "420", unit: "kW" }, // DEMO
      { name: "Charging hub", detail: "Load balanced", value: "860", unit: "kW" }, // DEMO
    ],
    chartLabel: "Site load today",
    eqoo: "118 of 120 vehicles ready for the first departure. Want the charging plan?", // DEMO
  },
} as const;

/* 7 · Where we run
 * Staffanstorp is real. The other sites are PLACEHOLDERS (generic names, approximate
 * areas): replace them with real sites, or delete them. lon/lat place the marker on the map.
 */
export const whereWeRun = {
  eyebrow: "Where we run",
  title: "Sweden & Estonia. Live.",
  highlight: "Live.",
  body: "Sites we design, build and run every day. The first one is our own.",
  countries: { se: "Sweden", ee: "Estonia" },
  sites: [
    {
      id: "staffanstorp",
      name: "Staffanstorp",
      place: "Skåne, Sweden",
      kind: "Reference site",
      lon: 13.21,
      lat: 55.64,
      featured: true,
      text: "Solar, battery, charging and wash on one site. Proven in our own operation first.",
      cta: { label: "See Staffanstorp", href: "/references/staffanstorp" },
    },
    { id: "sto", name: "[Site]", place: "Stockholm area", kind: "Depot", lon: 18.0, lat: 59.33 },
    { id: "got", name: "[Site]", place: "Gothenburg area", kind: "Battery site", lon: 11.97, lat: 57.7 },
    { id: "tll", name: "[Site]", place: "Tallinn area", kind: "Depot", lon: 24.75, lat: 59.44 },
    { id: "tar", name: "[Site]", place: "Tartu area", kind: "Battery site", lon: 26.72, lat: 58.38 },
  ],
} as const;

/* 8 · Case studies
 * DEMO cases: generic customer descriptions, real towns and illustrative results so the
 * section reads properly. Replace every field with real, approved cases before launch. `kind` sets the filter and chip (depot | battery | solar); `photo` is a key of content/photos.ts.
 */
export const caseStudies = {
  eyebrow: "Case studies",
  title: "Real sites. What they got.",
  highlight: "What they got.",
  allLink: { label: "See all cases", href: "/cases" },
  items: [
    {
      kind: "depot",
      customer: "Regional bus operator", // DEMO
      place: "Helsingborg, Sweden", // DEMO
      result: "64", // DEMO
      photo: "caseBusOperator",
      resultLabel: "vehicles charged every night",
      summary: "Depot charging built around the timetable. Every bus leaves full, inside the connection the site already had.", // DEMO
      href: "/cases",
    },
    {
      kind: "battery",
      customer: "Food distribution centre", // DEMO
      place: "Tallinn, Estonia", // DEMO
      result: "38%", // DEMO
      photo: "caseBatteryCabinets",
      resultLabel: "lower peak power",
      summary: "A 2 MWh battery takes the evening peak off the bill, then trades on the grid markets when the site doesn't need it.", // DEMO
      href: "/cases",
    },
    {
      kind: "solar",
      customer: "Logistics hub", // DEMO
      place: "Jönköping, Sweden", // DEMO
      result: "91%", // DEMO
      photo: "caseSolarHub",
      resultLabel: "of solar used on site",
      summary: "A solar canopy over the truck bays. The energy goes straight into the chargers and the warehouse.", // DEMO
      href: "/cases",
    },
    {
      kind: "depot",
      customer: "City bus depot", // DEMO
      place: "Tartu, Estonia", // DEMO
      result: "1 100", // DEMO
      photo: "caseCityDepot",
      resultLabel: "kW, no grid upgrade needed",
      summary: "Forty buses fitted inside the existing 1.1 MW connection by planning when each one charges.", // DEMO
      href: "/cases",
    },
    {
      kind: "battery",
      customer: "Industrial site", // DEMO
      place: "Norrköping, Sweden", // DEMO
      result: "€210k", // DEMO
      photo: "caseGridMarket",
      resultLabel: "market income per year",
      summary: "Peak shaving first. When the battery is free, eQ bids it into the frequency markets.", // DEMO
      href: "/cases",
    },
    {
      kind: "solar",
      customer: "Truck depot", // DEMO
      place: "Pärnu, Estonia", // DEMO
      result: "27%", // DEMO
      photo: "caseSolarTruck",
      resultLabel: "lower energy bill",
      summary: "Solar, battery and charging planned as one site, settled on one monthly bill.", // DEMO
      href: "/cases",
    },
  ],
  kinds: { depot: "Depot", battery: "Battery site", solar: "Solar" },
} as const;

/* 9 · How you pay */
export const howYouPay = {
  eyebrow: "How you pay",
  title: "Two ways to pay. The same site.",
  highlight: "The same site.",
  rowLabels: { upfront: "Upfront", monthly: "Every month", owner: "Ownership", fit: "A good fit when" },
  options: [
    {
      id: "we",
      letter: "A",
      name: "We finance it",
      promise: "No upfront cost.",
      upfront: "Nothing. We invest in the site.",
      monthly: "One fee for the site, its operation and the energy.",
      owner: "enrouteQ owns and runs the site.",
      fit: "You want to go electric without tying up capital.",
      cta: { label: "Simulate your site", href: "/simulate" },
    },
    {
      id: "you",
      letter: "B",
      name: "You finance it",
      promise: "You own the site.",
      upfront: "You invest in the site.",
      monthly: "A fee for operation and energy.",
      owner: "You own it. We run it every day.",
      fit: "You want the asset on your own balance sheet.",
      cta: { label: "Talk to us", href: "/contact" },
    },
  ],
  either: "Energy included on the same bill, either way.",
} as const;

/* 10 · How it works */
export const howItWorks = {
  eyebrow: "How it works",
  title: "From a free simulation to a site that runs itself.",
  highlight: "a site that runs itself.",
  body: "Four steps, one partner. You know what it costs and what it saves before anything is built.",
  cta: { label: "Simulate your site", href: "/simulate" },
  steps: [
    {
      name: "Simulate",
      photo: "stepSimulate",
      tag: "Free",
      lead: "A person checks the result.",
      body: "Send us your timetable, vehicles and grid connection. We simulate charging, energy and cost, and an engineer checks it before you see it.",
    },
    {
      name: "Design",
      photo: "stepDesign",
      tag: "Whole site",
      lead: "The whole site, on paper first.",
      body: "Grid, chargers, solar, battery and software designed together, sized to the connection you already have.",
    },
    {
      name: "Build",
      photo: "stepBuild",
      tag: "Turnkey · ISO-certified",
      lead: "One team, from permits to power-on.",
      body: "We build and commission the site. You get one contact, not five suppliers.",
    },
    {
      name: "Operate",
      photo: "stepOperate",
      tag: "Every day on eQ",
      lead: "We run it. You stay in control.",
      body: "We operate, maintain and settle the site every day on eQ. You follow it live and decide what matters.",
    },
  ],
} as const;

/* 11 · Proof timeline
 * Only the years and "Live in Sweden & Estonia" come from the brief. The milestone titles
 * and lines are DEMO copy: replace them with what actually happened.
 */
export const proofTimeline = {
  eyebrow: "Proof",
  title: "Proven in our own operation first.",
  highlight: "in our own operation first.",
  events: [
    { year: "2015", title: "Our first charging site", text: "We started by building and running charging for electric fleets ourselves." }, // DEMO
    { year: "2023", title: "eQ goes live", text: "Our own platform starts running depots and batteries every day." }, // DEMO
    { year: "2026", title: "Live in Sweden & Estonia", text: "12 sites and 38 MW in operation across both markets.", current: true }, // DEMO
  ],
} as const;

/* 12 · Final CTA */
export const finalCta = {
  eyebrow: "Simulate",
  title: "Show us your site. We'll show you what it can save.",
  highlight: "We'll show you what it can save.",
  note: "Free. A person checks the result.",
  talk: { label: "Talk to us", href: "/contact" },
  /** Interactive mini simulator. Every figure it shows is an illustration until the
   *  rates below are replaced with enrouteQ's real numbers. */
  simulator: {
    label: "Quick estimate",
    disclaimer: "Illustrative estimate. The full simulation uses your real data.",
    run: "Run the full simulation",
    currency: "€",
    /** DEMO rates (realistic Nordic ballpark figures): replace with enrouteQ's real values */
    rates: {
      peakTariffPerKwYear: 60, // € saved per kW of peak removed, per year
      shiftValuePerKwh: 0.02, // € per kWh moved to cheaper hours
      solarValuePerKwh: 0.08, // € per kWh of solar used on site
      marketIncomePerKwhYear: 40, // € grid-market income per kWh of battery, per year
      kwhPerKm: 1.1, // electric bus/truck consumption
    },
    modes: [
      {
        id: "fleet",
        tab: "Fleet",
        href: "/simulate?start=fleet",
        inputs: [
          { id: "vehicles", label: "Vehicles", min: 5, max: 200, step: 5, value: 40, unit: "" },
          { id: "km", label: "Km per vehicle per day", min: 50, max: 400, step: 10, value: 220, unit: "km" },
        ],
      },
      {
        id: "site",
        tab: "Site",
        href: "/simulate?start=site",
        inputs: [
          { id: "mwh", label: "Energy use per year", min: 200, max: 10000, step: 100, value: 2400, unit: "MWh" },
          { id: "grid", label: "Grid connection", min: 200, max: 5000, step: 50, value: 900, unit: "kW" },
        ],
      },
      {
        id: "battery",
        tab: "Battery",
        href: "/simulate?start=battery",
        inputs: [
          { id: "kwh", label: "Battery size", min: 200, max: 8000, step: 100, value: 2000, unit: "kWh" },
          { id: "peak", label: "Site peak today", min: 200, max: 5000, step: 50, value: 1500, unit: "kW" },
        ],
      },
    ],
  },
} as const;

/* 13 · Footer */
export const footer = {
  oneLiner: "We design, build and operate electric depots and battery sites.",
  tagline: "Proven in our own operation first.",
  cta: { label: "Simulate your site", href: "/simulate" },
  links: [
    { label: "Fleets", href: "/solutions/bus-fleets" },
    { label: "Batteries", href: "/battery-sites" },
    { label: "Build", href: "/how-we-do-it/build" },
    { label: "Discover", href: "/cases" },
    { label: "How we pay", href: "/how-you-pay" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  company: "EnrouteQ AB",
  markets: ["Sweden", "Estonia"],
  backToTop: "Back to top",
} as const;
