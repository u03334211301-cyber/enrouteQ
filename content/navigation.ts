/**
 * Site menu. Three items with eqoo in the middle:
 *   [logo] Solutions ▾ ······ (eqoo) ······ Discover ▾  Talk to us  [Simulate your site ↗]
 * Solutions holds everything we sell; Discover is learning, partners and company.
 * Marketing can edit labels, descriptions and links here. Hrefs are placeholders until
 * the pages exist.
 */
import { links } from "./site";

export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
  /** Optional second group stacked in the same column (e.g. "How you pay"). */
  then?: { title: string; items: NavItem[] };
}

export interface NavMenu {
  id: "solutions" | "discover";
  label: string;
  groups: NavGroup[];
}

export const solutions: NavMenu = {
  id: "solutions",
  label: "Solutions",
  groups: [
    {
      title: "Fleets",
      items: [
        { label: "Bus fleets", href: "/solutions/bus-fleets", description: "Every bus ready for its next departure" },
        { label: "Truck fleets", href: "/solutions/truck-fleets", description: "Charge while you load. Roll when you're ready." },
        { label: "Charging hubs", href: "/solutions/charging-hubs", description: "Full speed at every plug" },
      ],
    },
    {
      title: "Energy",
      items: [
        { label: "Buildings and industry", href: "/solutions/buildings-industry", description: "Your business has an energy business" },
        { label: "Grid and utilities", href: "/solutions/grid-utilities", description: "Batteries that hold the grid" },
        { label: "Hybrid parks", href: "/solutions/hybrid-parks", description: "Your park makes power. We make it pay." },
      ],
    },
    {
      title: "Power bank",
      items: [{ label: "Power bank", href: "/solutions/power-bank", description: "Power that arrives before the grid does" }],
    },
    {
      title: "How we do it",
      items: [
        { label: "Build", href: "/how-we-do-it/build", description: "One team, from first study to every day after" },
        { label: "Run", href: "/how-we-do-it/run", description: "Day and night, our people behind it, Care per asset" },
        { label: "Earn", href: "/how-we-do-it/earn", description: "Savings first, market income on top" },
      ],
      then: {
        title: "How you pay",
        items: [{ label: "Own · Rent · We invest", href: "/how-you-pay", description: "Buy it, rent the hardware, or pay for use" }],
      },
    },
  ],
};

export const discover: NavMenu = {
  id: "discover",
  label: "Discover",
  groups: [
    {
      title: "Learn",
      items: [
        { label: "Customer cases", href: "/cases", description: "Real sites and what they got" },
        { label: "Brochures", href: "/brochures", description: "Every solution in depth, against contact details" },
        { label: "Articles", href: "/articles", description: "What we see in the market" },
        { label: "Videos", href: "/videos", description: "Sites and people at work" },
      ],
    },
    {
      title: "Partners",
      items: [
        { label: "Resellers and installers", href: "/partners/resellers", description: "The system to sell, deliver and run" },
        { label: "Hardware suppliers", href: "/partners/suppliers", description: "Vehicles, chargers, batteries, inverters, meters" },
      ],
    },
    {
      title: "Company",
      items: [
        { label: "About us", href: "/about" },
        { label: "News and press", href: "/news" },
        { label: "Careers", href: "/careers" },
        { label: "Contact", href: links.talk },
      ],
    },
  ],
};

export const navCta = {
  talk: { label: "Talk to us", href: links.talk },
  simulate: { label: "Simulate your site", href: links.simulate },
  eqoo: { label: "eqoo", href: links.eqoo, title: "Ask eqoo, our AI assistant" },
} as const;
