import type { StaticImageData } from "next/image";

import depotChargingBays from "@/public/media/enrouteq/depot-charging-bays.jpg";
import depotAerial from "@/public/media/enrouteq/depot-aerial.jpg";
import energyStorageFacility from "@/public/media/enrouteq/energy-storage-facility.jpg";
import charger180kw from "@/public/media/enrouteq/charger-180kw.jpg";
import logisticsAerial from "@/public/media/enrouteq/logistics-aerial.jpg";
import minibusesNordic from "@/public/media/enrouteq/minibuses-nordic.jpg";
import staffanstorpCoachCharging from "@/public/media/enrouteq/staffanstorp-coach-charging.jpg";
import coachChargingDusk from "@/public/media/enrouteq/coach-charging-dusk.jpg";
import coachFleet from "@/public/media/enrouteq/coach-fleet.jpg";
import busWash from "@/public/media/enrouteq/bus-wash.jpg";

/**
 * enrouteQ's own visuals (supplied by the client, no third-party credit needed).
 * Files live in public/media/enrouteq/. Stock photos stay in content/photos.ts.
 * `position` is the CSS object-position used when the image is cropped (default centre).
 * TODO(marketing): confirm which of these are real photos and the rights to the brands
 * shown (IVECO, Truxco, Autowash and others are visible on some of them).
 */
export type Visual = { src: StaticImageData; alt: string; position?: string };

export const visuals = {
  depotChargingBays: {
    src: depotChargingBays,
    alt: "Electric buses at charging bays next to a depot building with solar panels and battery storage",
  },
  depotAerial: {
    src: depotAerial,
    alt: "Aerial view of an electric bus depot with a solar roof and buses at the chargers",
  },
  energyStorageFacility: {
    src: energyStorageFacility,
    alt: "An enrouteQ battery storage unit next to a substation",
    position: "22% 50%",
  },
  charger180kw: {
    src: charger180kw,
    alt: "A 180 kW fast charger for electric vehicles",
  },
  logisticsAerial: {
    src: logisticsAerial,
    alt: "Aerial view of a logistics site with electric trucks, a solar park and battery containers",
  },
  minibusesNordic: {
    src: minibusesNordic,
    alt: "Three white electric minibuses parked on a sunny day",
  },
  staffanstorpCoachCharging: {
    src: staffanstorpCoachCharging,
    alt: "An electric coach charging at the Staffanstorp site",
  },
  coachChargingDusk: {
    src: coachChargingDusk,
    alt: "An electric coach plugged in at a depot charger at dusk",
    position: "40% 50%",
  },
  coachFleet: {
    src: coachFleet,
    alt: "A row of white electric coaches parked by a forest",
  },
  busWash: {
    src: busWash,
    alt: "A blue electric bus going through the depot wash",
  },
} satisfies Record<string, Visual>;

export type VisualId = keyof typeof visuals;
