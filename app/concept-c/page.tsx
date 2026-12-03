import type { Metadata } from "next";
import { CbFooter } from "@/components/concept-b/CbFooter";
import { CcStory } from "@/components/concept-c/CcStory";
import { ccCredits } from "@/content/concept-c";
import "../concept-b/concept-b.css";

export const metadata: Metadata = {
  title: "enrouteQ · Concept C",
  // design exploration: keep it out of search results
  robots: { index: false, follow: false },
};

/**
 * Concept C: Concept B's visual system, laid out as full-screen photo/video scenes that
 * stack as you scroll, joined by lead-in lines and a step rail (copy and video slots in
 * content/concept-c.ts). Light only, like the reference.
 */
export default function ConceptC() {
  return (
    <div className="cb min-h-screen">
      <main>
        <CcStory />
      </main>
      <CbFooter flush credits={ccCredits} />
    </div>
  );
}
