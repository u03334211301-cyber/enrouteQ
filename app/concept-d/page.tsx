import type { Metadata } from "next";
import { CbFooter } from "@/components/concept-b/CbFooter";
import { CdStory } from "@/components/concept-d/CdStory";
import { CdFooterParallax } from "@/components/concept-d/CdFooterParallax";
import { cdCredits } from "@/content/concept-d";
import "../concept-b/concept-b.css";

export const metadata: Metadata = {
  title: "enrouteQ · Concept D",
  // design exploration: keep it out of search results
  robots: { index: false, follow: false },
};

/**
 * Concept D: starts as a copy of Concept C (same design and sections); sections will be
 * reworked here without touching C. Copy and video slots in
 * content/concept-d.ts. Light only, like the reference.
 */
export default function ConceptD() {
  return (
    <div className="cb min-h-screen">
      <main>
        <CdStory />
      </main>
      <CdFooterParallax>
        <CbFooter flush credits={cdCredits} />
      </CdFooterParallax>
    </div>
  );
}
