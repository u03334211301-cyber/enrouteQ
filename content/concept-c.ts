/**
 * Concept C homepage (/concept-c). Same visual system as Concept B (einride.tech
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
import solarPoster from "@/public/media/video/solar-poster.jpg";
import chargingPoster from "@/public/media/video/charging-poster.jpg";

/* Pexels clips (pexels.com/video/<slug>-<id>): 4081745 by K, 9790033 and 9790002 by Kindel Media. */
const clips = {
  grid: {
    video: "/media/video/grid.mp4",
    image: { src: gridPoster, alt: "Power lines crossing a forest at dusk", author: "K" } as CbImage,
  },
  solar: {
    video: "/media/video/solar.mp4",
    image: { src: solarPoster, alt: "A solar carport with chargers underneath", author: "Kindel Media" } as CbImage,
  },
  charging: {
    video: "/media/video/charging.mp4",
    image: { src: chargingPoster, alt: "A hand holding an electric vehicle charging plug", author: "Kindel Media" } as CbImage,
  },
};

export type CcMedia =
  | { kind: "full"; image: CbImage; video?: string }
  | { kind: "split"; images: [CbImage, CbImage] };

type Base = {
  id: string;
  label: string;
  /** leads in from the previous step; shown at the top of this one */
  lead: string;
  title: string;
  body: string;
  link?: { label: string; href: string };
};

export type CcScene =
  /** text panel beside a picture that opens from a frame (pinned) */
  | (Base & { kind: "split"; media: CcMedia })
  /** a small picture beside the headline grows to full screen (pinned) */
  | (Base & { kind: "grow"; media: CcMedia })
  /** vertical scroll moves a row of cards sideways (pinned) */
  | (Base & { kind: "gallery"; image: CbImage; points: { title: string; body: string }[] })
  /** picture left, text right, with a meter that fills as you scroll (pinned) */
  | (Base & { kind: "charge"; media: CcMedia; meter: string })
  /** clickable tabs that switch the picture; they also cycle on their own */
  | (Base & { kind: "tabs"; tabs: { label: string; body: string; image: CbImage }[] })
  /** an intro, then full-screen figures that wipe up one by one (pinned) */
  | (Base & { kind: "wipes"; image: CbImage; stats: { value: string; unit?: string; label: string; image: CbImage }[] });

const body = (name: string) => cbSolutions.items.find((i) => i.name === name)!.body;

export const ccNav = {
  items: [
    { label: "How it works", href: "#grid", live: false },
    { label: "Live", href: "#live", live: true },
    { label: "About", href: "/about", live: false },
  ],
} as const;

export const ccHero = {
  live: "Live in Sweden and Estonia.",
  title: "From sunlight to departure, on one line.",
  intro: cbHero.intro,
  cta: { label: "Talk to us", href: links.talk },
  media: { kind: "full", image: visuals.depotChargingBays } as CcMedia,
} as const;

const statImages = [visuals.logisticsAerial, photos.solarDusk as CbImage, visuals.charger180kw];

export const ccScenes: CcScene[] = [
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
    kind: "charge",
    id: "charging",
    label: "Charging",
    lead: "So every charger runs at full speed",
    title: "Full power at every plug.",
    body: body("Charging hubs"),
    media: { kind: "full", ...clips.charging },
    meter: "Charging",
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
    image: photos.stepOperate as CbImage,
    stats: proofStrip.stats.map((s, i) => ({ value: s.value, unit: "unit" in s ? s.unit : undefined, label: s.label, image: statImages[i] })), // DEMO
  },
];

/** The moving band of step names between the opening and the first step. */
export const ccTicker = ccScenes.map((s) => s.label);

/** After the steps: a large-photo gallery of our own operation. */
export const ccLive = {
  id: "live",
  label: "Live",
  lead: "Proven in our own operation first",
  title: "Live and operational in Sweden and Estonia.",
  body: cbLive.body, // DEMO figures
  link: { label: "Visit Staffanstorp", href: links.staffanstorp },
  images: [visuals.busWash, visuals.staffanstorpCoachCharging] as [CbImage, CbImage],
  caption: cbLive.caption,
} as const;

export const ccCta = {
  id: "talk",
  label: "Your site",
  lead: "Next, yours",
  title: cbCta.title,
  sub: cbCta.sub,
  link: cbCta.link,
  media: { kind: "full", image: visuals.coachFleet } as CcMedia,
} as const;

/* ---------- footer credit line: stock authors actually used on this page ---------- */
type Shot = { image: CbImage; video?: string };
const shots = (m: CcMedia): Shot[] => (m.kind === "full" ? [m] : m.images.map((image) => ({ image })));
const sceneShots = ccScenes.flatMap((s): Shot[] => {
  switch (s.kind) {
    case "split":
    case "grow":
    case "charge":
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
  ...shots(ccHero.media),
  ...sceneShots,
  ...ccLive.images.map((image) => ({ image })),
  ...cbConstellation.images.map((image) => ({ image })),
  ...shots(ccCta.media),
];
const uniq = (xs: (string | undefined)[]) => xs.filter((a, i, list): a is string => !!a && list.indexOf(a) === i);
const videoAuthors = uniq(all.filter((s) => s.video).map((s) => s.image.author));
const photoAuthors = uniq(all.filter((s) => !s.video).map((s) => s.image.author));
export const ccCredits = [
  videoAuthors.length ? `Stock video (Pexels License): ${videoAuthors.join(", ")}.` : "",
  photoAuthors.length ? `Stock photos (Unsplash License): ${photoAuthors.join(", ")}.` : "",
  "Other images © EnrouteQ AB.",
]
  .filter(Boolean)
  .join(" ");
