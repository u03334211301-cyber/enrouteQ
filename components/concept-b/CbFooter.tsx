import { cbFooter, cbSolutions, cbStockCredits } from "@/content/concept-b";
import { CurrentYear } from "@/components/ui/CurrentYear";

function Legal({ className }: { className: string }) {
  return (
    <div className={`space-y-[10px] ${className}`}>
      {cbFooter.legal.map((l) => (
        <a key={l.label} href={l.href} className="cb-muted-inv block transition-colors hover:text-white">
          {l.label}
        </a>
      ))}
      <p className="cb-muted-inv">
        © <CurrentYear /> {cbFooter.companyName}
      </p>
    </div>
  );
}

/**
 * Black footer. Desktop: solutions in large type on the left, the newsletter sign-up on
 * the right (split by a hairline), small link columns along the bottom.
 * Phones: newsletter first, then solutions, then the links.
 */
export function CbFooter({ flush = false, credits }: { flush?: boolean; credits?: string }) {
  const { newsletter } = cbFooter;

  return (
    <footer className={`${flush ? "" : "mt-[160px]"} bg-[#050505] text-white`}>
      <div className="flex flex-col px-[15px] pb-5 pt-5 md:grid md:min-h-[720px] md:grid-cols-2 md:px-5">
        {/* solutions */}
        <div className="order-2 mt-20 flex flex-col md:order-1 md:mt-0 md:pr-5">
          <p>{cbFooter.solutionsLabel}</p>
          <ul className="cb-display mt-[42px] text-[35px] leading-[1.3] md:text-[48px] md:leading-[1.2]">
            {cbSolutions.items.map((s) => (
              <li key={s.name}>
                <a href={s.href} className="cb-link">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-24 grid grid-cols-2 gap-5 md:mt-auto">
            <ul className="space-y-[10px]">
              {cbFooter.social.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="cb-muted-inv transition-colors hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="space-y-[10px]">
              {cbFooter.company.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="cb-muted-inv transition-colors hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Legal className="mt-16 md:hidden" />
        </div>

        {/* newsletter (+ legal on desktop) */}
        <div className="order-1 flex flex-col md:order-2 md:border-l md:border-white/15 md:pl-5">
          <form action="/newsletter" method="post">
            <label htmlFor="cb-email">{newsletter.label}</label>
            <input
              id="cb-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder={newsletter.placeholder}
              className="cb-display mt-[42px] block h-[63px] w-full border-b border-transparent bg-transparent text-[35px] text-white outline-none focus:border-white/40 md:text-[48px]"
            />
            <button type="submit" className="cb-link mt-[37px] block h-10 text-left">
              {newsletter.submit}
            </button>
          </form>
          <p className="cb-muted-inv">
            {newsletter.note}{" "}
            <a href={newsletter.privacy.href} className="underline underline-offset-2 hover:text-white">
              {newsletter.privacy.label}
            </a>
            .
          </p>

          <Legal className="mt-auto hidden md:block md:text-right" />
        </div>
      </div>

      <p className="cb-muted-inv border-t border-white/10 px-[15px] py-4 text-[12px] leading-relaxed md:px-5">
        {credits ?? (
          <>
            {cbStockCredits.length > 0 && <>Stock photos (Unsplash License): {cbStockCredits.join(", ")}. </>}Other images © EnrouteQ AB.
          </>
        )}
      </p>
    </footer>
  );
}
