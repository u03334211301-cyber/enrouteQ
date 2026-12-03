import type { StaticImageData } from "next/image";

import nordicDepot from "@/public/media/photos/panel-nordic-depot.jpg";
import busChargers from "@/public/media/photos/panel-bus-chargers.jpg";
import solarDusk from "@/public/media/photos/panel-solar-dusk.jpg";
import chargingNight from "@/public/media/photos/panel-charging-night.jpg";
import evNight from "@/public/media/photos/panel-ev-night.jpg";
import greenBuses from "@/public/media/photos/tile-green-buses.jpg";
import busYard from "@/public/media/photos/tile-bus-yard.jpg";
import plugIn from "@/public/media/photos/tile-plug-in.jpg";
import solar from "@/public/media/photos/tile-solar.jpg";
import powerCabinets from "@/public/media/photos/tile-power-cabinets.jpg";
import breakers from "@/public/media/photos/tile-breakers.jpg";
import pylons from "@/public/media/photos/tile-pylons.jpg";
import gridSunset from "@/public/media/photos/tile-grid-sunset.jpg";
import blueBus from "@/public/media/photos/tile-blue-bus.jpg";
import depotBuses from "@/public/media/photos/tile-depot-buses.jpg";
import whoDepots from "@/public/media/photos/who-depots.jpg";
import whoBatteries from "@/public/media/photos/who-batteries.jpg";
import stepSimulate from "@/public/media/photos/step-simulate.jpg";
import stepDesign from "@/public/media/photos/step-design.jpg";
import stepBuild from "@/public/media/photos/step-build.jpg";
import stepOperate from "@/public/media/photos/step-operate.jpg";
import caseBusOperator from "@/public/media/photos/case-bus-operator.jpg";
import caseBatteryCabinets from "@/public/media/photos/case-battery-cabinets.jpg";
import caseSolarHub from "@/public/media/photos/case-solar-hub.jpg";
import caseCityDepot from "@/public/media/photos/case-city-depot.jpg";
import caseGridMarket from "@/public/media/photos/case-grid-market.jpg";
import caseSolarTruck from "@/public/media/photos/case-solar-truck.jpg";

/**
 * Stock photos (Unsplash License: free for commercial use, no attribution required —
 * we credit the photographers in the footer anyway). Files live in public/media/photos/.
 * To swap one for a real enrouteQ photo, replace the file (same name) or the import,
 * and update `author`/`url`.
 */
export type Photo = { src: StaticImageData; alt: string; author: string; url: string };

const p = (src: StaticImageData, alt: string, author: string, id: string): Photo => ({
  src,
  alt,
  author,
  url: `https://unsplash.com/photos/${id}`,
});

export const photos = {
  nordicDepot: p(nordicDepot, "A row of buses parked in the snow at a Nordic depot", "Yuriy Vertikov", "Sf3TwQErMWA"),
  busChargers: p(busChargers, "Two electric buses plugged in at a depot charging station", "세준 곽", "ogsi3e3E3lk"),
  solarDusk: p(solarDusk, "Rooftop solar panels at dusk", "Nuno Marques", "0GbrjL3vZF4"),
  chargingNight: p(chargingNight, "An illuminated charging canopy at night", "Eva Kristensen", "aBalcTjW32Q"),
  evNight: p(evNight, "An electric car charging at night", "Bernd Dittrich", "8G-HjG0nVI8"),
  greenBuses: p(greenBuses, "Electric buses at a transport hub", "The Transport Enthusiast DC", "EvvoBu0nBnc"),
  busYard: p(busYard, "A bus yard seen from above", "CHUTTERSNAP", "kq8iWoh5-mU"),
  plugIn: p(plugIn, "A hand plugging in a charging cable", "Zaptec", "2jRNVr0ac7s"),
  solar: p(solar, "Solar panels", "Markus Spiske", "pwFr_1SUXRo"),
  powerCabinets: p(powerCabinets, "Power electronics cabinets", "Eric Stoynov", "UfR_yqIcd4g"),
  breakers: p(breakers, "Electrical circuit breakers", "Sergio Martins", "HrPtg-HH6_k"),
  pylons: p(pylons, "Electricity pylons under a blue sky", "Alexandru Boicu", "h0z0ptvGVR8"),
  gridSunset: p(gridSunset, "Power lines at sunset", "Geon George", "Q4CTTc-8lGQ"),
  blueBus: p(blueBus, "A blue articulated city bus", "Msganaw Wogaso", "Y2wbFolybaY"),
  depotBuses: p(depotBuses, "Buses parked side by side", "Arshad Jamil", "FoVyC3g2VHA"),
  whoDepots: p(whoDepots, "A bus depot seen from above, buses parked in rows", "Jolame Chirwa", "6gWNhnQnU8c"),
  whoBatteries: p(whoBatteries, "A battery storage container next to a solar park", "Sungrow EMEA", "itv-MC5S6cU"),
  stepSimulate: p(stepSimulate, "Engineers reviewing a simulation on screen", "Evgeniy Surzhan", "VFMhqkiL6E4"),
  stepDesign: p(stepDesign, "An engineer measuring technical drawings", "ThisisEngineering", "WDCE0T4khsE"),
  stepBuild: p(stepBuild, "An installer working on an electrical cabinet", "Raze Solar", "GXLPLG3_Vf4"),
  stepOperate: p(stepOperate, "A control room with rows of screens", "Ana Garnica", "wrx2tdzzgDw"),
  caseBusOperator: p(caseBusOperator, "Electric buses lined up at a depot", "The Transport Enthusiast DC", "EvvoBu0nBnc"),
  caseBatteryCabinets: p(caseBatteryCabinets, "Battery and power electronics cabinets", "Eric Stoynov", "UfR_yqIcd4g"),
  caseSolarHub: p(caseSolarHub, "Close-up of solar panels", "Markus Spiske", "pwFr_1SUXRo"),
  caseCityDepot: p(caseCityDepot, "A blue articulated city bus", "Msganaw Wogaso", "Y2wbFolybaY"),
  caseGridMarket: p(caseGridMarket, "High-voltage power lines at sunset", "Geon George", "Q4CTTc-8lGQ"),
  caseSolarTruck: p(caseSolarTruck, "Rooftop solar under a blue sky", "Soren H", "omfN1pW-n2Y"),
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof photos;
