import Image from "next/image";
import { cbLive, type CbImage } from "@/content/concept-b";

function Photo({ photo, sizes, className = "" }: { photo: CbImage; sizes: string; className?: string }) {
  return (
    <div className={`relative aspect-[3/4] overflow-hidden bg-[#050505]/5 ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        placeholder="blur"
        className="object-cover"
        style={{ objectPosition: photo.position }}
      />
    </div>
  );
}

/**
 * "Live and operational": large heading on the second column, a short paragraph with
 * a link on the right, then a three-photo mosaic (small · tall · small with caption).
 * Phones: the tall photo full width, then the small one right-aligned with its caption.
 */
export function CbLive() {
  const { left, centre, right } = cbLive.images;
  return (
    <section id="live" aria-labelledby="cb-live" className="mx-[15px] mt-[190px] scroll-mt-5 md:mx-5 md:mt-[180px]">
      <div className="cb-line pt-5 md:grid md:grid-cols-[1fr_2fr_1fr] md:gap-5">
        <div className="md:col-start-2">
          <h2 id="cb-live" className="cb-display text-[35px] leading-[1]">
            {cbLive.title[0]}
            <br className="hidden md:block" /> {cbLive.title[1]}
          </h2>
          <p className="cb-muted mt-10">{cbLive.body}</p>
        </div>
        <a href={cbLive.link.href} className="cb-link mt-5 inline-block md:mt-0 md:self-end md:justify-self-end">
          {cbLive.link.label} →
        </a>
      </div>

      <div className="mt-5 md:grid md:grid-cols-[1fr_2fr_1fr] md:items-start md:gap-5">
        <Photo photo={left} sizes="25vw" className="hidden md:block" />
        <Photo photo={centre} sizes="(min-width: 768px) 50vw, 100vw" />
        <figure className="ml-auto mt-[15px] w-[248px] md:mt-0 md:w-auto">
          <Photo photo={right} sizes="(min-width: 768px) 25vw, 248px" />
          <figcaption className="cb-muted mt-5">{cbLive.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
