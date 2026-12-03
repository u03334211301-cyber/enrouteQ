import { CityHero } from "@/components/hero/CityHero";
import { SiteHeader } from "@/components/nav/SiteHeader";
import { ProofStrip } from "@/components/home/ProofStrip";
import { Partners } from "@/components/home/Partners";
import { WhoFor } from "@/components/home/WhoFor";
import { Problem } from "@/components/home/Problem";
import { ZoomThrough } from "@/components/home/ZoomThrough";
import { WhatYouGet } from "@/components/home/WhatYouGet";
import { EqPlatform } from "@/components/home/EqPlatform";
import { WhereWeRun } from "@/components/home/WhereWeRun";
import { CaseStudies } from "@/components/home/CaseStudies";
import { HowYouPay } from "@/components/home/HowYouPay";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ProofTimeline } from "@/components/home/ProofTimeline";
import { FinalCta } from "@/components/home/FinalCta";
import { SiteFooter } from "@/components/home/SiteFooter";

/**
 * Homepage: the interactive 3D city is the hero; the long-scroll sections follow
 * (copy in content/home.ts).
 */
export default function Home() {
  return (
    <>
      <SiteHeader />

      <main>
        <CityHero />

        {/* 1 · Proof strip */}
        <ProofStrip />

        {/* 2 · Partners */}
        <Partners />

        {/* 3 · Who it's for */}
        <WhoFor />

        {/* 4 · The problem */}
        <Problem />

        {/* 4b · Zoom-through interlude */}
        <ZoomThrough />

        {/* 5 · What you get */}
        <WhatYouGet />

        {/* 6 · eQ platform */}
        <EqPlatform />

        {/* 7 · Where we run */}
        <WhereWeRun />

        {/* 8 · Case studies */}
        <CaseStudies />

        {/* 9 · How you pay */}
        <HowYouPay />

        {/* 10 · How it works */}
        <HowItWorks />

        {/* 11 · Proof timeline */}
        <ProofTimeline />

        {/* 12 · Final CTA */}
        <FinalCta />
      </main>

      {/* 13 · Footer */}
      <SiteFooter />
    </>
  );
}
