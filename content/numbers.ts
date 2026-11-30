/**
 * Every number shown in the hero lives here.
 * They are placeholders until marketing confirms them: keep "[X]" until a real
 * value is approved, then replace the string (e.g. "1 200" or "99.5").
 */
const X = "[X]";

export const numbers = {
  depot: {
    vehiclesReady: X, // vehicles charged and ready per night
    peakManaged: X, // kW peak kept within the connection
  },
  charging: {
    uptime: X, // % charger uptime
    chargerPower: X, // kW per fast charger
  },
  solar: {
    capacity: X, // kWp installed
    selfUse: X, // % of solar used on site
  },
  battery: {
    capacity: X, // MWh storage
    peakReduction: X, // % peak reduction
  },
  grid: {
    limit: X, // kW grid connection limit (also drawn in the chart)
    peakAvoided: X, // kW peak avoided by managed charging
  },
  eq: {
    sitesRun: X, // sites operated on eQ
    dataPoints: X, // decisions per day
  },
  wash: {
    vehiclesPerDay: X,
    energyPerYear: X, // MWh per year
  },
} as const;
