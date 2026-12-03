import Link from "next/link";
import { footer } from "@/content/home";
import { credits, CC_BY_URL } from "@/content/credits";
import { photos } from "@/content/photos";
import { Logo } from "@/components/Logo";
import { CurrentYear } from "@/components/ui/CurrentYear";

/**
 * 13 · Footer: logo + one-liner, main links, "EnrouteQ AB · Sweden · Estonia",
 * and the 3D model credits (CC BY 4.0 requires attribution) as one small line.
 */
export function SiteFooter() {
  const { oneLiner, tagline, cta, links, company, markets, backToTop } = footer;

  return (
    <footer className="relative bg-page px-5 pb-8 pt-16 md:px-10 md:pt-20 lg:px-16">
      {/* horizon line motif */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-deep/60 to-transparent" />

      <div className="mx-auto max-w-6xl">
        {/* top: brand + CTA */}
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-md">
            <Link href="/" aria-label="enrouteQ home" className="inline-flex">
              <Logo />
            </Link>
            <p className="mt-5 text-[19px] font-light leading-snug tracking-[-0.01em] text-ink md:text-[22px]">{oneLiner}</p>
            <p className="mt-2 text-[14.5px] text-amber-ink">{tagline}</p>
          </div>
          <a href={cta.href} className="btn-primary group self-start md:self-auto">
            {cta.label}
            <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              <path d="M3 8 8 3M3.8 3H8v4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>

        {/* links */}
        <nav aria-label="Footer" className="mt-12 border-y border-ink/[0.08] py-6">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="text-[15px] font-medium text-ink-2 transition-colors hover:text-amber-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* bottom bar */}
        <div className="mt-6 flex flex-col justify-between gap-3 text-[13.5px] text-meta sm:flex-row sm:items-center">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_6px_#00DBDB]" aria-hidden />
            <span className="font-medium text-ink-2">{company}</span>
            {markets.map((m) => (
              <span key={m} className="flex items-center gap-2">
                <span aria-hidden className="text-ink/25">·</span>
                {m}
              </span>
            ))}
            <span aria-hidden className="text-ink/25">·</span>
            <span>
              © <CurrentYear />
            </span>
          </p>
          <a href="#top" className="inline-flex items-center gap-1.5 self-start hover:text-ink sm:self-auto">
            {backToTop}
            <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden>
              <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>

        {/* 3D credits: plain text so it reads correctly everywhere; one source link per model */}
        <p className="mt-8 text-[11.5px] leading-relaxed text-meta/80">
          3D models (CC BY 4.0):{" "}
          {credits.map((c, i) => (
            <span key={c.url}>
              {c.work} by {c.author}, {c.changes}{" "}
              <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`Source of ${c.work} on Sketchfab`} className="text-amber-ink hover:text-ink">
                ↗
              </a>
              {i < credits.length - 1 ? "; " : ". "}
            </span>
          ))}
          Licence:{" "}
          <a href={CC_BY_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-ink/20 underline-offset-2 hover:text-ink">
            creativecommons.org/licenses/by/4.0
          </a>
          . Sky lighting: Poly Haven (CC0). Photos (Unsplash License):{" "}
          {Object.values(photos)
            .map((ph) => ph.author)
            .filter((a, i, all) => all.indexOf(a) === i)
            .join(", ")}
          .
        </p>
      </div>
    </footer>
  );
}
