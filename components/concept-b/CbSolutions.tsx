import Image from "next/image";
import { cbSolutions } from "@/content/concept-b";

/**
 * Four solutions in a row: tall photo, name with an arrow, a short paragraph.
 * Phones: a sideways-scrolling row with the name above the photo.
 */
export function CbSolutions() {
  return (
    <section id="solutions" aria-labelledby="cb-solutions" className="mt-[55px] md:mt-10">
      <div className="mx-[15px] md:mx-5">
        <h2 id="cb-solutions" className="cb-line pt-5">
          {cbSolutions.label}
        </h2>
      </div>

      <ul className="no-scrollbar mt-[42px] flex snap-x snap-mandatory scroll-px-[15px] gap-[15px] overflow-x-auto px-[15px] md:grid md:snap-none md:grid-cols-4 md:gap-5 md:overflow-visible md:px-5">
        {cbSolutions.items.map((item) => {
          const photo = item.image;
          return (
            <li key={item.name} className="w-[320px] shrink-0 snap-start md:w-auto md:snap-align-none">
              <a href={item.href} className="group flex flex-col gap-[15px] md:gap-5">
                <div className="relative order-2 aspect-[2/3] overflow-hidden bg-[#050505]/5 md:order-1">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 768px) 25vw, 320px"
                    placeholder="blur"
                    className="object-cover transition-opacity duration-300 group-hover:opacity-90"
                    style={{ objectPosition: photo.position }}
                  />
                </div>
                <h3 className="order-1 md:order-2">
                  {item.name} <span aria-hidden>→</span>
                </h3>
                <p className="cb-muted order-3">{item.body}</p>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
