import type { Metadata } from "next";
import Link from "next/link";
import { CityHero } from "@/components/hero/CityHero";
import { Logo } from "@/components/Logo";
import { Highlight } from "@/components/hero/Highlight";
import { zones } from "@/content/zones";
import { links } from "@/content/site";
import { credits, CC_BY_URL } from "@/content/credits";

export const metadata: Metadata = {
  title: "The enrouteQ city: one connected energy district",
};

/**
 * Interactive virtual-city experience (previously the homepage hero). The hero is the interactive city; everything below is the existing
 * long-scroll page (placeholder sections here). `#explore` lists every place as plain
 * HTML so the zone copy is indexable and reachable without the 3D scene.
 */
export default function CityPage() {
  return (
    <>
      {/* Site header (stands in for the existing site header) */}
      <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 md:px-10 lg:px-16">
        <Link href="/" aria-label="enrouteQ home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-6 text-[14px] text-body">
          <a href="#explore" className="hidden hover:text-ink md:inline">
            Services
          </a>
          <a href={links.talk} className="hidden hover:text-ink md:inline">
            Contact
          </a>
          <a href={links.simulate} className="btn-secondary !py-2 !text-[13px]">
            Simulate your site
          </a>
        </nav>
      </header>

      <main>
        <CityHero />

        <section id="explore" aria-labelledby="explore-title" className="bg-page-2 px-5 py-24 md:px-10 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-ink">◆ One connected energy district</p>
            <h2 id="explore-title" className="mt-4 max-w-3xl font-display text-[32px] font-light leading-tight tracking-[-0.02em] text-ink md:text-[44px]">
              Going electric turns one job into five. <span className="text-amber-ink">One partner does all five.</span>
            </h2>
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {zones.map((z) => (
                <li key={z.id}>
                  <article className="flex h-full flex-col rounded-[22px] border border-ink/8 bg-white shadow-[0_1px_2px_rgba(15,21,28,0.04)] p-6">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-amber-ink">◆ {z.eyebrow}</p>
                    <h3 className="mt-3 font-display text-[21px] font-light leading-snug text-ink">
                      <Highlight text={z.title} highlight={z.highlight} />
                    </h3>
                    <p className="mt-3 text-[14px] leading-relaxed text-body">{z.description}</p>
                    <ul className="mt-4 space-y-1.5 text-[13.5px] text-ink-2">
                      {z.bullets.map((b) => (
                        <li key={b} className="flex gap-2.5">
                          <span className="mt-[7px] h-1 w-1 shrink-0 rotate-45 bg-amber" aria-hidden />
                          {b}
                        </li>
                      ))}
                    </ul>
                    <a href={`#${z.id}`} className="mt-auto pt-5 text-[14px] font-medium text-amber-ink hover:text-ink">
                      See it in the city ↑
                    </a>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Placeholder for the rest of the existing long-scroll homepage */}
        <section className="border-t border-ink/5 bg-page px-5 py-32 text-center md:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-meta">◆ Rest of the homepage continues here</p>
        </section>
      </main>

      <footer className="border-t border-ink/8 bg-page px-5 py-8 text-[12px] leading-relaxed text-meta md:px-10 lg:px-16">
        <p>
          3D models:{" "}
          {credits.map((c, i) => (
            <span key={c.url}>
              <a href={c.url} className="underline decoration-ink/20 underline-offset-2 hover:text-ink" rel="noopener noreferrer" target="_blank">
                “{c.work}”
              </a>{" "}
              by {c.author} ({c.changes}){i < credits.length - 1 ? ", " : ""}
            </span>
          ))}
          , licensed under{" "}
          <a href={CC_BY_URL} className="underline decoration-ink/20 underline-offset-2 hover:text-ink" rel="noopener noreferrer" target="_blank">
            CC BY 4.0
          </a>
          . Sky lighting: Poly Haven (CC0).
        </p>
      </footer>
    </>
  );
}
