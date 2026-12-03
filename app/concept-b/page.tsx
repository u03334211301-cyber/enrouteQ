import type { Metadata } from "next";
import { CbHero } from "@/components/concept-b/CbHero";
import { CbSolutions } from "@/components/concept-b/CbSolutions";
import { CbLive } from "@/components/concept-b/CbLive";
import { CbCta } from "@/components/concept-b/CbCta";
import { CbFooter } from "@/components/concept-b/CbFooter";
import { CbZoom } from "@/components/concept-b/CbZoom";
import { CbStats } from "@/components/concept-b/CbStats";
import { CbConstellation } from "@/components/concept-b/CbConstellation";
import "./concept-b.css";

export const metadata: Metadata = {
  title: "enrouteQ · Concept B",
  // design exploration: keep it out of search results
  robots: { index: false, follow: false },
};

/**
 * Concept B: follows the einride.tech layout system with enrouteQ content
 * (copy in content/concept-b.ts, styles in app/concept-b/concept-b.css).
 * Light only, like the reference. Three pinned scroll scenes (inspired by the Walton
 * "Opportunity" page) each have a still, unpinned version for reduced motion.
 */
export default function ConceptB() {
  return (
    <div className="cb min-h-screen">
      <main>
        <CbHero />
        {/* scroll scene 1: small photo grows to full screen */}
        <CbZoom />
        <CbSolutions />
        {/* scroll scene 2: full-screen figures wipe up */}
        <CbStats />
        <CbLive />
        {/* scroll scene 3: photos spread out from "One partner." */}
        <CbConstellation />
        <CbCta />
      </main>
      <CbFooter />
    </div>
  );
}
