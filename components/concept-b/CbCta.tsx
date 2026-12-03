import { cbCta } from "@/content/concept-b";

/** Call to action: one line and a sub-line on the left, a link on the right, hairlines on top. */
export function CbCta() {
  return (
    <section aria-label="Get in touch" className="mx-[15px] mt-[180px] md:mx-5 md:grid md:grid-cols-12 md:gap-5">
      <div className="cb-line pt-5 md:col-span-8">
        <h2>{cbCta.title}</h2>
        <p className="cb-muted">{cbCta.sub}</p>
      </div>
      <div className="pt-[30px] md:col-span-4 md:border-t md:border-[#050505]/12 md:pt-5">
        <a href={cbCta.link.href} className="cb-link">
          {cbCta.link.label} →
        </a>
      </div>
    </section>
  );
}
