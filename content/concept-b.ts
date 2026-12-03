/**
 * Concept B homepage (/concept-b). Layout, type scale, spacing and colours follow the
 * agreed reference (einride.tech): black and white, one 16px text size, large Inter
 * for statements, square corners. Copy is enrouteQ's own.
 * Images come from content/visuals.ts (our own) or content/photos.ts (stock, credited).
 * Figures marked DEMO are not confirmed.
 */
import type { StaticImageData } from "next/image";
import { links } from "./site";
import { proofStrip } from "./home";
import { photos } from "./photos";
import { visuals } from "./visuals";

/** Any image on this page: one of our own visuals or a credited stock photo. */
export type CbImage = { src: StaticImageData; alt: string; position?: string; author?: string };

export const cbTopBar = {
  news: { label: "Latest news", href: "/news" },
  secondary: { label: "Public tenders", href: links.tenders },
} as const;

export const cbNav = {
  items: [
    { label: "Solutions", href: "#solutions", live: false },
    { label: "Live", href: "#live", live: true },
    { label: "About", href: "/about", live: false },
  ],
  cta: { label: "Talk to us", href: links.talk },
  menu: "Menu",
  close: "Close",
} as const;

export const cbHero = {
  image: visuals.depotChargingBays as CbImage,
  live: "Live in Sweden and Estonia.",
  line: "Electric depots and battery sites, designed, built and operated by one team.",
  intro:
    "Fleets are going electric faster than the grid can grow. We close the gap: we design the site, build it, and run it every day on our own software, eQ.",
} as const;

export const cbStatement =
  "Electric fleets, made simple. Depots, batteries, charging and software—designed, built and run by one team on one platform.";

export const cbSolutions = {
  label: "Solutions",
  items: [
    {
      name: "Electric depots",
      body: "Every bus and truck charged and ready for its next departure, within the grid connection you already have. We plan the charging around your timetable, not the other way round.",
      image: visuals.depotAerial as CbImage,
      href: links.depots,
    },
    {
      name: "Battery sites",
      body: "Batteries that cut your peaks and your energy bill first. When you don't need them, they earn income on the grid markets.",
      image: visuals.energyStorageFacility as CbImage,
      href: links.batterySites,
    },
    {
      name: "Charging hubs",
      body: "Full speed at every plug. Chargers, power and software designed together, so the hub stays fast even when it's busy.",
      image: visuals.charger180kw as CbImage,
      href: "/solutions/charging-hubs",
    },
    {
      name: "eQ software",
      body: "eQ runs it all. It decides when every vehicle charges and every battery works, and lets you follow your site live.",
      image: photos.stepOperate as CbImage,
      href: "/eq",
    },
  ],
} as const;

export const cbLive = {
  title: ["Live and operational", "in Sweden and Estonia."],
  body: "Everything we sell runs in our own operation first. Today 12 sites and 38 MW run on eQ, starting with our own reference site in Staffanstorp, Skåne.", // DEMO figures
  link: { label: "Live", href: links.staffanstorp },
  images: {
    left: visuals.minibusesNordic as CbImage,
    centre: visuals.busWash as CbImage,
    right: visuals.staffanstorpCoachCharging as CbImage,
  },
  caption: "An electric coach charging at our reference site in Staffanstorp.",
} as const;

/* ---------- Scroll scenes ---------- */

/** Scene 1 (after the statement): a small framed photo grows to full screen, shows a
 *  caption, then shrinks back into a frame. */
export const cbZoom = {
  image: visuals.logisticsAerial as CbImage,
  label: "One site",
  title: "Solar, batteries, chargers and eQ software, run as one.",
} as const;

/** Scene 2 (before "Live"): full-screen photos wipe up one after another, one figure
 *  each. Figures are the DEMO values from content/home.ts (proofStrip). */
const statImages: CbImage[] = [visuals.coachChargingDusk, photos.solarDusk, visuals.coachFleet];
export const cbStats = {
  label: "In operation today",
  slides: proofStrip.stats.map((s, i) => ({
    value: s.value,
    unit: "unit" in s ? s.unit : undefined,
    label: s.label,
    image: statImages[i],
  })),
};

/** Scene 3 (before the call to action): photos spread out from the centre line. */
export const cbConstellation = {
  lines: ["Depots. Batteries.", "Charging. Software."],
  answer: "One partner.",
  images: [
    visuals.depotAerial,
    visuals.charger180kw,
    visuals.energyStorageFacility,
    visuals.minibusesNordic,
    visuals.busWash,
    visuals.coachFleet,
    visuals.staffanstorpCoachCharging,
    visuals.depotChargingBays,
    visuals.logisticsAerial,
    visuals.coachChargingDusk,
    photos.solarDusk,
    photos.stepOperate,
  ] as CbImage[],
};

export const cbCta = {
  title: "Electrify your fleet with one partner.",
  sub: "Show us your site. We'll show you what it can save.",
  link: { label: "Talk to us", href: links.talk },
} as const;

export const cbFooter = {
  solutionsLabel: "Solutions",
  newsletter: {
    label: "Sign up to our newsletter",
    placeholder: "email@company.com",
    submit: "Submit",
    note: "We use your e-mail to send you our newsletter – see our",
    privacy: { label: "Privacy Notice", href: "/privacy" },
  },
  // TODO(marketing): real enrouteQ profile URLs
  social: [
    { label: "LinkedIn", href: "#" },
    { label: "Instagram", href: "#" },
    { label: "YouTube", href: "#" },
  ],
  company: [
    { label: "About", href: "/about" },
    { label: "News", href: "/news" },
    { label: "Customer cases", href: "/cases" },
    { label: "Public tenders", href: links.tenders },
    { label: "Contact", href: links.talk },
    { label: "Careers", href: "/careers" },
  ],
  legal: [{ label: "Privacy", href: "/privacy" }],
  companyName: "EnrouteQ AB · Sweden · Estonia",
} as const;

/** Stock photos used on this page, for the credit line in the footer. */
export const cbStockCredits = [
  cbHero.image,
  ...cbSolutions.items.map((i) => i.image),
  ...Object.values(cbLive.images),
  cbZoom.image,
  ...cbStats.slides.map((s) => s.image),
  ...cbConstellation.images,
]
  .map((img) => img.author)
  .filter((a, i, all): a is string => !!a && all.indexOf(a) === i);
