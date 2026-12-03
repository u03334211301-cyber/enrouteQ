import { proofStrip } from "@/content/home";
import { CountUp } from "@/components/ui/CountUp";
import { PhotoStack, type StackItem } from "@/components/ui/PhotoStack";

const BIG = "font-display text-[clamp(96px,16vw,240px)] font-light leading-[0.85] tracking-[-0.05em] text-white";
const LABEL = "max-w-md text-[18px] leading-snug text-white/85 md:text-[24px]";

/** 1 · Proof strip: full-screen photo panels that stack as you scroll, one number each. */
export function ProofStrip() {
  const { live, stats } = proofStrip;

  const items: StackItem[] = [
    {
      id: "live",
      photo: live.photo,
      kicker: (
        <span className="inline-flex items-center gap-2">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="live-ping absolute inline-flex h-full w-full rounded-full bg-signal opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          {live.label}
        </span>
      ),
      content: (
        <>
          <p className={BIG}>
            <span className="text-[clamp(52px,9vw,150px)]">{live.markets}</span>
          </p>
          <p className={LABEL}>{live.lead}</p>
        </>
      ),
    },
    ...stats.map((s) => ({
      id: s.label,
      photo: s.photo,
      kicker: "Today",
      content: (
        <>
          <p className={`${BIG} flex items-baseline gap-3`}>
            <CountUp value={s.value} className="tabular-nums" />
            {"unit" in s && s.unit && (
              <span className="font-mono text-[clamp(18px,2.4vw,34px)] font-normal uppercase tracking-normal text-amber">{s.unit}</span>
            )}
          </p>
          <p className={LABEL}>{s.label}</p>
        </>
      ),
    })),
  ];

  return (
    <section aria-label="enrouteQ in numbers">
      <PhotoStack items={items} />
    </section>
  );
}
