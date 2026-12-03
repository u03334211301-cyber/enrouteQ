/**
 * Concept D homepage (/concept-d). Same visual system as Concept B (einride.tech
 * reference: black and white, 16px text, large Inter, square corners, hairlines).
 * The page follows energy through a site (grid → solar → batteries → charging →
 * vehicles → eQ), and every step is presented differently (`kind`): a pinned split, a
 * picture that grows to full screen, a sideways gallery, a split with a charging meter,
 * clickable tabs, and full-screen figure wipes. Each step opens with the phrase that leads
 * in from the one before, and a rail on the right shows every step.
 * Images: content/visuals.ts (our own) and content/photos.ts (stock, credited).
 * Figures marked DEMO are not confirmed.
 *
 * Video: a `media` with `video` plays a looping clip, the image is its poster (ideally
 * the clip's first frame) and is shown instead on reduced motion and Save-Data.
 * Clips: 10 s loops, no audio, H.264 MP4, 1920×1080, under ~8 MB, in public/media/video/.
 * Current clips are Pexels stock (Pexels License: free to use, no credit required; we
 * credit anyway in the footer). TODO(marketing): replace with our own footage when we have it.
 */
import { links } from "./site";
import { proofStrip } from "./home";
import { photos } from "./photos";
import { visuals } from "./visuals";
import { cbConstellation, cbCta, cbHero, cbLive, cbSolutions, type CbImage } from "./concept-b";
import gridPoster from "@/public/media/video/grid-poster.jpg";
import solarPoster from "@/public/media/video/solar-depot-poster.jpg";
import chargingPoster from "@/public/media/video/charging-poster.jpg";
import heroPoster from "@/public/media/video/intro-poster.jpg";
import eqDashboard from "@/public/media/eq/dashboard.webp";

/* Pexels clips (pexels.com/video/<slug>-<id>): 4081745 by K, 9790002 by Kindel Media. */
const clips = {
  grid: {
    video: "/media/video/grid.mp4",
    image: { src: gridPoster, alt: "Power lines crossing a forest at dusk", author: "K" } as CbImage,
  },
  /* Our own film (8 s, 1080p, converted from HEVC to H.264 so every browser plays it): a bus
   * depot at night, rows of electric buses parked under solar canopies with chargers
   * overhead. No author: it is our footage, not stock. The poster is its first frame.
   * TODO(brand): bus maker badges are visible on the fronts; check we may show them. */
  solar: {
    video: "/media/video/solar-depot.mp4",
    image: { src: solarPoster, alt: "Electric buses parked at night under solar canopies with chargers overhead" } as CbImage,
  },
  /* Our own intro film (enrouteQ-Intro-1080p.mp4, 23 s, no audio): an aerial view of the site,
   * a 180 kW charger, buses charging and being washed, then coaches at night. It fades up from
   * black, so the poster is the aerial frame at 0.6 s. No author: it is our footage, not stock.
   * TODO(brand): some shots show vehicle and supplier markings (bus maker badges, a
   * destination-sign maker's name, a Sungrow inverter); check we have the rights to show them. */
  hero: {
    video: "/media/video/intro.mp4",
    image: { src: heroPoster, alt: "Aerial view of a depot and industrial area on the edge of town" } as CbImage,
  },
  charging: {
    video: "/media/video/charging.mp4",
    image: { src: chargingPoster, alt: "A hand holding an electric vehicle charging plug", author: "Kindel Media" } as CbImage,
  },
};

export type CdMedia =
  | { kind: "full"; image: CbImage; video?: string }
  | { kind: "split"; images: [CbImage, CbImage] };

/** One night of charging. Hours count from `from` (18 = 18:00). */
export type CdNight = {
  from: number;
  hours: number;
  /** start/end: charging window in hours after `from`; soc: charge on arrival, %; out: first departure */
  vehicles: { name: string; start: number; end: number; soc: number; out: string }[];
  done: string;
};

type Base = {
  id: string;
  label: string;
  /** leads in from the previous step; shown at the top of this one */
  lead: string;
  title: string;
  body: string;
  link?: { label: string; href: string };
};

export type CdScene =
  /** text panel beside a picture that opens from a frame (pinned) */
  | (Base & { kind: "split"; media: CdMedia })
  /** a small picture beside the headline grows to full screen (pinned) */
  | (Base & { kind: "grow"; media: CdMedia })
  /** vertical scroll moves a row of cards sideways (pinned) */
  | (Base & { kind: "gallery"; image: CbImage; points: { title: string; body: string }[] })
  /** picture left, text right, with a meter that fills as you scroll (pinned) */
  | (Base & { kind: "charge"; media: CdMedia; meter: string })
  /** a night on a depot: the clock runs 18:00 → 06:00 with the scroll while each vehicle
   * charges in its own window (pinned) */
  | (Base & { kind: "night"; media: CdMedia; night: CdNight })
  /** clickable tabs that switch the picture; they also cycle on their own */
  | (Base & { kind: "tabs"; tabs: { label: string; body: string; image: CbImage }[] })
  /** an intro, then full-screen figures that wipe up one by one (pinned) */
  | (Base & { kind: "wipes"; image: CbImage; stats: { value: string; unit?: string; label: string; image: CbImage }[] });

const body = (name: string) => cbSolutions.items.find((i) => i.name === name)!.body;

export const cdNav = {
  items: [
    { label: "How it works", href: "#grid", live: false },
    { label: "Live", href: "#live", live: true },
    { label: "About", href: "/about", live: false },
  ],
} as const;

export const cdHero = {
  live: "Live in Sweden and Estonia.",
  title: "From sunlight to departure, on one line.",
  intro: cbHero.intro,
  cta: { label: "Talk to us", href: links.talk },
  media: { kind: "full", ...clips.hero } as CdMedia,
} as const;

const statImages = [visuals.logisticsAerial, photos.solarDusk as CbImage, visuals.charger180kw];

export const cdScenes: CdScene[] = [
  {
    kind: "split",
    id: "grid",
    label: "Grid",
    lead: "It starts with a limit",
    title: "The grid connection you already have.",
    body: "Fleets are going electric faster than the grid can grow, and a bigger connection can take years. So we plan every site around the capacity that is already there.",
    media: { kind: "full", ...clips.grid },
  },
  {
    kind: "grow",
    id: "solar",
    label: "Solar",
    lead: "First, we make our own power",
    title: "Solar, right where vehicles park.",
    body: "Panels on depot roofs and carports turn daylight into charging, on site, without waiting for the grid.",
    media: { kind: "full", ...clips.solar },
  },
  {
    kind: "gallery",
    id: "battery",
    label: "Batteries",
    lead: "Then we store it",
    title: "Batteries for the busy hours.",
    body: body("Battery sites"),
    image: visuals.energyStorageFacility,
    // TODO(marketing): confirm this copy
    points: [
      { title: "Cut the peaks", body: "When every vehicle plugs in at once, the batteries cover the spike, so you stay within your grid connection." },
      { title: "Lower the bill", body: "Store energy when it is cheap, or from your own solar, and use it when it isn't." },
      { title: "Earn on the grid", body: "When you don't need them, the batteries earn income on the grid markets." },
    ],
  },
  {
    kind: "night",
    id: "charging",
    label: "Charging",
    lead: "So every charger runs at full speed",
    // TODO(marketing): confirm this copy
    title: "Every vehicle full by first departure.",
    body: "Six vehicles, one grid connection. eQ staggers the charging through the night, so every plug runs at full power and the site never goes over its limit.",
    media: { kind: "full", image: visuals.coachChargingDusk },
    // DEMO: an example night, not a real site
    night: {
      from: 18,
      hours: 12,
      vehicles: [
        { name: "City bus 01", start: 0.5, end: 4, soc: 18, out: "05:20" },
        { name: "City bus 02", start: 1, end: 4.5, soc: 25, out: "05:35" },
        { name: "Coach 03", start: 3.5, end: 7, soc: 12, out: "05:50" },
        { name: "City bus 04", start: 4.5, end: 8, soc: 30, out: "05:10" },
        { name: "Minibus 05", start: 7, end: 9.5, soc: 40, out: "05:45" },
        { name: "Coach 06", start: 8, end: 11, soc: 20, out: "05:30" },
      ],
      done: "All six full before their first departure.",
    },
  },
  {
    kind: "tabs",
    id: "depot",
    label: "Depots",
    lead: "And every vehicle is ready",
    title: "Ready for the next departure.",
    body: body("Electric depots"),
    // TODO(marketing): confirm this copy
    tabs: [
      { label: "City buses", body: "Overnight charging for the whole fleet, with top-ups between shifts.", image: visuals.depotAerial },
      { label: "Coaches", body: "Fast charging that fits a short turnaround on long routes.", image: visuals.coachChargingDusk },
      { label: "Minibuses", body: "Smaller vehicles, the same plan: every one ready at the start of its shift.", image: visuals.minibusesNordic },
    ],
  },
  {
    kind: "wipes",
    id: "eq",
    label: "eQ software",
    lead: "One system runs all of it",
    title: "eQ connects every part.",
    body: body("eQ software"),
    link: { label: "About eQ", href: "/eq" },
    // our own product: the eQ Multi dashboard, morning briefing (screenshot, rounded corners are transparent)
    // TODO(brand): the screenshot names a customer ("Keolis export") and PayloadCMS; check both may be shown.
    image: {
      src: eqDashboard,
      alt: "The eQ Multi dashboard: a morning briefing with four things that need attention today, key figures, and the health of all 13 eQ products",
    } as CbImage,
    stats: proofStrip.stats.map((s, i) => ({ value: s.value, unit: "unit" in s ? s.unit : undefined, label: s.label, image: statImages[i] })), // DEMO
  },
];


/** After the steps: a large-photo gallery of our own operation. */
export const cdLive = {
  id: "live",
  label: "Live",
  lead: "Proven in our own operation first",
  title: "Live and operational in Sweden and Estonia.",
  body: cbLive.body, // DEMO figures
  link: { label: "Visit Staffanstorp", href: links.staffanstorp },
  images: [visuals.busWash, visuals.staffanstorpCoachCharging] as [CbImage, CbImage],
  caption: cbLive.caption,
} as const;

export const cdCta = {
  id: "talk",
  label: "Your site",
  lead: "Next, yours",
  title: cbCta.title,
  sub: cbCta.sub,
  link: cbCta.link,
  media: { kind: "full", image: visuals.coachFleet } as CdMedia,
} as const;

/* ---------- footer credit line: stock authors actually used on this page ---------- */
type Shot = { image: CbImage; video?: string };
const shots = (m: CdMedia): Shot[] => (m.kind === "full" ? [m] : m.images.map((image) => ({ image })));
const sceneShots = cdScenes.flatMap((s): Shot[] => {
  switch (s.kind) {
    case "split":
    case "grow":
    case "charge":
    case "night":
      return shots(s.media);
    case "gallery":
      return [{ image: s.image }];
    case "tabs":
      return s.tabs.map((t) => ({ image: t.image }));
    case "wipes":
      return [{ image: s.image }, ...s.stats.map((t) => ({ image: t.image }))];
  }
});
const all: Shot[] = [
  ...shots(cdHero.media),
  ...sceneShots,
  ...cdLive.images.map((image) => ({ image })),
  ...cbConstellation.images.map((image) => ({ image })),
  ...shots(cdCta.media),
];
const uniq = (xs: (string | undefined)[]) => xs.filter((a, i, list): a is string => !!a && list.indexOf(a) === i);
const videoAuthors = uniq(all.filter((s) => s.video).map((s) => s.image.author));
const photoAuthors = uniq(all.filter((s) => !s.video).map((s) => s.image.author));
export const cdCredits = [
  videoAuthors.length ? `Stock video (Pexels License): ${videoAuthors.join(", ")}.` : "",
  photoAuthors.length ? `Stock photos (Unsplash License): ${photoAuthors.join(", ")}.` : "",
  "Other images © EnrouteQ AB.",
]
  .filter(Boolean)
  .join(" ");

/* ---------- header menu (navigation spec: three items, eqoo in the middle) ----------
 * Solutions holds everything we sell; eqoo sits in the middle; Discover is last, then the
 * Simulate button. Talk to us also sits in the menu.
 * TODO: most pages below don't exist yet; hrefs are the planned paths.
 * Discover → Learn grows only when there is content: webinars, white papers, podcast,
 * newsletter, help desk. */
export type CdMenuLink = { label: string; href: string; note?: string };
export type CdMenuGroup = { title: string; links: CdMenuLink[] };

export const cdMenu = {
  solutions: {
    label: "Solutions",
    columns: [
      [
        {
          title: "Fleets",
          links: [
            { label: "Bus fleets", note: "Every bus ready for its next departure", href: "/solutions/bus-fleets" },
            { label: "Truck fleets", note: "Charge while you load. Roll when you're ready.", href: "/solutions/truck-fleets" },
            { label: "Charging hubs", note: "Full speed at every plug", href: "/solutions/charging-hubs" },
          ],
        },
      ],
      [
        {
          title: "Energy",
          links: [
            { label: "Buildings and industry", note: "Your business has an energy business", href: "/solutions/buildings-and-industry" },
            { label: "Grid and utilities", note: "Batteries that hold the grid", href: "/solutions/grid-and-utilities" },
            { label: "Hybrid parks", note: "Your park makes power. We make it pay.", href: "/solutions/hybrid-parks" },
          ],
        },
      ],
      [
        {
          title: "Power anywhere",
          links: [
            { label: "Power bank", note: "Power that arrives before the grid does", href: "/solutions/power-bank" },
            { label: "Off-grid", note: "Your own grid, where there is none", href: "/solutions/off-grid" },
            { label: "Critical power", note: "The grid goes down. You don't.", href: "/solutions/critical-power" },
          ],
        },
      ],
      [
        {
          title: "How we do it",
          links: [
            { label: "Build", note: "One team, from first study to every day after", href: "/how-we-do-it/build" },
            { label: "Run", note: "Day and night, our people behind it, Care per asset", href: "/how-we-do-it/run" },
            { label: "Earn", note: "Savings first, market income on top", href: "/how-we-do-it/earn" },
          ],
        },
        {
          title: "How you pay",
          links: [{ label: "Own · Rent · We invest", note: "Buy it, rent the hardware, or pay for use", href: "/how-you-pay" }],
        },
      ],
    ] as CdMenuGroup[][],
  },
  eqoo: { label: "eQoo", sub: "AI Assistant", href: "/eqoo" },
  discover: {
    label: "Discover",
    columns: [
      [
        {
          title: "Learn",
          links: [
            { label: "Customer cases", note: "Real sites and what they got", href: "/customer-cases" },
            { label: "Brochures", note: "Every solution in depth, against contact details", href: "/brochures" },
            { label: "Articles", note: "What we see in the market", href: "/articles" },
            { label: "Videos", note: "Sites and people at work", href: "/videos" },
          ],
        },
      ],
      [
        {
          title: "Partners",
          links: [
            { label: "Resellers and installers", note: "The system to sell, deliver and run", href: "/partners/resellers" },
            { label: "Hardware suppliers", note: "Vehicles, chargers, batteries, inverters, meters", href: "/partners/hardware" },
          ],
        },
      ],
      [
        {
          title: "Company",
          links: [
            { label: "About us", href: "/about" },
            { label: "News and press", href: "/news" },
            { label: "Careers", href: "/careers" },
            { label: "Contact", href: links.talk },
          ],
        },
      ],
    ] as CdMenuGroup[][],
  },
  talk: { label: "Talk to us", href: links.talk },
  simulate: { label: "Simulate your site", href: "/simulate" },
} as const;
