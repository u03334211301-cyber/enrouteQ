/**
 * Every number shown in the hero lives here.
 * DEMO values: realistic illustrations so the design reads properly, NOT confirmed
 * enrouteQ figures. Marketing must confirm or replace each one before launch
 * (search the content folder for "DEMO" to find them all).
 */

export const numbers = {
  depot: {
    vehiclesReady: "120", // vehicles charged and ready per night · DEMO
    peakManaged: "800", // kW peak kept within the connection · DEMO
  },
  charging: {
    uptime: "99.5", // % charger uptime · DEMO
    chargerPower: "150", // kW per fast charger · DEMO
  },
  solar: {
    capacity: "450", // kWp installed · DEMO
    selfUse: "92", // % of solar used on site · DEMO
  },
  battery: {
    capacity: "4.6", // MWh storage · DEMO
    peakReduction: "35", // % peak reduction · DEMO
  },
  grid: {
    limit: "1 200", // kW grid connection limit (also drawn in the chart) · DEMO
    peakAvoided: "650", // kW peak avoided by managed charging · DEMO
  },
  eq: {
    sitesRun: "12", // sites operated on eQ · DEMO
    dataPoints: "48 000", // decisions per day · DEMO
  },
  wash: {
    vehiclesPerDay: "140", // DEMO
    energyPerYear: "310", // MWh per year · DEMO
  },
} as const;
